import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

import styles from "./page.module.css";

const languages = [
  ["en", "English"],
  ["es", "Español"],
  ["fil", "Filipino"],
  ["ko", "한국어"],
  ["ar", "العربية"],
  ["hi", "हिन्दी"],
] as const;

const quakePoints = [
  ["18%", "38%", "small"],
  ["24%", "64%", "medium"],
  ["36%", "24%", "small"],
  ["45%", "74%", "large"],
  ["58%", "34%", "medium"],
  ["68%", "67%", "small"],
  ["77%", "28%", "large"],
  ["83%", "55%", "medium"],
] as const;

const siteLabels = {
  navigation: "Project sections",
  home: "Home",
  reports: "Live demo",
  charts: "Charts & exports",
  countries: "Countries",
  caseStudy: "Recruiter case study",
};

const themeLabels = {
  label: "Colour theme",
  system: "Use system theme",
  light: "Use light theme",
  dark: "Use dark theme",
};

export default function LandingPage() {
  return (
    <>
      <SiteHeader locale="en" active="home" labels={siteLabels} theme={themeLabels} />
      <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>USGS earthquake catalogue · 2000—today</p>
          <h1>See where the Earth moves.</h1>
          <p className={styles.lede}>
            Explore more than two decades of real earthquakes on an interactive globe.
            Compare regions, find the strongest events, and ask questions of the data.
          </p>
          <div className={styles.actions}>
            <Link href="/en/" className={styles.primaryAction}>
              Explore the earthquakes
              <span aria-hidden="true">→</span>
            </Link>
            <a href="#inside" className={styles.secondaryAction}>
              What is inside
            </a>
          </div>
          <dl className={styles.stats} aria-label="Project facts">
            <div>
              <dt>~190k</dt>
              <dd>recorded earthquakes</dd>
            </div>
            <div>
              <dt>6</dt>
              <dd>languages</dd>
            </div>
            <div>
              <dt>0</dt>
              <dd>application servers</dd>
            </div>
          </dl>
        </div>

        <div className={styles.preview} aria-label="Preview of the earthquake explorer">
          <div className={styles.previewTopline}>
            <span>Pacific basin</span>
            <span>Magnitude 5+</span>
          </div>
          <div className={styles.globe} aria-hidden="true">
            <span className={styles.landOne} />
            <span className={styles.landTwo} />
            <span className={styles.plateOne} />
            <span className={styles.plateTwo} />
            {quakePoints.map(([left, top, size], index) => (
              <span
                key={`${left}-${top}`}
                className={`${styles.quake} ${styles[size]}`}
                style={{ left, top, animationDelay: `${index * 180}ms` }}
              />
            ))}
          </div>
          <div className={styles.previewLegend}>
            <span><i className={styles.shallow} /> Shallow</span>
            <span><i className={styles.intermediate} /> Intermediate</span>
            <span><i className={styles.deep} /> Deep</span>
          </div>
        </div>
      </section>

      <section id="inside" className={styles.featureSection}>
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>One catalogue, several ways in</p>
          <h2>Move from the global pattern to the human story.</h2>
        </div>
        <div className={styles.features}>
          <article>
            <span className={styles.featureNumber}>01</span>
            <h3>Explore the globe</h3>
            <p>Follow the Ring of Fire, inspect plate boundaries, and drill into any region.</p>
          </article>
          <article>
            <span className={styles.featureNumber}>02</span>
            <h3>Compare what changed</h3>
            <p>Read yearly patterns, active regions, strongest events, depth, and impact together.</p>
          </article>
          <article>
            <span className={styles.featureNumber}>03</span>
            <h3>Ask the catalogue</h3>
            <p>Use your choice of AI provider to answer questions through constrained data tools.</p>
          </article>
        </div>
      </section>

      <section className={styles.dataSection}>
        <div>
          <p className={styles.eyebrow}>Built for inspection</p>
          <h2>Real public data. Queried in your browser.</h2>
        </div>
        <p>
          The explorer runs from a static site with no application server. Earthquake records
          come from the U.S. Geological Survey; impact data comes from NOAA. Your filters and
          queries stay on your device.
        </p>
      </section>

      <section className={styles.languageSection} aria-labelledby="language-heading">
        <div>
          <p className={styles.eyebrow}>Choose a language</p>
          <h2 id="language-heading">Open the explorer</h2>
        </div>
        <div className={styles.languages}>
          {languages.map(([locale, label]) => (
            <Link key={locale} href={`/${locale}/`} lang={locale}>
              {label}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      </main>
      <SiteFooter
        locale="en"
        labels={siteLabels}
        credit="Earthquake data from the U.S. Geological Survey"
      />
    </>
  );
}
