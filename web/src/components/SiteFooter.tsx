import Link from "next/link";

import type { SiteLabels } from "./SiteHeader";
import styles from "./SiteFooter.module.css";

export function SiteFooter(props: {
  locale: string;
  labels: SiteLabels;
  credit: string;
  review?: string;
}) {
  const { locale, labels } = props;
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.heading}>
          <Link href="/" className={styles.brand}>Ring of Fire</Link>
          <span>{props.credit}</span>
        </div>
        <nav className={styles.links} aria-label={labels.navigation}>
          <Link href="/">{labels.home}</Link>
          <Link href={`/${locale}/`}>{labels.reports}</Link>
          <Link href={`/${locale}/charts/`}>{labels.charts}</Link>
          <Link href={`/${locale}/countries/`}>{labels.countries}</Link>
          <Link href="/docs/">{labels.howItWorks}</Link>
        </nav>
        {props.review && <p className={styles.review}>{props.review}</p>}
      </div>
    </footer>
  );
}
