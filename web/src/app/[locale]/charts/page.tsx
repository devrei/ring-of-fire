import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ChartsExplorer } from "@/components/ChartsExplorer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/site";

import styles from "../page.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/charts">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "chartsPage" });
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "charts/", locale });
}

export default async function ChartsPage({ params }: PageProps<"/[locale]/charts">) {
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
        locale={locale} active="charts" labels={labels} languageLabel={t("header.language")}
        theme={{ label: t("theme.label"), system: t("theme.system"), light: t("theme.light"), dark: t("theme.dark") }}
        share={{ label: t("share.label"), title: t("share.title"), copied: t("share.copied"), failed: t("share.failed") }}
      />
      <main id="main" className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{t("chartsPage.title")}</h1>
            <p className={styles.intro}>{t("chartsPage.intro")}</p>
          </div>
        </header>
        <ChartsExplorer />
      </main>
      <SiteFooter
        locale={locale} labels={labels} credit={t("footer.credits")}
        review={review || undefined}
      />
    </>
  );
}
