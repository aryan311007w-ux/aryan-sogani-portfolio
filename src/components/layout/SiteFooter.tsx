import Link from "next/link";
import type { SocialLink as SocialLinkType } from "@/lib/schemas";

interface SiteFooterProps {
  fullName: string;
  contactEmail: string;
  socials: readonly SocialLinkType[];
  resumePath: string;
}

export function SiteFooter({
  fullName,
  contactEmail,
  socials,
  resumePath,
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-hairline bg-subtle/45">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="tabular-telemetry text-xs text-accent-signal"
              >
                +
              </span>
              <span className="text-base font-semibold tracking-tight text-ink">
                {fullName}
              </span>
            </div>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-secondary">
              B.Tech Electronics &amp; Communication Engineering, IIIT Pune
              (2025–2029). Full-stack systems and competitive programming.
            </p>
            <p className="mt-3">
              <a
                href={`mailto:${contactEmail}`}
                className="tabular-telemetry text-xs font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                {contactEmail}
              </a>
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
              Directory
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/#problem-solving"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Problem Solving
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Selected Work
                </Link>
              </li>
              <li>
                <Link
                  href="/journey"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Journey Map
                </Link>
              </li>
              <li>
                <Link
                  href="/#competitions"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Competitions
                </Link>
              </li>
              <li>
                <Link
                  href="/resume"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Résumé
                </Link>
              </li>
              <li>
                <a
                  href={resumePath}
                  download="aryan-sogani-resume.pdf"
                  className="text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Download Résumé PDF
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
              Verified Profiles
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {socials.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-accent"
                  >
                    <span>{social.label}</span>
                    <span
                      aria-hidden="true"
                      className="tabular-telemetry text-[11px] text-accent"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <p className="tabular-telemetry text-xs text-ink-muted">
            © {currentYear} {fullName}. Swiss Monograph // Portfolio.
          </p>
          <p className="tabular-telemetry text-xs text-ink-muted">
            + VERIFIED STATIC MONOGRAPH · NO FABRICATED TELEMETRY
          </p>
        </div>
      </div>
    </footer>
  );
}
