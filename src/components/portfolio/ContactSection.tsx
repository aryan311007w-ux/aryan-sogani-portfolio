import { MotionReveal } from "@/components/editorial/MotionReveal";
import { ResumeDownload } from "@/components/editorial/ResumeDownload";
import { SocialLink } from "@/components/editorial/SocialLink";
import type { Profile } from "@/lib/schemas";

interface ContactSectionProps {
  profile: Profile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const githubLink = profile.socials.find((s) => s.platform === "github");
  const linkedinLink = profile.socials.find((s) => s.platform === "linkedin");

  return (
    <MotionReveal>
      <div className="border border-hairline-strong bg-surface p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="tabular-telemetry text-xs tracking-widest text-accent uppercase">
              Direct Correspondence
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Open to engineering conversations,{" "}
              <span className="font-serif font-normal italic">
                hackathons, and technical collaboration.
              </span>
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
              Reach out directly via email for recruiter inquiries, collaborative
              builds, or technical discussions, or review my résumé and verified
              developer profiles.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.contactEmail}`}
                className="inline-flex min-h-[44px] items-center justify-center border border-accent bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                Email {profile.contactEmail}
              </a>
              <ResumeDownload
                href={profile.resume.pdfPublicPath}
                fileName={profile.resume.fileName}
                label={profile.resume.downloadLabel}
                variant="outline"
              />
            </div>
          </div>

          <div className="border-t border-hairline pt-6 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <p className="tabular-telemetry mb-2 text-xs tracking-widest text-ink-muted uppercase">
              Primary Channels
            </p>
            <div>
              {linkedinLink ? (
                <SocialLink
                  href={linkedinLink.url}
                  label="LinkedIn"
                  handle={linkedinLink.handle}
                  variant="row"
                />
              ) : null}
              {githubLink ? (
                <SocialLink
                  href={githubLink.url}
                  label="GitHub"
                  handle={githubLink.handle}
                  variant="row"
                />
              ) : null}
              <a
                href={`mailto:${profile.contactEmail}`}
                className="group flex min-h-[44px] items-center justify-between gap-4 py-3.5 transition-colors"
              >
                <div>
                  <span className="block text-sm font-medium text-ink group-hover:text-accent">
                    Direct Email
                  </span>
                  <span className="tabular-telemetry block text-xs text-ink-muted">
                    {profile.contactEmail}
                  </span>
                </div>
                <span className="tabular-telemetry text-xs text-accent">
                  mailto ↗
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </MotionReveal>
  );
}
