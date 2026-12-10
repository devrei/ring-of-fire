"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { COUNTRIES, countryFlag, countryName } from "@/lib/countries";

import styles from "./CountryDirectory.module.css";

export function CountryDirectory() {
  const t = useTranslations("country");
  const locale = useLocale();
  const [search, setSearch] = useState("");
  const countries = useMemo(() => {
    const collator = new Intl.Collator(locale);
    const needle = search.trim().toLocaleLowerCase(locale);
    return COUNTRIES.map((country) => ({ ...country, name: countryName(country.code, locale) }))
      .filter((country) => !needle || country.name.toLocaleLowerCase(locale).includes(needle) || country.code.toLowerCase().includes(needle))
      .sort((a, b) => collator.compare(a.name, b.name));
  }, [locale, search]);

  return (
    <section aria-labelledby="country-directory-title" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2 id="country-directory-title" className={styles.title}>{t("directoryTitle")}</h2>
          <p className={styles.note}>{t("directoryNote", { n: COUNTRIES.length })}</p>
        </div>
        <label className={styles.search}>
          <span>{t("search")}</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" />
        </label>
      </div>
      <p className="visually-hidden" aria-live="polite">{t("results", { n: countries.length })}</p>
      <ul className={styles.grid}>
        {countries.map((country) => (
          <li key={country.code}>
            <Link href={`/${locale}/countries/${country.code}/`}>
              <span className={styles.countryName}>
                <span className={styles.flag} aria-hidden="true">{countryFlag(country.code)}</span>
                <span>{country.name}</span>
              </span>
              <code>{country.code}</code>
            </Link>
          </li>
        ))}
      </ul>
      {!countries.length && <p className={styles.empty}>{t("empty")}</p>}
    </section>
  );
}
