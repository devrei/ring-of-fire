import { getTranslations, setRequestLocale } from "next-intl/server";

import { Explorer } from "@/components/Explorer";
import { LanguagePicker } from "@/components/LanguagePicker";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const review = t("footer.review");
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 flex flex-col gap-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">{t("header.title")}</h1>
          <p className="max-w-2xl text-[var(--text-secondary)]">{t("header.intro")}</p>
        </div>
        <LanguagePicker label={t("header.language")} />
      </header>
      <Explorer />
      <footer className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
        <p>{t("footer.credits")}</p>
        {review && <p>{review}</p>}
      </footer>
    </main>
  );
}
