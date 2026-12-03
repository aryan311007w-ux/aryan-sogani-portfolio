"use client";

import { motion } from "motion/react";
import { useThemePolarity } from "@/components/providers/ThemeProvider";
import type { SocialLink } from "@/lib/schemas";

interface DesignSystemPreviewProps {
  verifiedLinks: readonly SocialLink[];
}

const COLOR_TOKENS = [
  {
    token: "--bg-canvas",
    label: "Archival Bone",
    swatchClass: "bg-canvas border border-hairline-strong",
    note: "Primary editorial ground",
  },
  {
    token: "--bg-surface",
    label: "Crisp Sheet",
    swatchClass: "bg-surface border border-hairline",
    note: "Elevated table / drawer surface",
  },
  {
    token: "--bg-subtle",
    label: "Drafting Stone",
    swatchClass: "bg-subtle border border-hairline",
    note: "Secondary inset rail",
  },
  {
    token: "--ink-primary",
    label: "Charcoal Carbon",
    swatchClass: "bg-ink",
    note: "Primary headings & prose",
  },
  {
    token: "--accent-primary",
    label: "Signal Vermilion",
    swatchClass: "bg-accent",
    note: "Editorial redline & focus",
  },
] as const;

const STATUS_BADGES = [
  { label: "LIVE", tone: "text-status-live border-status-live" },
  { label: "CACHED SNAPSHOT", tone: "text-status-cached border-status-cached" },
  { label: "VERIFIED MANUAL", tone: "text-status-manual border-status-manual" },
  {
    label: "HISTORICAL BASELINE",
    tone: "text-status-baseline border-status-baseline",
  },
  { label: "UNAVAILABLE", tone: "text-ink-muted border-hairline" },
] as const;

export function DesignSystemPreview({
  verifiedLinks,
}: DesignSystemPreviewProps) {
  const { polarity, togglePolarity } = useThemePolarity();

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 bg-accent-signal"
            />
            <span className="tabular-telemetry text-xs tracking-widest uppercase">
              Developer HQ // Swiss Monograph
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden tabular-telemetry text-xs text-ink-muted sm:inline">
              M1 FOUNDATION
            </span>
            <button
              type="button"
              onClick={togglePolarity}
              aria-pressed={polarity === "dark"}
              className="border border-hairline-strong bg-surface px-3 py-1.5 tabular-telemetry text-xs font-medium text-ink transition-colors hover:bg-subtle"
            >
              Polarity: {polarity === "light" ? "Archival Light" : "Obsidian Dark"}
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
      >
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          aria-labelledby="foundation-hero-heading"
          className="border-b border-hairline pb-12"
        >
          <p className="tabular-telemetry mb-4 text-xs tracking-widest text-accent uppercase">
            00 // Milestone 1 Design Foundation
          </p>
          <h1
            id="foundation-hero-heading"
            className="max-w-4xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl"
          >
            Architectural precision,{" "}
            <span className="font-serif font-normal italic">
              verified engineering telemetry
            </span>{" "}
            and editorial restraint.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary">
            This milestone establishes the Swiss Monograph typography system,
            accessible light/dark polarity tokens, Zod schema validation layer,
            and verified profile registry prior to Milestone 2 content intake.
          </p>
        </motion.section>

        <section
          aria-labelledby="typography-section-heading"
          className="grid grid-cols-1 gap-8 border-b border-hairline py-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-3">
            <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
              01 // Typography
            </p>
            <h2
              id="typography-section-heading"
              className="mt-2 text-xl font-semibold tracking-tight"
            >
              Type System
            </h2>
          </div>

          <div className="space-y-6 lg:col-span-9">
            <div className="editorial-grid-bg border border-hairline bg-surface p-6">
              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <p className="tabular-telemetry text-xs text-ink-muted">
                    DISPLAY &amp; UI
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight">
                    Plus Jakarta Sans
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Geometric grotesk for architectural headlines and case
                    studies.
                  </p>
                </div>
                <div>
                  <p className="tabular-telemetry text-xs text-ink-muted">
                    EDITORIAL VOICE
                  </p>
                  <p className="mt-2 font-serif text-3xl italic">
                    Instrument Serif
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Selective italic emphasis inside monograph lead statements.
                  </p>
                </div>
                <div>
                  <p className="tabular-telemetry text-xs text-ink-muted">
                    TELEMETRY &amp; INDICES
                  </p>
                  <p className="mt-2 tabular-telemetry text-xl font-medium">
                    JetBrains Mono 0123456789
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Tabular numerals for rating history and provenance badges.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="tokens-section-heading"
          className="grid grid-cols-1 gap-8 border-b border-hairline py-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-3">
            <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
              02 // Color &amp; Provenance
            </p>
            <h2
              id="tokens-section-heading"
              className="mt-2 text-xl font-semibold tracking-tight"
            >
              Surface &amp; Status Tokens
            </h2>
          </div>

          <div className="space-y-8 lg:col-span-9">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {COLOR_TOKENS.map((item) => (
                <div
                  key={item.token}
                  className="border border-hairline bg-surface p-4"
                >
                  <div className={`h-12 w-full ${item.swatchClass}`} />
                  <p className="mt-3 text-sm font-semibold">{item.label}</p>
                  <p className="tabular-telemetry text-xs text-ink-muted">
                    {item.token}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="border border-hairline bg-surface p-6">
              <p className="tabular-telemetry mb-4 text-xs text-ink-muted uppercase">
                Telemetry Provenance Badges (No Live Fetching in M1)
              </p>
              <div className="flex flex-wrap gap-3">
                {STATUS_BADGES.map((badge) => (
                  <span
                    key={badge.label}
                    className={`border px-2.5 py-1 tabular-telemetry text-xs font-medium ${badge.tone}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="registry-section-heading"
          className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-3">
            <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
              03 // Verified Registry
            </p>
            <h2
              id="registry-section-heading"
              className="mt-2 text-xl font-semibold tracking-tight"
            >
              External Profiles &amp; Gate Status
            </h2>
          </div>

          <div className="space-y-6 lg:col-span-9">
            <div className="divide-y divide-hairline border border-hairline bg-surface">
              {verifiedLinks.map((link) => (
                <div
                  key={link.platform}
                  className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold">{link.label}</p>
                    <p className="tabular-telemetry text-xs text-ink-muted">
                      @{link.handle}
                    </p>
                  </div>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="tabular-telemetry text-xs font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
                  >
                    {link.url}
                  </a>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-hairline bg-subtle p-5">
                <p className="tabular-telemetry text-xs text-ink-muted uppercase">
                  Milestone 1 Scope Guard
                </p>
                <p className="mt-2 text-sm text-ink-secondary">
                  3D Hero Specimen, live platform API adapters, and full
                  portfolio sections remain intentionally deferred until
                  subsequent milestones.
                </p>
              </div>
              <div className="border border-hairline bg-subtle p-5">
                <p className="tabular-telemetry text-xs text-ink-muted uppercase">
                  Publication Gating Active
                </p>
                <p className="mt-2 text-sm text-ink-secondary">
                  Schemas enforce strict{" "}
                  <code className="tabular-telemetry">verified</code> vs{" "}
                  <code className="tabular-telemetry">pending/draft</code>{" "}
                  isolation before Milestone 2 brief ingestion.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
