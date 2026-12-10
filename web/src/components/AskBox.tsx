"use client";

// The question box: the visitor's own AI (their key, or Ollama on their own
// computer) answers by calling this page's tools, and the page follows along.

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import type { Filter } from "@/lib/filter";
import { askAgent, type Step } from "@/lib/ask/agent";
import { PROVIDERS, type ProviderId, type Settings } from "@/lib/ask/providers";
import { MAX_KEY_LENGTH, MAX_QUESTION_LENGTH, validateKey, validateQuestion } from "@/lib/ask/validation";
import { query } from "@/lib/quakes";

import styles from "./AskBox.module.css";
import ui from "./ui/controls.module.css";
import { Panel } from "./ui/Panel";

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

export function AskBox({ regions, onShow, embedded = false }: {
  regions: string[];
  onShow: (f: Filter) => void;
  embedded?: boolean;
}) {
  const t = useTranslations("ask");
  const locale = useLocale();
  const [settings, setSettings] = useState<Stored>(load);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);

  const provider = PROVIDERS[settings.provider];
  const keyError = validateKey(settings.key, provider.needsKey);
  const invalidKey = keyError === "whitespace" || keyError === "tooLong";
  const questionError = validateQuestion(question);
  const ready = settings.model.trim() !== "" && !keyError;

  const update = (next: Partial<Stored>) => {
    const s = { ...settings, ...next };
    setSettings(s);
    // The key is kept only in memory unless the visitor ticks "remember".
    if (s.remember) localStorage.setItem(STORE, JSON.stringify(s));
    else localStorage.removeItem(STORE);
  };

  async function ask(q: string) {
    const invalidQuestion = validateQuestion(q);
    if (invalidQuestion) {
      setError(t(invalidQuestion === "empty" ? "questionRequired" : "questionLimit", { max: MAX_QUESTION_LENGTH }));
      return;
    }
    if (!ready || busy) return;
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

  const content = (
    <>
      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
      >
        <label htmlFor="question" className="visually-hidden">
          {t("title")}
        </label>
        <input
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("placeholder")}
          className={`${ui.input} ${styles.question}`}
          aria-describedby="question-limit"
          aria-invalid={questionError === "tooLong"}
        />
        <button
          type="submit"
          disabled={!ready || busy || !!questionError}
          className={`${ui.primary} ${styles.ask}`}
        >
          {busy ? t("working") : t("button")}
        </button>
      </form>
      <p id="question-limit" className={questionError === "tooLong" ? styles.error : styles.muted}>
        {t("questionLimit", { max: MAX_QUESTION_LENGTH })}
      </p>
      <div className={styles.examples}>
        <span className={styles.muted}>{t("try")}</span>
        {(["ex1", "ex2", "ex3"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setQuestion(t(k));
              void ask(t(k));
            }}
            className={styles.example}
          >
            {t(k)}
          </button>
        ))}
      </div>
      {!ready && !invalidKey && <p className={styles.muted}>{t("needKey")}</p>}

      <div aria-live="polite" className={styles.result}>
        {answer && <p className={styles.answer}>{answer}</p>}
        {error && <p className={styles.error}>{t("failed", { reason: error })}</p>}
        {steps.length > 0 && (
          <details className={styles.muted}>
            <summary className={styles.summary}>{t("steps", { n: steps.length })}</summary>
            <ol className={styles.steps} dir="ltr">
              {steps.map((s, i) => (
                <li key={i} className={styles.step}>
                  {s.tool}({JSON.stringify(s.args)}) → {s.ok ? summarise(s, (n) => t("rows", { n })) : `✗ ${s.result}`}
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>

      <details className={styles.settings}>
        <summary className={styles.settingsTitle}>{t("settings")}</summary>
        <div className={styles.settingsGrid}>
          <label className={`${ui.field} ${ui.stacked}`}>
            <span className={ui.label}>{t("provider")}</span>
            <select
              value={settings.provider}
              onChange={(e) => {
                const id = e.target.value as ProviderId;
                update({ provider: id, model: PROVIDERS[id].model, key: "" });
              }}
              className={ui.control}
            >
              {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
                <option key={id} value={id}>
                  {PROVIDERS[id].name}
                </option>
              ))}
            </select>
          </label>
          {provider.needsKey && (
            <label className={`${ui.field} ${ui.stacked}`}>
              <span className={ui.label}>{t("key")}</span>
              <input
                type="password"
                autoComplete="off"
                value={settings.key}
                onChange={(e) => update({ key: e.target.value })}
                className={ui.input}
                aria-invalid={invalidKey}
                aria-describedby={invalidKey ? "key-error" : undefined}
              />
              {invalidKey && (
                <span id="key-error" className={styles.error}>
                  {keyError === "whitespace" ? t("keyWhitespace") : t("keyLimit", { max: MAX_KEY_LENGTH })}
                </span>
              )}
            </label>
          )}
          <label className={`${ui.field} ${ui.stacked}`}>
            <span className={ui.label}>{t("model")}</span>
            <input
              value={settings.model}
              onChange={(e) => update({ model: e.target.value })}
              placeholder={t("modelHint")}
              className={ui.input}
            />
          </label>
        </div>
        <label className={styles.remember}>
          <input type="checkbox" checked={settings.remember} onChange={(e) => update({ remember: e.target.checked })} className={ui.checkbox} />
          {t("remember")}
        </label>
        <p className={styles.help}>{settings.provider === "ollama" ? t("ollamaHelp") : t("privacy")}</p>
      </details>
    </>
  );

  if (embedded) return <div className={styles.embedded}>{content}</div>;
  return <Panel level={2} title={t("title")} note={t("note")}>{content}</Panel>;
}
