import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { MastheadNav } from "@/components/layout/MastheadNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { getSiteUrl, isPreviewDeployment } from "@/lib/site-url";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();
const isPreview = isPreviewDeployment();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${PORTFOLIO_DATASET.profile.fullName} — Portfolio | ${PORTFOLIO_DATASET.profile.headline}`,
    template: `%s | ${PORTFOLIO_DATASET.profile.fullName}`,
  },
  description:
    "Portfolio of Aryan Sogani — Electronics & Communication Engineering undergraduate at IIIT Pune, full-stack developer, and competitive programmer.",
  alternates: {
    canonical: "/",
  },
  robots: isPreview
    ? {
        index: false,
        follow: false,
        nocache: true,
      }
    : {
        index: true,
        follow: true,
      },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    title: `${PORTFOLIO_DATASET.profile.fullName} — Portfolio | ${PORTFOLIO_DATASET.profile.headline}`,
    description:
      "Full-stack applications, engineering case studies, hackathon history, and verified technical profiles of Aryan Sogani (IIIT Pune).",
    siteName: "Aryan Sogani — Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PORTFOLIO_DATASET.profile.fullName} — Portfolio | ${PORTFOLIO_DATASET.profile.headline}`,
    description:
      "Full-stack engineering case studies, live DSA telemetry, and Engineering Journey Map by Aryan Sogani (IIIT Pune).",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:border focus:border-hairline-strong focus:bg-surface focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-ink"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <MotionProvider>
            <MastheadNav fullName={PORTFOLIO_DATASET.profile.fullName} />
            <div className="flex-1">{children}</div>
            <SiteFooter
              fullName={PORTFOLIO_DATASET.profile.fullName}
              contactEmail={PORTFOLIO_DATASET.profile.contactEmail}
              socials={PORTFOLIO_DATASET.profile.socials}
              resumePath={PORTFOLIO_DATASET.profile.resume.pdfPublicPath}
            />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
