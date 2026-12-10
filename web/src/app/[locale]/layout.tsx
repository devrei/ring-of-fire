import "../globals.css";

import type { Metadata } from "next";
import { Geist, Noto_Sans_Arabic, Noto_Sans_Devanagari, Noto_Sans_KR } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LANGUAGES, routing } from "@/i18n/routing";
import { ThemeBoot } from "@/components/ThemeBoot";
import { pageMetadata } from "@/lib/site";

const latin = Geist({ variable: "--font-latin", subsets: ["latin"] });
// One extra font per script; a page only links the one its language needs.
const korean = Noto_Sans_KR({ variable: "--font-script", subsets: ["latin"], weight: ["400", "500", "700"], preload: false });
const arabic = Noto_Sans_Arabic({ variable: "--font-script", subsets: ["arabic"], preload: false });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-script", subsets: ["devanagari"], preload: false });
const scriptFonts = { ko: korean, ar: arabic, hi: devanagari } as const;

/** Build one static copy of the site per language. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ title: t("title"), description: t("description"), path: "", locale });
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const script = scriptFonts[locale as keyof typeof scriptFonts];
  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={LANGUAGES[locale].dir}
      className={`${latin.variable} ${script?.variable ?? ""} h-full antialiased`}
    >
      <head><ThemeBoot /></head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
