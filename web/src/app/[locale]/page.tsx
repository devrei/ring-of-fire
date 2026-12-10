import { getTranslations, setRequestLocale } from "next-intl/server";

import { Explorer } from "@/components/Explorer";
import { LanguagePicker } from "@/components/LanguagePicker";

import styles from "./page.module.css";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const review = t("footer.review");
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{t("header.title")}</h1>
          <p className={styles.intro}>{t("header.intro")}</p>
        </div>
        <LanguagePicker label={t("header.language")} />
      </header>
      <Explorer />
      <footer className={styles.footer}>
        <p>{t("footer.credits")}</p>
        {review && <p>{review}</p>}
      </footer>
    </main>
  );
}
