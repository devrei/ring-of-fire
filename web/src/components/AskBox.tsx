"use client";

// The question box: the visitor's own AI (their key, or Ollama on their own
// computer) answers by calling this page's tools, and the page follows along.

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import type { Filter } from "@/lib/filter";
import { askAgent, type Step } from "@/lib/ask/agent";
import { PROVIDERS, type ProviderId, type Settings } from "@/lib/ask/providers";
import { query } from "@/lib/quakes";

const STORE = "ringfire.ai";
// The model is told which language to answer in, by English name.
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fil: "Filipino (Tagalog)",
  ko: "Korean",
  ar: "Arabic",
  hi: "Hindi",
};

type Stored = Settings & { remember: boolean };

function load(): Stored {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as Stored | null;
    if (saved?.provider && PROVIDERS[saved.provider]) return { ...saved, remember: true };
  } catch {
    // nothing saved
  }
  return { provider: "anthropic", key: "", model: PROVIDERS.anthropic.model, remember: false };
}

function summarise(step: Step, rows: (n: number) => string): string {
  try {
    const v = JSON.parse(step.result);
    if (Array.isArray(v)) return rows(v.length);
    if (v && Array.isArray(v.rows)) return rows(v.rows.length);
    return typeof v === "string" ? v : step.result.slice(0, 80);
  } catch {
    return step.result.slice(0, 80);
  }
}

export function AskBox({ regions, onShow }: { regions: string[]; onShow: (f: Filter) => void }) {
  const t = useTranslations("ask");
  const locale = useLocale();
  const [settings, setSettings] = useState<Stored>(load);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);

  const provider = PROVIDERS[settings.provider];
  const ready = settings.model.trim() !== "" && (!provider.needsKey || settings.key.trim() !== "");

  const update = (next: Partial<Stored>) => {
    const s = { ...settings, ...next };
    setSettings(s);
    // The key is kept only in memory unless the visitor ticks "remember".
    if (s.remember) localStorage.setItem(STORE, JSON.stringify(s));
    else localStorage.removeItem(STORE);
  };

  async function ask(q: string) {
    if (!q.trim() || !ready || busy) return;
    setBusy(true);
    setAnswer(null);
    setError(null);
    setSteps([]);
    try {
      const result = await askAgent(
        settings,
        q,
        {
          regions,
          today: new Date().toISOString().slice(0, 10),
          query,
          impact: () => fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/impact.json`).then((r) => r.json()),
          show: onShow,
        },
        LANGUAGE_NAMES[locale] ?? "English",
        (step) => setSteps((s) => [...s, step]),
      );
      setAnswer(result.answer);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-1)] p-5 flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <p className="text-sm text-[var(--text-secondary)]">{t("note")}</p>
      </div>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
      >
        <label htmlFor="question" className="sr-only">
          {t("title")}
        </label>
        <input
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("placeholder")}
          className="h-11 min-w-0 flex-[999_1_320px] rounded-lg border border-[var(--line)] bg-[var(--surface-0)] px-3 text-sm"
        />
        <button
          type="submit"
          disabled={!ready || busy || !question.trim()}
          className="h-11 flex-[1_0_auto] rounded-lg bg-[var(--series-1)] px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? t("working") : t("button")}
        </button>
      </form>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-[var(--text-secondary)]">{t("try")}</span>
        {(["ex1", "ex2", "ex3"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setQuestion(t(k));
              void ask(t(k));
            }}
            className="min-h-9 rounded-full border border-[var(--line)] px-3 py-1 text-start hover:bg-[var(--hover)]"
          >
            {t(k)}
          </button>
        ))}
      </div>
      {!ready && <p className="text-sm text-[var(--text-secondary)]">{t("needKey")}</p>}

      <div aria-live="polite" className="flex flex-col gap-2">
        {answer && <p className="text-base leading-relaxed">{answer}</p>}
        {error && <p className="text-sm">{t("failed", { reason: error })}</p>}
        {steps.length > 0 && (
          <details className="text-sm text-[var(--text-secondary)]">
            <summary className="cursor-pointer py-1">{t("steps", { n: steps.length })}</summary>
            <ol className="flex flex-col gap-1 ps-5 list-decimal" dir="ltr">
              {steps.map((s, i) => (
                <li key={i} className="font-mono text-xs break-all">
                  {s.tool}({JSON.stringify(s.args)}) → {s.ok ? summarise(s, (n) => t("rows", { n })) : `✗ ${s.result}`}
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer py-1 font-medium">{t("settings")}</summary>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="font-medium">{t("provider")}</span>
            <select
              value={settings.provider}
              onChange={(e) => {
                const id = e.target.value as ProviderId;
                update({ provider: id, model: PROVIDERS[id].model, key: "" });
              }}
              className="h-11 rounded-lg border border-[var(--line)] bg-[var(--surface-1)] px-3"
            >
              {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
                <option key={id} value={id}>
                  {PROVIDERS[id].name}
                </option>
              ))}
            </select>
          </label>
          {provider.needsKey && (
            <label className="flex flex-col gap-1">
              <span className="font-medium">{t("key")}</span>
              <input
                type="password"
                autoComplete="off"
                value={settings.key}
                onChange={(e) => update({ key: e.target.value })}
                className="h-11 rounded-lg border border-[var(--line)] bg-[var(--surface-0)] px-3"
              />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-medium">{t("model")}</span>
            <input
              value={settings.model}
              onChange={(e) => update({ model: e.target.value })}
              placeholder={t("modelHint")}
              className="h-11 rounded-lg border border-[var(--line)] bg-[var(--surface-0)] px-3"
            />
          </label>
        </div>
        <label className="mt-3 flex items-center gap-2">
          <input type="checkbox" checked={settings.remember} onChange={(e) => update({ remember: e.target.checked })} className="size-5" />
          {t("remember")}
        </label>
        <p className="mt-2 text-[var(--text-secondary)]">{settings.provider === "ollama" ? t("ollamaHelp") : t("privacy")}</p>
      </details>
    </section>
  );
}
