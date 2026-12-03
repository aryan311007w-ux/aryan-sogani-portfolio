import Link from "next/link";
import { FolioSection } from "@/components/editorial/FolioSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { CodingSnapshotLedger } from "@/components/portfolio/CodingSnapshotLedger";
import { CompetitionsSection } from "@/components/portfolio/CompetitionsSection";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { EducationSection } from "@/components/portfolio/EducationSection";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { ProfileStrip } from "@/components/portfolio/ProfileStrip";
import { ProjectMonograph } from "@/components/portfolio/ProjectMonograph";
import { SkillCatalogue } from "@/components/portfolio/SkillCatalogue";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import {
  getCompletedAchievements,
  getPublicCompetitions,
  getPublicProjects,
} from "@/lib/content/selectors";

export default function HomePage() {
  const { profile, education, skills, projects, competitions, historicalBaselines } =
    PORTFOLIO_DATASET;

  const publicProjects = getPublicProjects(projects);
  const publicCompetitions = getPublicCompetitions(competitions);
  const completedAchievements = getCompletedAchievements(
    competitions,
    PORTFOLIO_DATASET.achievements
  );

  const primaryEducation = education[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    description: profile.headline,
    email: `mailto:${profile.contactEmail}`,
    alumniOf: primaryEducation
      ? {
          "@type": "CollegeOrUniversity",
          name: primaryEducation.institution,
        }
      : undefined,
    sameAs: profile.socials.map((s) => s.url),
  };

  return (
    <main id="main-content" className="bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <HeroSection profile={profile} />
      </div>

      {primaryEducation ? (
        <ProfileStrip education={primaryEducation} location={profile.location} />
      ) : null}

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <FolioSection
          id="projects"
          folioNumber="01"
          label="Selected Work"
          title="Featured Project"
          headingId="selected-work-heading"
          description="Verified public engineering build with documented individual contributions inside a team architecture."
        >
          <div className="space-y-6">
            {publicProjects.map((project) => (
              <ProjectMonograph key={project.id} project={project} />
            ))}
            <div className="flex justify-end">
              <Link
                href="/projects"
                className="tabular-telemetry inline-flex min-h-[44px] items-center text-xs font-medium tracking-wider text-accent uppercase underline underline-offset-4 hover:text-accent-hover"
              >
                Open Full Project Archive →
              </Link>
            </div>
          </div>
        </FolioSection>

        <FolioSection
          id="coding-snapshot"
          folioNumber="02"
          label="Algorithmic Ledger"
          title="Coding Profiles"
          headingId="coding-profiles-heading"
          description="Historical competitive programming snapshots dated 30 November 2026 alongside verified developer profiles."
        >
          <CodingSnapshotLedger
            baselines={historicalBaselines}
            socials={profile.socials}
          />
        </FolioSection>

        <FolioSection
          id="competitions"
          folioNumber="03"
          label="Hackathons & Contests"
          title="Competitions & Recognition"
          headingId="competitions-heading"
          description="Confirmed shortlist recognitions separated clearly from documented hackathon participations."
        >
          <CompetitionsSection
            achievements={completedAchievements}
            publicCompetitions={publicCompetitions}
          />
        </FolioSection>

        <FolioSection
          id="skills"
          folioNumber="04"
          label="Capabilities"
          title="Technical Skills"
          headingId="skills-heading"
          description="Categorized languages, computer science foundations, frameworks, and tools linked to documented builds."
        >
          <SkillCatalogue skills={skills} />
        </FolioSection>

        <FolioSection
          id="education"
          folioNumber="05"
          label="Academic Record"
          title="Education"
          headingId="education-heading"
          description="Undergraduate coursework and academic progression at IIIT Pune."
        >
          <EducationSection entries={education} />
        </FolioSection>

        <FolioSection
          id="about"
          folioNumber="06"
          label="Profile Narrative"
          title="About"
          headingId="about-heading"
          description="Engineering focus and approach."
        >
          <AboutSection profile={profile} />
        </FolioSection>

        <FolioSection
          id="contact"
          folioNumber="07"
          label="Correspondence"
          title="Contact"
          headingId="contact-heading"
          description="Direct email, professional links, and résumé download."
          className="border-b-0"
        >
          <ContactSection profile={profile} />
        </FolioSection>
      </div>
    </main>
  );
}
