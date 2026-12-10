import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CountryDirectory } from "@/components/CountryDirectory";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/site";

import styles from "../page.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/countries">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "country" });
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "countries/", locale });
}

export default async function CountriesPage({ params }: PageProps<"/[locale]/countries">) {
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
        locale={locale} active="countries" labels={labels} languageLabel={t("header.language")}
        theme={{ label: t("theme.label"), system: t("theme.system"), light: t("theme.light"), dark: t("theme.dark") }}
        share={{ label: t("share.label"), title: t("share.title"), copied: t("share.copied"), failed: t("share.failed") }}
      />
      <main id="main" className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{t("country.title")}</h1>
            <p className={styles.intro}>{t("country.intro")}</p>
          </div>
        </header>
        <CountryDirectory />
      </main>
      <SiteFooter
        locale={locale} labels={labels} credit={t("footer.credits")}
        review={review || undefined}
      />
    </>
  );
}
