import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import {
  getPublicCompetitions,
  getPublicProjectBySlug,
  getPublicProjects,
} from "@/lib/content/selectors";
import { validatePortfolioDataset } from "@/lib/content/validator";
import type { PortfolioDataset } from "@/lib/schemas";

function buildTestFixture(): PortfolioDataset {
  return {
    profile: {
      fullName: "Test Fixture Owner",
      headline: "Software Engineering Monograph Test Fixture",
      editorialThesis:
        "Synthetic test-only thesis validating referential integrity and publication gating.",
      aboutParagraphs: [
        "Synthetic unit-test paragraph verifying schema validation rules only.",
      ],
      location: "Test Location",
      availabilityStatus: {
        label: "Fixture Status",
        acceptingOpportunities: true,
        updatedAt: "2026-12-03",
      },
      contactEmail: "test@example.com",
      resume: {
        pdfPublicPath: "/resume/test.pdf",
        fileName: "test.pdf",
        lastUpdated: "2026-12-03",
      },
      platformHandles: VERIFIED_PROFILES.handles,
      socials: VERIFIED_PROFILES.links,
    },
    education: [
      {
        id: "edu-test-university",
        institution: "Test University",
        location: "Test City",
        degree: "B.Tech",
        fieldOfStudy: "Computer Science",
        startDate: "2024-08",
        endDate: "Present",
        honors: [],
        relevantCoursework: [],
        linkedSkillIds: ["skill-typescript"],
      },
    ],
    skills: [
      {
        id: "skill-typescript",
        name: "TypeScript",
        category: "languages",
        coreFocus: true,
        journeyDomain: "fullstack",
      },
    ],
    projects: [
      {
        id: "proj-verified-sample",
        slug: "verified-sample",
        title: "Verified Sample Project",
        publicationStatus: "verified",
        tagline: "Verified fixture project meeting all publication gates.",
        category: "systems",
        featured: true,
        displayOrder: 1,
        timeframe: { start: "2025-09", end: "2025-12" },
        role: "Lead Engineer",
        status: "production",
        links: { repositoryUrl: "https://github.com/example/verified-sample" },
        skillIds: ["skill-typescript"],
        verifiedMetrics: [],
        caseStudy: {
          problemStatement:
            "Synthetic problem statement of sufficient length for schema testing.",
          constraints: ["Deterministic build validation"],
          architectureOverview:
            "Synthetic architecture overview describing modular server validation.",
          keyDecisionsAndTradeoffs: [
            {
              decision: "Adopt Zod schema validation",
              rationale: "Enforces compile and build-time data consistency.",
            },
          ],
          outcomesAndLearnings: [
            "Verified clean rejection of dangling references.",
          ],
        },
      },
      {
        id: "proj-draft-atlas",
        slug: "the-unwritten-atlas-cursed-sea",
        title: "The Unwritten Atlas: The Cursed Sea",
        publicationStatus: "draft",
        tagline: "Draft project held out of public routes until links verify.",
        category: "frontend-3d",
        featured: false,
        displayOrder: 2,
        timeframe: { start: "2026-01", end: "Ongoing" },
        role: "Author",
        status: "in-progress",
        links: {},
        skillIds: ["skill-typescript"],
        verifiedMetrics: [],
      },
    ],
    competitions: [
      {
        id: "comp-verified-sample",
        publicationStatus: "verified",
        eventIdentityVisibility: "public",
        eventName: "Verified Contest Fixture",
        organizer: "Test Organizer",
        type: "hackathon",
        date: "2025-11",
        resultOrPlacement: "Winner",
        role: "Engineer",
        summary:
          "Synthetic verified competition fixture linking to verified project.",
        verification: {
          status: "verified-link",
          proofUrl: "https://example.com/proof",
          proofLabel: "Official Proof",
        },
        linkedProjectId: "proj-verified-sample",
        skillIds: ["skill-typescript"],
      },
      {
        id: "comp-pending-fixture",
        publicationStatus: "pending",
        eventIdentityVisibility: "redacted",
        type: "hackathon",
        date: "2026-02",
        role: "Engineer",
        summary: "Pending unverified submission that must stay hidden publicly.",
        skillIds: ["skill-typescript"],
      },
    ],
    experience: [],
    achievements: [],
    certifications: [],
    journeyEdges: [
      {
        id: "edge-skill-proj",
        sourceId: "skill-typescript",
        targetId: "proj-verified-sample",
        relation: "APPLIED_IN",
      },
    ],
    historicalBaselines: [],
  };
}

describe("validatePortfolioDataset & public selectors", () => {
  it("passes valid dataset and hides draft/pending items from public selectors", () => {
    const dataset = buildTestFixture();
    const result = validatePortfolioDataset(dataset);

    assert.equal(result.valid, true);
    assert.deepEqual(result.issues, []);
    assert.equal(result.summary.verifiedProjects, 1);
    assert.equal(result.summary.draftProjects, 1);
    assert.equal(result.summary.verifiedCompetitions, 1);
    assert.equal(result.summary.pendingOrDraftCompetitions, 1);

    const publicProjects = getPublicProjects(dataset.projects);
    assert.equal(publicProjects.length, 1);
    assert.equal(publicProjects[0]?.id, "proj-verified-sample");
    assert.equal(
      getPublicProjectBySlug(dataset.projects, "the-unwritten-atlas-cursed-sea"),
      undefined
    );

    const publicCompetitions = getPublicCompetitions(dataset.competitions);
    assert.equal(publicCompetitions.length, 1);
    assert.equal(publicCompetitions[0]?.id, "comp-verified-sample");
  });

  it("detects dangling skillIds, dangling journey edges, and verified competitions referencing draft projects", () => {
    const dataset = buildTestFixture();
    dataset.projects[0]!.skillIds.push("skill-nonexistent");
    dataset.journeyEdges.push({
      id: "edge-broken",
      sourceId: "skill-typescript",
      targetId: "proj-missing",
      relation: "APPLIED_IN",
    });
    dataset.competitions[0]!.linkedProjectId = "proj-draft-atlas";

    const result = validatePortfolioDataset(dataset);
    assert.equal(result.valid, false);
    const messages = result.issues.map((i) => i.message);
    assert.ok(
      messages.some((m) => m.includes('Unknown skillId "skill-nonexistent"'))
    );
    assert.ok(
      messages.some((m) => m.includes('Dangling edge targetId "proj-missing"'))
    );
    assert.ok(
      messages.some((m) =>
        m.includes("cannot publicly reference non-verified project")
      )
    );
  });
});
