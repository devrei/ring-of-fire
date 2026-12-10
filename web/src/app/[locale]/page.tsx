import { getTranslations, setRequestLocale } from "next-intl/server";

import { Explorer } from "@/components/Explorer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

import styles from "./page.module.css";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const review = t("footer.review");
  const labels = {
    navigation: t("nav.label"), skip: t("nav.skip"), home: t("nav.home"), reports: t("nav.reports"),
    charts: t("nav.charts"), countries: t("nav.countries"), howItWorks: t("nav.howItWorks"),
  };
  return (
    <>
      <SiteHeader
        locale={locale} active="reports" labels={labels} languageLabel={t("header.language")}
        theme={{ label: t("theme.label"), system: t("theme.system"), light: t("theme.light"), dark: t("theme.dark") }}
        share={{ label: t("share.label"), title: t("share.title"), copied: t("share.copied"), failed: t("share.failed") }}
      />
      <main id="main" className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{t("header.title")}</h1>
            <p className={styles.intro}>{t("header.intro")}</p>
          </div>
        </header>
        <Explorer />
      </main>
      <SiteFooter
        locale={locale} labels={labels} credit={t("footer.credits")}
        review={review || undefined}
      />
    </>
  );
}
