import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { ResumeDownload } from "@/components/editorial/ResumeDownload";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import {
  getCompletedAchievements,
  getPublicProjects,
} from "@/lib/content/selectors";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "View and download Aryan Sogani's official PDF résumé alongside verified education, skills, and project records.",
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    title: "Résumé | Aryan Sogani",
    description:
      "Official résumé PDF download and structured academic/engineering summary of Aryan Sogani.",
    url: "/resume",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ARYAN SOGANI // PORTFOLIO — Résumé",
      },
    ],
  },
};

export default function ResumePage() {
  const { profile, education, skills, projects, competitions } =
    PORTFOLIO_DATASET;
  const primaryEducation = education[0];
  const publicProjects = getPublicProjects(projects);
  const completedAchievements = getCompletedAchievements(competitions);

  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="no-print border-b border-hairline pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <MetaLabel tone="accent" bordered>
            Curriculum Vitae // Official PDF Asset
          </MetaLabel>
          <Link
            href="/"
            className="tabular-telemetry inline-flex min-h-[44px] items-center text-xs font-medium tracking-wider text-ink-secondary uppercase underline underline-offset-4 hover:text-accent"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <EditorialHeading as="h1">
              {profile.fullName} —{" "}
              <span className="font-serif font-normal italic">Résumé</span>
            </EditorialHeading>
            <p className="mt-3 max-w-2xl text-base text-ink-secondary">
              {profile.headline}. Direct access to the unmodified source PDF and
              structured dossier below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ResumeDownload
              href={profile.resume.pdfPublicPath}
              fileName={profile.resume.fileName}
              label={profile.resume.downloadLabel}
              variant="primary"
            />
            <a
              href={profile.resume.pdfPublicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center border border-hairline-strong bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-subtle"
            >
              Open PDF ↗
            </a>
          </div>
        </div>
      </div>

      {/* Embedded PDF Viewer + Accessible Fallback */}
      <section
        aria-labelledby="pdf-viewer-heading"
        className="no-print mt-10 border border-hairline bg-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-subtle/60 px-5 py-3.5">
          <div>
            <h2
              id="pdf-viewer-heading"
              className="tabular-telemetry text-xs font-semibold tracking-widest text-ink uppercase"
            >
              Document Preview ({profile.resume.fileName})
            </h2>
          </div>
          <a
            href={profile.resume.pdfPublicPath}
            download={profile.resume.fileName}
            className="tabular-telemetry text-xs font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
          >
            Direct Download Fallback ↓
          </a>
        </div>

        <div className="bg-subtle/30 p-3 sm:p-5">
          <object
            data={profile.resume.pdfPublicPath}
            type="application/pdf"
            aria-label={`${profile.fullName} Résumé PDF`}
            className="block h-[420px] w-full border border-hairline bg-surface sm:h-[520px]"
          >
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
                Inline PDF Viewer Unavailable
              </p>
              <p className="mt-2 max-w-md text-sm text-ink-secondary">
                This browser or environment does not render embedded PDFs inline.
                Use the download or open link below to inspect the original PDF.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <ResumeDownload
                  href={profile.resume.pdfPublicPath}
                  fileName={profile.resume.fileName}
                  label={profile.resume.downloadLabel}
                  variant="primary"
                />
                <a
                  href={profile.resume.pdfPublicPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center border border-hairline-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  Open PDF in New Tab ↗
                </a>
              </div>
            </div>
          </object>
          <p className="mt-3 text-xs text-ink-muted">
            If your browser or mobile device does not display embedded PDFs inline,{" "}
            <a
              href={profile.resume.pdfPublicPath}
              download={profile.resume.fileName}
              className="font-medium text-accent underline underline-offset-4"
            >
              download the original PDF directly
            </a>{" "}
            or{" "}
            <a
              href={profile.resume.pdfPublicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline underline-offset-4"
            >
              open it in a dedicated tab
            </a>
            .
          </p>
        </div>
      </section>

      {/* Structured Print & Screen-Reader Dossier */}
      <section
        aria-labelledby="structured-resume-heading"
        className="mt-12 border border-hairline bg-surface p-6 sm:p-10"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <h2
              id="structured-resume-heading"
              className="text-2xl font-semibold tracking-tight text-ink"
            >
              {profile.fullName}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">{profile.headline}</p>
          </div>
          <div className="tabular-telemetry text-xs text-ink-secondary sm:text-right">
            <p>{profile.location}</p>
            <p className="mt-1">
              <a
                href={`mailto:${profile.contactEmail}`}
                className="text-accent underline underline-offset-4"
              >
                {profile.contactEmail}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
          {primaryEducation ? (
            <div className="md:col-span-6">
              <h3 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
                Education
              </h3>
              <p className="mt-2 font-semibold text-ink">
                {primaryEducation.institution}
              </p>
              <p className="mt-1 text-sm text-ink-secondary">
                {primaryEducation.degree} ({primaryEducation.startDate}–
                {primaryEducation.endDate})
              </p>
              {primaryEducation.gpa ? (
                <p className="mt-1 tabular-telemetry text-xs text-ink">
                  CGPA: {primaryEducation.gpa}
                </p>
              ) : null}
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Coursework: {primaryEducation.relevantCoursework.join(", ")}
              </p>
            </div>
          ) : null}

          <div className="min-w-0 md:col-span-6">
            <h3 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
              Verified Profiles
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {profile.socials.map((social) => (
                <li key={social.platform} className="break-words">
                  <span className="font-medium text-ink">{social.label}:</span>{" "}
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tabular-telemetry break-all text-xs text-accent underline underline-offset-4"
                  >
                    {social.url}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-6">
            <h3 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
              Selected Team Project
            </h3>
            {publicProjects.map((project) => (
              <div key={project.id} className="mt-2">
                <p className="font-semibold text-ink">
                  {project.title} ({project.teamProjectName})
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  {project.tagline}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-ink-secondary">
                  {project.myContributions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="md:col-span-6">
            <h3 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
              Confirmed Recognition &amp; Skills
            </h3>
            <ul className="mt-2 space-y-2 text-sm text-ink-secondary">
              {completedAchievements.map((ach) => (
                <li key={ach.id}>
                  <span className="font-semibold text-ink">{ach.title}:</span>{" "}
                  {ach.result}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Skills: {skills.map((s) => s.name).join(" · ")}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
