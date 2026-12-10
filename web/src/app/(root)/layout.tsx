import "../globals.css";

import type { Metadata } from "next";
import { Geist } from "next/font/google";

import { ThemeBoot } from "@/components/ThemeBoot";
import { pageMetadata } from "@/lib/site";

const geist = Geist({ variable: "--font-latin", subsets: ["latin"] });

export const metadata: Metadata = pageMetadata({
  title: "Ring of Fire — explore the world's earthquakes",
  description:
    "Explore earthquakes since 2000 through an interactive globe, regional charts, impact data, and a data-grounded AI agent.",
  path: "",
  locale: "en",
  localized: false,
});

export default function RootLandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning lang="en" className={`${geist.variable} h-full antialiased`}>
      <head><ThemeBoot /></head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
