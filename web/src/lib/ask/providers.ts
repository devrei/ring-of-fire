// Talking to the visitor's chosen AI provider, straight from the browser with
// the visitor's own key. Two wire formats cover every provider we offer:
// Anthropic's Messages API, and the OpenAI-style chat API (OpenAI, OpenRouter,
// and Ollama on the visitor's own computer).

import type { ToolSpec } from "./tools.ts";
import { MAX_KEY_LENGTH, MAX_MODEL_LENGTH, MAX_QUESTION_LENGTH, validateKey, validateModel, validateQuestion } from "./validation.ts";

export type ProviderId = "anthropic" | "openai" | "openrouter" | "ollama";

export const PROVIDERS: Record<ProviderId, { name: string; baseUrl: string; model: string; needsKey: boolean }> = {
  anthropic: { name: "Anthropic (Claude)", baseUrl: "https://api.anthropic.com/v1", model: "claude-haiku-5-5", needsKey: true },
  openai: { name: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "", needsKey: true },
  openrouter: { name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "", needsKey: true },
  ollama: { name: "Ollama (on this computer)", baseUrl: "http://localhost:11434/v1", model: "gpt-oss:20b", needsKey: false },
};

export type Settings = { provider: ProviderId; key: string; model: string };

export type ToolCall = { id: string; name: string; args: Record<string, unknown> };
export type Turn = { text: string; calls: ToolCall[] };

/** One conversation with a provider; hides the two wire formats from the agent loop. */
export interface Conversation {
  next(): Promise<Turn>;
  addResults(results: { id: string; ok: boolean; content: string }[]): void;
}

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (data as { error?: { message?: string } } | null)?.error?.message;
    throw new Error(`${res.status} ${message ?? res.statusText}`);
  }
  return data;
}

type AnthropicBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; tool_use_id: string; content: string; is_error?: boolean };

function anthropic(s: Settings, system: string, question: string, tools: ToolSpec[]): Conversation {
  const messages: { role: "user" | "assistant"; content: string | AnthropicBlock[] }[] = [{ role: "user", content: question }];
  return {
    async next() {
      const data = (await post(
        `${PROVIDERS.anthropic.baseUrl}/messages`,
        {
          "x-api-key": s.key,
          "anthropic-version": "2023-06-01",
          // Anthropic asks browser callers to opt in: the key is the visitor's own.
          "anthropic-dangerous-direct-browser-access": "true",
        },
        {
          model: s.model,
          max_tokens: 1024,
          system,
          messages,
          tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters })),
        },
      )) as { content: AnthropicBlock[] };
      messages.push({ role: "assistant", content: data.content });
      return {
        text: data.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n"),
        calls: data.content.flatMap((b) => (b.type === "tool_use" ? [{ id: b.id, name: b.name, args: b.input ?? {} }] : [])),
      };
    },
    addResults(results) {
      messages.push({
        role: "user",
        content: results.map((r) => ({ type: "tool_result", tool_use_id: r.id, content: r.content, is_error: !r.ok })),
      });
    },
  };
}

type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[] }
  | { role: "tool"; tool_call_id: string; content: string };

function openaiStyle(s: Settings, system: string, question: string, tools: ToolSpec[]): Conversation {
  const p = PROVIDERS[s.provider];
  const messages: ChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: question },
  ];
  return {
    async next() {
      const data = (await post(`${p.baseUrl}/chat/completions`, s.key ? { authorization: `Bearer ${s.key}` } : {}, {
        model: s.model,
        messages,
        tools: tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } })),
      })) as { choices: { message: Extract<ChatMessage, { role: "assistant" }> }[] };
      const msg = data.choices[0].message;
      messages.push({ role: "assistant", content: msg.content ?? null, tool_calls: msg.tool_calls });
      return {
        text: msg.content ?? "",
        calls: (msg.tool_calls ?? []).map((c) => {
          let args: Record<string, unknown> = {};
          try {
            args = JSON.parse(c.function.arguments || "{}");
          } catch {
            args = { __unparsable: c.function.arguments };
          }
          return { id: c.id, name: c.function.name, args };
        }),
      };
    },
    addResults(results) {
      for (const r of results) messages.push({ role: "tool", tool_call_id: r.id, content: r.ok ? r.content : `Error: ${r.content}` });
    },
  };
}

export function startConversation(s: Settings, system: string, question: string, tools: ToolSpec[]): Conversation {
  const questionError = validateQuestion(question);
  if (questionError === "empty") throw new Error("A question is required.");
  if (questionError === "tooLong") throw new Error(`The question must be at most ${MAX_QUESTION_LENGTH} characters.`);
  const keyError = validateKey(s.key, PROVIDERS[s.provider].needsKey);
  if (keyError === "missing") throw new Error("An API key is required.");
  if (keyError === "whitespace") throw new Error("The API key must not contain whitespace.");
  if (keyError === "tooLong") throw new Error(`The API key must be at most ${MAX_KEY_LENGTH} characters.`);
  const modelError = validateModel(s.model);
  if (modelError === "empty") throw new Error("A model is required.");
  if (modelError === "tooLong") throw new Error(`The model name must be at most ${MAX_MODEL_LENGTH} characters.`);
  return s.provider === "anthropic" ? anthropic(s, system, question, tools) : openaiStyle(s, system, question, tools);
}
