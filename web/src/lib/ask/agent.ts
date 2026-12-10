// The agent loop: ask the model, run the tools it calls, hand back the
// results, repeat until it answers in words (or runs out of steps).

import { startConversation, type Settings } from "./providers.ts";
import { runTool, TOOLS, type ToolEnv } from "./tools.ts";

export type Step = { tool: string; args: Record<string, unknown>; ok: boolean; result: string };
export type AgentAnswer = { answer: string; steps: Step[] };

const MAX_ROUNDS = 6;

export function systemPrompt(regions: string[], today: string, language: string): string {
  return [
    "You answer questions about the world's earthquakes using tools over a real catalogue:",
    `every earthquake of magnitude 4.5 and above from 2000-01-01 to ${today} (USGS), about 190,000 of them.`,
    "Rules:",
    "- Get every number from a tool. Never answer from memory; if the tools cannot answer, say so plainly.",
    "- Call show_on_map once with the view that best fits the question, so the page shows it.",
    `- Today is ${today}. Turn relative dates ("last 5 years", "this year") into YYYY-MM-DD.`,
    "- Regions are countries or sea areas exactly as in the list below. For a city, use its country.",
    "- human_impact only covers the 10 strongest earthquakes since 2000.",
    `- Answer in ${language}, in 2 to 4 short sentences, plainly, with no tables or markdown.`,
    `Regions: ${regions.join(", ")}`,
  ].join("\n");
}

export async function askAgent(
  settings: Settings,
  question: string,
  env: ToolEnv,
  language: string,
  onStep: (s: Step) => void,
): Promise<AgentAnswer> {
  const convo = startConversation(settings, systemPrompt(env.regions, env.today, language), question, TOOLS);
  const steps: Step[] = [];
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const turn = await convo.next();
    if (turn.calls.length === 0) return { answer: turn.text.trim(), steps };
    const results = [];
    for (const call of turn.calls) {
      const outcome = await runTool(call.name, call.args, env);
      const content = JSON.stringify(outcome.result);
      const step = { tool: call.name, args: call.args, ok: outcome.ok, result: content };
      steps.push(step);
      onStep(step);
      results.push({ id: call.id, ok: outcome.ok, content });
    }
    convo.addResults(results);
  }
  throw new Error("the agent used too many steps without answering");
}
