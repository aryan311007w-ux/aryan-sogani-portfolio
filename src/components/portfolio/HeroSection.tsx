import Link from "next/link";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { ResumeDownload } from "@/components/editorial/ResumeDownload";
import { SocialLink } from "@/components/editorial/SocialLink";
import { HeroSpecimenLoader } from "@/components/three/HeroSpecimenLoader";
import type { Profile } from "@/lib/schemas";

interface HeroSectionProps {
  profile: Profile;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const githubLink = profile.socials.find((s) => s.platform === "github");
  const linkedinLink = profile.socials.find((s) => s.platform === "linkedin");

  return (
    <section
      aria-labelledby="hero-heading"
      className="py-12 sm:py-16 lg:py-20"
    >
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <MetaLabel tone="accent" bordered>
              {profile.fullName}
            </MetaLabel>
            <MetaLabel>
              Electronics &amp; Communication Engineering · IIIT Pune
            </MetaLabel>
          </div>

          <p className="mt-5 tabular-telemetry text-xs font-medium tracking-wider text-ink-secondary uppercase sm:text-sm">
            {profile.headline}
          </p>

          <EditorialHeading as="h1" id="hero-heading" className="mt-4">
            Engineering ideas into{" "}
            <span className="font-serif font-normal italic">
              thoughtful digital products.
            </span>
          </EditorialHeading>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            Building full-stack applications, exploring technical challenges and
            continuously improving through competitive programming and hackathons.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ResumeDownload
              href={profile.resume.pdfPublicPath}
              fileName={profile.resume.fileName}
              label={profile.resume.downloadLabel}
              variant="primary"
            />
            <Link
              href="/projects"
              className="inline-flex min-h-[44px] items-center justify-center border border-hairline-strong bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-subtle"
            >
              Explore Selected Work
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-hairline pt-6">
            <span className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
              Direct Links
            </span>
            {githubLink ? (
              <SocialLink
                href={githubLink.url}
                label="GitHub"
                variant="inline"
              />
            ) : null}
            {linkedinLink ? (
              <SocialLink
                href={linkedinLink.url}
                label="LinkedIn"
                variant="inline"
              />
            ) : null}
            <a
              href={`mailto:${profile.contactEmail}`}
              className="tabular-telemetry text-xs font-medium text-ink-secondary underline decoration-hairline underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              {profile.contactEmail}
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroSpecimenLoader />
        </div>
      </div>
    </section>
  );
}
