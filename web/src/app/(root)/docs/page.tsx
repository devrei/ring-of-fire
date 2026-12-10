import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { COUNTRIES } from "@/lib/countries";
import { pageMetadata } from "@/lib/site";

import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "How Ring of Fire works — data, maps and AI",
  description:
    "How Ring of Fire turns about 190,000 real USGS earthquake records into a multilingual explorer that runs entirely in your browser.",
  path: "docs/",
  locale: "en",
  localized: false,
});

const architecture = [
  ["01", "Collect", "Python downloads each year of USGS earthquake records and the map layers."],
  ["02", "Prepare", "DuckDB cleans the records and saves a compact Parquet file for the browser."],
  ["03", "Query", "DuckDB-WASM runs the same SQL inside your browser, with no server."],
  ["04", "Show", "MapLibre and Recharts turn each filter into maps, charts and tables."],
  ["05", "Ask", "An optional AI assistant calls four checked data tools, never raw SQL."],
] as const;

const decisions = [
  {
    title: "Analytics in the browser",
    choice: "Ship the data as one Parquet file and query it with DuckDB-WASM.",
    why: "The site stays a set of static files, yet every filter is a real query.",
    tradeoff: "The first visit downloads a 4.9 MB data file and a WebAssembly runtime.",
  },
  {
    title: "An AI with limits",
    choice: "Give the model four typed tools instead of access to SQL.",
    why: "Every argument is checked, every number comes from a tool, and the page shows the filter it applied.",
    tradeoff: "The assistant answers fewer kinds of question than a general chatbot.",
  },
  {
    title: "Real data throughout",
    choice: "Use USGS records and NOAA impact data everywhere, including the tests.",
    why: "What you see is what the agencies recorded, not sample data.",
    tradeoff: "Gaps and uneven coverage in the sources show, so they are explained below.",
  },
  {
    title: "Six languages, pre-rendered",
    choice: "Build every page once per language with Next.js.",
    why: "A shared link opens in the sender's language: English, Spanish, Filipino, Korean, Arabic or Hindi.",
    tradeoff: "Interface text is translated, but USGS town names stay in English.",
  },
] as const;

const limits = [
  "Only earthquakes of magnitude 4.5 and above: smaller ones are recorded unevenly around the world.",
  "Dates and times are in UTC, as the agencies record them.",
  "Regions come from USGS place names, so a few named quakes with no country in their name stand alone.",
  "Deaths, damage and tsunamis are shown for the 10 strongest earthquakes since 2000 only (NOAA).",
  "The AI assistant uses your own key, or a model on your computer; questions go straight from your browser to that provider.",
] as const;

const siteLabels = {
  navigation: "Project sections",
  skip: "Skip to main content",
  home: "Home",
  reports: "Live demo",
  charts: "Charts & exports",
  countries: "Countries",
  howItWorks: "How it works",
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

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader locale="en" active="howItWorks" labels={siteLabels} theme={themeLabels} share={shareLabels} />
      <main id="main" className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroMain}>
          <p className={styles.eyebrow}>How it works</p>
          <h1>A global earthquake catalogue you can explore—and question.</h1>
          <p className={styles.lede}>
            Ring of Fire turns roughly 190,000 real earthquake records into a fast,
            multilingual explorer. Its AI assistant is deliberately limited: it can call
            checked data tools, but it cannot write or run its own SQL.
          </p>
          <div className={styles.actions}>
            <Link href="/en/" className={styles.primaryAction}>
              Open the explorer <span aria-hidden="true">→</span>
            </Link>
            <a href="#architecture" className={styles.textAction}>
              See how the data flows
            </a>
          </div>
        </div>

        <aside className={styles.brief} aria-label="At a glance">
          <p className={styles.briefLabel}>At a glance</p>
          <dl>
            <div>
              <dt>What it is</dt>
              <dd>An interactive earthquake explorer</dd>
            </div>
            <div>
              <dt>Data</dt>
              <dd>USGS catalogue, NOAA impact records</dd>
            </div>
            <div>
              <dt>Runs on</dt>
              <dd>Static files; queries run in your browser</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>Python, DuckDB, Next.js, TypeScript</dd>
            </div>
          </dl>
        </aside>
      </header>

      <section className={styles.metrics} aria-label="In numbers">
        <article>
          <strong>~190k</strong>
          <span>earthquake records</span>
        </article>
        <article>
          <strong>4.9 MB</strong>
          <span>compressed data file</span>
        </article>
        <article>
          <strong>6</strong>
          <span>languages</span>
        </article>
        <article>
          <strong>{COUNTRIES.length}</strong>
          <span>country pages</span>
        </article>
      </section>

      <section className={styles.problem}>
        <div>
          <p className={styles.eyebrow}>Why it exists</p>
          <h2>Large public datasets are available, but not always approachable.</h2>
        </div>
        <div className={styles.problemBody}>
          <p>
            Earthquake catalogues hold rich patterns across places and years, yet a raw
            download does not help most people answer questions such as “Which regions were
            most active?” or “How did the strongest events affect people?”
          </p>
          <p>
            Ring of Fire makes those questions explorable without hiding where the data comes
            from, inventing sample data, or putting a paid service between you and the
            catalogue.
          </p>
        </div>
      </section>

      <section id="architecture" className={styles.architectureSection}>
        <div className={styles.sectionIntro}>
          <p className={styles.eyebrow}>How the data flows</p>
          <h2>From public source to an answer in five steps.</h2>
          <p>
            The data is prepared once, ahead of time. Everything after that happens in your
            browser, and each step hands the next a small, tested piece.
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
          <p className={styles.eyebrow}>Design choices</p>
          <h2>Why it is built this way, and what each choice costs.</h2>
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
          <p className={styles.eyebrow}>The AI assistant</p>
          <h2>The model interprets. The page decides what is valid.</h2>
          <p>
            The assistant can count earthquakes, find the strongest ones, read a small NOAA
            impact dataset, and change what the map shows. Its tool arguments pass through
            the same checker as the filters you set by hand, and it stops after six rounds.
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
          <p className={styles.eyebrow}>Limits</p>
          <h2>What the data can and cannot tell you.</h2>
        </div>
        <ul>
          {limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </section>

      <section className={styles.nextSection}>
        <div>
          <p className={styles.eyebrow}>Sources</p>
          <h2>Public data, credited.</h2>
        </div>
        <div>
          <p>
            Earthquakes: U.S. Geological Survey (public domain). Impact: NOAA NCEI Significant
            Earthquake Database (public domain). Map: Natural Earth (public domain). Plate
            boundaries: Peter Bird (2003), Hugo Ahlenius / Nordpil (ODC-BY 1.0).
          </p>
          <Link href="/en/" className={styles.inlineLink}>
            Open the explorer <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      </main>
      <SiteFooter
        locale="en"
        labels={siteLabels}
        credit="How it works · data, maps and AI"
      />
    </>
  );
}
