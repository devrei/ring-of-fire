import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CountryExplorer } from "@/components/CountryExplorer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { COUNTRIES, countryByCode, countryName } from "@/lib/countries";
import { pageMetadata } from "@/lib/site";

import styles from "../../page.module.css";

export function generateStaticParams() {
  return COUNTRIES.map((country) => ({ country: country.code }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/countries/[country]">): Promise<Metadata> {
  const { locale, country: code } = await params;
  const country = countryByCode(code);
  if (!country) return {};
  const t = await getTranslations({ locale, namespace: "country" });
  const name = countryName(country.code, locale);
  return pageMetadata({
    title: t("detailMetaTitle", { country: name }),
    description: t("detailMetaDescription", { country: name }),
    path: `countries/${country.code}/`,
    locale,
  });
}

export default async function CountryPage({ params }: PageProps<"/[locale]/countries/[country]">) {
  const { locale, country: code } = await params;
  const country = countryByCode(code);
  if (!country || code !== country.code) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const name = countryName(country.code, locale);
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
            <h1 className={styles.title}>{t("country.detailTitle", { country: name })}</h1>
            <p className={styles.intro}>{t("country.detailIntro", { code: country.code })}</p>
          </div>
        </header>
        <CountryExplorer country={country} />
      </main>
      <SiteFooter
        locale={locale} labels={labels} credit={t("footer.credits")}
        review={review || undefined}
      />
    </>
  );
}
