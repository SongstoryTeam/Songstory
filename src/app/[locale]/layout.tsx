import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { playfair, dmSans } from "@/lib/fonts";
import { AppShell } from "@/components/layout/AppShell";
import { cx } from "@/lib/cx";
import styles from "./layout.module.css";
import "@/app/globals.css";

const SUPPORTED_LOCALES = ["uk", "en"] as const;
type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const metadata: Metadata = {
  title: {
    default: "Songstory — Музика до кожного розділу книги",
    template: "%s — Songstory",
  },
  description:
    "Знаходь музичні рекомендації до кожного розділу улюбленої книги. Спільнота підбирає треки, що передають настрій — розділ за розділом.",
};

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

function isSupportedLocale(locale: string): locale is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale);
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={cx(playfair.variable, dmSans.variable, styles.html)}
      suppressHydrationWarning
    >
      <body className={styles.body} suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <AppShell locale={locale}>{children}</AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
