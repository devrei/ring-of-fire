import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/site";

import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Ring of Fire case study — data, product and AI engineering",
  description:
    "A recruiter-focused case study of Ring of Fire: a multilingual, browser-native earthquake explorer built from real USGS data.",
  path: "docs/",
  locale: "en",
  localized: false,
});

const architecture = [
  ["01", "Acquire", "Python fetches annual USGS earthquake records and source geography."],
  ["02", "Prepare", "DuckDB cleans and exports a compact, browser-ready Parquet snapshot."],
  ["03", "Query", "DuckDB-WASM runs analytical SQL locally without an application server."],
  ["04", "Explain", "MapLibre and Recharts turn filters into maps, charts, and tables."],
  ["05", "Ask", "A constrained agent calls four checked data tools, never arbitrary SQL."],
] as const;

const decisions = [
  {
    title: "Browser-native analytics",
    choice: "Ship Parquet and query it with DuckDB-WASM.",
    why: "The public demo stays a static export while preserving real filters and analytical queries.",
    tradeoff: "The first visit downloads a 4.7 MB data snapshot and a WebAssembly runtime.",
  },
  {
    title: "Bounded AI",
    choice: "Expose four typed tools instead of giving the model SQL access.",
    why: "Every argument is validated, every number comes from a tool, and the UI reveals the applied filter.",
    tradeoff: "The agent is intentionally narrower than a general-purpose earthquake chatbot.",
  },
  {
    title: "Real data throughout",
    choice: "Use USGS records and NOAA impact data, including in demos and tests.",
    why: "Reviewers can distinguish product behavior from a polished mock-up backed by invented data.",
    tradeoff: "Source gaps and uneven historical coverage must be explained rather than hidden.",
  },
  {
    title: "Static multilingual delivery",
    choice: "Pre-render six locale routes with Next.js.",
    why: "The same explorer is shareable in English, Spanish, Filipino, Korean, Arabic, and Hindi.",
    tradeoff: "Product copy and data labels need separate translation and layout review.",
  },
] as const;

const siteLabels = {
  navigation: "Project sections",
  skip: "Skip to main content",
  home: "Home",
  reports: "Live demo",
  charts: "Charts & exports",
  countries: "Countries",
  caseStudy: "Recruiter case study",
};

const shareLabels = {
  label: "Share",
  title: "Share this page",
  copied: "Link copied",
  failed: "Couldn't copy the link",
};

const themeLabels = {
  label: "Colour theme",
  system: "Use system theme",
  light: "Use light theme",
  dark: "Use dark theme",
};

export default function DocsPage() {
  return (
    <>
      <SiteHeader locale="en" active="caseStudy" labels={siteLabels} theme={themeLabels} share={shareLabels} />
      <main id="main" className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroMain}>
          <p className={styles.eyebrow}>Product engineering case study</p>
          <h1>A global earthquake catalogue you can explore—and question.</h1>
          <p className={styles.lede}>
            Ring of Fire turns roughly 190,000 real earthquake records into a fast,
            multilingual visual explorer. Its AI layer is deliberately constrained:
            models can call checked data tools, but cannot write or run arbitrary SQL.
          </p>
          <div className={styles.actions}>
            <Link href="/en/" className={styles.primaryAction}>
              Try the product <span aria-hidden="true">→</span>
            </Link>
            <a href="#architecture" className={styles.textAction}>
              Review the architecture
            </a>
          </div>
        </div>

        <aside className={styles.brief} aria-label="Project at a glance">
          <p className={styles.briefLabel}>At a glance</p>
          <dl>
            <div>
              <dt>Product</dt>
              <dd>Interactive data explorer</dd>
            </div>
            <div>
              <dt>Domain</dt>
              <dd>Earthquake activity and impact</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>Static site, browser analytics</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>Python, DuckDB, Next.js, TypeScript</dd>
            </div>
          </dl>
        </aside>
      </header>

      <section className={styles.metrics} aria-label="Project evidence">
        <article>
          <strong>~190k</strong>
          <span>earthquake records</span>
        </article>
        <article>
          <strong>4.7 MB</strong>
          <span>compressed Parquet snapshot</span>
        </article>
        <article>
          <strong>6</strong>
          <span>pre-rendered languages</span>
        </article>
        <article>
          <strong>11/11</strong>
          <span>current unit tests passing</span>
        </article>
      </section>

      <section className={styles.problem}>
        <div>
          <p className={styles.eyebrow}>The product problem</p>
          <h2>Large public datasets are available, but not necessarily approachable.</h2>
        </div>
        <div className={styles.problemBody}>
          <p>
            Earthquake catalogues contain rich spatial and historical patterns, yet a raw
            download does not help a non-specialist answer questions such as “Which regions
            were most active?” or “How did the strongest events affect people?”
          </p>
          <p>
            The product needed to make those questions explorable without hiding provenance,
            inventing sample data, or placing an expensive API between the visitor and the
            catalogue.
          </p>
        </div>
      </section>

      <section id="architecture" className={styles.architectureSection}>
        <div className={styles.sectionIntro}>
          <p className={styles.eyebrow}>System design</p>
          <h2>From public source to an answer in five bounded steps.</h2>
          <p>
            The pipeline separates offline preparation, local analytics, presentation, and
            model orchestration. Each boundary has a small, testable contract.
          </p>
        </div>
        <ol className={styles.architecture}>
          {architecture.map(([number, title, body]) => (
            <li key={number}>
              <span>{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.decisionsSection}>
        <div className={styles.sectionIntro}>
          <p className={styles.eyebrow}>Engineering decisions</p>
          <h2>The tradeoffs are part of the product.</h2>
        </div>
        <div className={styles.decisions}>
          {decisions.map((decision) => (
            <article key={decision.title}>
              <h3>{decision.title}</h3>
              <dl>
                <div>
                  <dt>Choice</dt>
                  <dd>{decision.choice}</dd>
                </div>
                <div>
                  <dt>Why</dt>
                  <dd>{decision.why}</dd>
                </div>
                <div>
                  <dt>Tradeoff</dt>
                  <dd>{decision.tradeoff}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.aiSection}>
        <div className={styles.aiCopy}>
          <p className={styles.eyebrow}>AI with guardrails</p>
          <h2>The model interprets. The application decides what is valid.</h2>
          <p>
            The agent can count earthquakes, retrieve the strongest events, inspect a small
            NOAA impact dataset, and update the visible map. Tool arguments pass through the
            same filter checker as the manual interface, and the loop stops after six rounds.
          </p>
        </div>
        <ul className={styles.toolList} aria-label="Available AI tools">
          {["count_earthquakes", "strongest_earthquakes", "human_impact", "show_on_map"].map((tool) => (
            <li key={tool}><code>{tool}</code></li>
          ))}
        </ul>
      </section>

      <section className={styles.skillsSection}>
        <div>
          <p className={styles.eyebrow}>What this demonstrates</p>
          <h2>Product judgment across data, interface, and AI systems.</h2>
        </div>
        <ul>
          <li>Turning an open-ended idea into a bounded, inspectable product</li>
          <li>Python data ingestion and columnar export for browser consumption</li>
          <li>TypeScript analytics, maps, charts, filters, and responsive UI</li>
          <li>Tool-calling AI with validation, failure handling, and visible evidence</li>
          <li>Internationalization across Latin, Korean, Arabic, and Devanagari scripts</li>
          <li>Static deployment design with no application-server operating cost</li>
        </ul>
      </section>

      <section className={styles.nextSection}>
        <div>
          <p className={styles.eyebrow}>Next iteration</p>
          <h2>Where I would take it next.</h2>
        </div>
        <div>
          <p>
            Add a hand-authored evaluation set for multilingual questions, publish per-field
            agent accuracy, automate daily catalogue refreshes, and add browser-level
            accessibility and performance regression tests.
          </p>
          <Link href="/en/" className={styles.inlineLink}>
            Explore the current product <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      </main>
      <SiteFooter
        locale="en"
        labels={siteLabels}
        credit="Recruiter case study · data, product and AI engineering"
      />
    </>
  );
}
