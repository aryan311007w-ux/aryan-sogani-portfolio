import Link from "next/link";
import { FolioSection } from "@/components/editorial/FolioSection";
import { JourneyPreviewSection } from "@/components/journey/JourneyPreviewSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { CompetitionsSection } from "@/components/portfolio/CompetitionsSection";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { EducationSection } from "@/components/portfolio/EducationSection";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { ProblemSolvingShowcase } from "@/components/portfolio/ProblemSolvingShowcase";
import { ProfileStrip } from "@/components/portfolio/ProfileStrip";
import { ProjectMonograph } from "@/components/portfolio/ProjectMonograph";
import { SkillCatalogue } from "@/components/portfolio/SkillCatalogue";
import type { ProblemSolvingShowcaseData } from "@/lib/activity";
import {
  getCompletedAchievements,
  getPublicCompetitions,
  getPublicProjects,
} from "@/lib/content/selectors";
import { buildPublicJourneyGraph } from "@/lib/journey/buildGraph";
import type { PortfolioDataset } from "@/lib/schemas";
import type { GitHubStatsEnvelope } from "@/lib/stats/normalizers/github";

interface HomePageContentProps {
  dataset: PortfolioDataset;
  problemSolvingData: ProblemSolvingShowcaseData;
  githubStats?: GitHubStatsEnvelope | null;
}

export function HomePageContent({
  dataset,
  problemSolvingData,
  githubStats,
}: HomePageContentProps) {
  const { profile, education, skills, projects, competitions, historicalBaselines } =
    dataset;

  const publicProjects = getPublicProjects(projects);
  const publicCompetitions = getPublicCompetitions(competitions);
  const completedAchievements = getCompletedAchievements(
    competitions,
    dataset.achievements
  );
  const journeyGraph = buildPublicJourneyGraph(dataset);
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
          id="problem-solving"
          folioNumber="01"
          label="Problem Solving"
          title="Problem Solving / Coding Activity"
          headingId="problem-solving-heading"
          description="Dynamic platform-reported solve totals across LeetCode, Codeforces, and GeeksforGeeks paired with a 365-day activity heatmap and GitHub repository overview."
        >
          <ProblemSolvingShowcase
            baselines={historicalBaselines}
            socials={profile.socials}
            initialData={problemSolvingData}
            githubStats={githubStats}
          />
        </FolioSection>

        <FolioSection
          id="projects"
          folioNumber="02"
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
          id="journey-preview"
          folioNumber="03"
          label="Evidence Topology"
          title="Engineering Journey"
          headingId="journey-preview-heading"
          description="Interactive verified graph linking education, technical capabilities, projects, and competitions."
        >
          <JourneyPreviewSection graph={journeyGraph} />
        </FolioSection>

        <FolioSection
          id="competitions"
          folioNumber="04"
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
          folioNumber="05"
          label="Capabilities"
          title="Technical Skills"
          headingId="skills-heading"
          description="Categorized languages, computer science foundations, frameworks, and tools linked to documented builds."
        >
          <SkillCatalogue skills={skills} />
        </FolioSection>

        <FolioSection
          id="education"
          folioNumber="06"
          label="Academic Record"
          title="Education"
          headingId="education-heading"
          description="Undergraduate coursework and academic progression at IIIT Pune."
        >
          <EducationSection entries={education} />
        </FolioSection>

        <FolioSection
          id="about"
          folioNumber="07"
          label="Profile Narrative"
          title="About"
          headingId="about-heading"
          description="Engineering focus and approach."
        >
          <AboutSection profile={profile} />
        </FolioSection>

        <FolioSection
          id="contact"
          folioNumber="08"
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
