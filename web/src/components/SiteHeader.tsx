import Link from "next/link";

import { LanguagePicker } from "./LanguagePicker";
import { ShareButton, type ShareLabels } from "./ShareButton";
import styles from "./SiteHeader.module.css";
import { ThemeControl } from "./ThemeControl";

export type SiteSection = "home" | "reports" | "charts" | "countries" | "howItWorks";
export type SiteLabels = {
  navigation: string;
  /** "Skip to main content": the header's first link, for keyboard users. */
  skip: string;
  home: string;
  reports: string;
  charts: string;
  countries: string;
  howItWorks: string;
};

export function SiteHeader(props: {
  locale: string;
  active: SiteSection;
  labels: SiteLabels;
  theme: { label: string; system: string; light: string; dark: string };
  share: ShareLabels;
  languageLabel?: string;
}) {
  const { locale, active, labels } = props;
  const links: { section: SiteSection; href: string; label: string }[] = [
    { section: "home", href: "/", label: labels.home },
    { section: "reports", href: `/${locale}/`, label: labels.reports },
    { section: "charts", href: `/${locale}/charts/`, label: labels.charts },
    { section: "countries", href: `/${locale}/countries/`, label: labels.countries },
    { section: "howItWorks", href: "/docs/", label: labels.howItWorks },
  ];
  return (
    <header className={styles.header}>
      <a href="#main" className="skip-link">{labels.skip}</a>
      <div className={styles.top}>
        <Link href="/" className={styles.brand} aria-label="Ring of Fire home">
          <span className={styles.brandMark} aria-hidden="true" />
          Ring of Fire
        </Link>
        <div className={styles.controls}>
          <ShareButton labels={props.share} />
          <ThemeControl
            label={props.theme.label}
            labels={{ system: props.theme.system, light: props.theme.light, dark: props.theme.dark }}
          />
          {props.languageLabel && <LanguagePicker label={props.languageLabel} />}
        </div>
      </div>
      <nav className={styles.nav} aria-label={labels.navigation}>
        {links.map((link) => (
          <Link
            key={link.section}
            href={link.href}
            className={link.section === "reports" ? styles.demoLink : undefined}
            aria-current={active === link.section ? "page" : undefined}
          >
            {link.label}
            {link.section === "reports" && <span aria-hidden="true">↗</span>}
          </Link>
        ))}
      </nav>
    </header>
  );
}
