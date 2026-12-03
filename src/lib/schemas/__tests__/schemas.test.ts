import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import {
  CompetitionSchema,
  GfgManualRecordSchema,
  HistoricalPlatformBaselineSchema,
  ProfileSchema,
  ProjectSchema,
  VerifiedProfilesRegistrySchema,
} from "@/lib/schemas";

const baseProvenance = {
  sourceType: "owner-supplied" as const,
  sourceNote: "Unit test fixture record.",
  verifiedPublicly: false,
};

describe("Profile & Verified profiles registry", () => {
  it("contains all five verified owner handles and URLs", () => {
    const parsed = VerifiedProfilesRegistrySchema.safeParse(VERIFIED_PROFILES);
    assert.equal(parsed.success, true);

    assert.deepEqual(VERIFIED_PROFILES.handles, {
      github: "aryan311007w-ux",
      leetcode: "whitegalaxy4746",
      codeforces: "aryan311007w",
      geeksforgeeks: "aryan31d2xk",
    });

    const urls = VERIFIED_PROFILES.links.map((l) => l.url);
    assert.ok(urls.includes("https://github.com/aryan311007w-ux"));
    assert.ok(
      urls.includes("https://www.linkedin.com/in/aryan-jain-361a5b380/")
    );
    assert.ok(urls.includes("https://leetcode.com/u/whitegalaxy4746/"));
    assert.ok(urls.includes("https://codeforces.com/profile/aryan311007w"));
    assert.ok(
      urls.includes("https://www.geeksforgeeks.org/profile/aryan31d2xk")
    );
  });

  it("Test 1: valid personal profile passes schema validation", () => {
    const parsed = ProfileSchema.safeParse(PORTFOLIO_DATASET.profile);
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.fullName, "Aryan Sogani");
      assert.equal(parsed.data.contactEmail, "aryaniiitpune@gmail.com");
      assert.equal(
        parsed.data.resume.pdfPublicPath,
        "/files/aryan-sogani-resume.pdf"
      );
    }
  });

  it("Test 2: invalid personal profile fails schema validation", () => {
    const invalid = ProfileSchema.safeParse({
      ...PORTFOLIO_DATASET.profile,
      fullName: "",
      contactEmail: "not-an-email",
      resume: {
        pdfPublicPath: "files/no-leading-slash.txt",
        fileName: "resume.txt",
      },
    });
    assert.equal(invalid.success, false);
  });
});

describe("ProjectSchema & supplied project records", () => {
  it("Test 3 & 4: SIH project passes validation and is identified as a team project", () => {
    const sih = PORTFOLIO_DATASET.projects.find(
      (p) => p.id === "proj-sih-team-catalyst"
    );
    assert.ok(sih);
    const parsed = ProjectSchema.safeParse(sih);
    assert.equal(parsed.success, true);
    assert.equal(sih.ownership, "team");
    assert.equal(sih.teamProjectName, "SIH Team Catalyst");
    assert.equal(sih.title, "Societal Innovation Collaboration Portal");
    assert.equal(sih.publicationStatus, "verified");
    assert.ok(sih.myContributions.length >= 4);
  });

  it("accepts a draft project without repository or live demo links", () => {
    const draftProject = ProjectSchema.safeParse({
      id: "proj-unwritten-atlas",
      slug: "the-unwritten-atlas-the-cursed-sea",
      title: "The Unwritten Atlas: The Cursed Sea",
      publicationStatus: "draft",
      ownership: "unspecified",
      tagline: "Draft architectural record awaiting verified links.",
      category: "frontend-3d",
      displayOrder: 2,
      role: "Creator",
      status: "in-progress",
      links: {},
      skillIds: [],
      provenance: {
        sourceType: "draft",
        sourceNote: "Draft project.",
        verifiedPublicly: false,
      },
    });

    assert.equal(draftProject.success, true);
  });

  it("rejects a verified project lacking both repositoryUrl and liveDemoUrl", () => {
    const invalidVerified = ProjectSchema.safeParse({
      id: "proj-sih-catalyst",
      slug: "sih-team-catalyst",
      title: "SIH Team Catalyst",
      publicationStatus: "verified",
      ownership: "team",
      myContributions: ["Engineered REST APIs."],
      tagline: "Verified project slot requiring public proof links.",
      category: "full-stack",
      displayOrder: 1,
      role: "Developer",
      status: "production",
      links: {},
      skillIds: ["skill-react"],
      provenance: baseProvenance,
    });

    assert.equal(invalidVerified.success, false);
  });
});

describe("CompetitionSchema & supplied competition records", () => {
  it("Test 8: CodeQuezt is categorized as a coding-competition and kept draft", () => {
    const codequezt = PORTFOLIO_DATASET.competitions.find(
      (c) => c.id === "comp-codequezt"
    );
    assert.ok(codequezt);
    assert.equal(codequezt.type, "coding-competition");
    assert.equal(codequezt.categoryLabel, "Coding Competition");
    assert.equal(codequezt.publicationStatus, "draft");
  });

  it("allows pending/draft competition submissions with redacted event identity", () => {
    const pendingComp = CompetitionSchema.safeParse({
      id: "comp-pending-submission",
      publicationStatus: "pending",
      eventIdentityVisibility: "redacted",
      type: "hackathon",
      categoryLabel: "Hackathon",
      participationStatus: "pending-confirmation",
      date: "2026-03",
      role: "Team Member",
      summary: "Pending submission awaiting official organizer confirmation.",
      skillIds: [],
      provenance: {
        sourceType: "pending-verification",
        sourceNote: "Pending confirmation.",
        verifiedPublicly: false,
      },
    });

    assert.equal(pendingComp.success, true);
  });

  it("rejects verified competitions lacking public eventName or any provenance backing", () => {
    const invalidVerified = CompetitionSchema.safeParse({
      id: "comp-missing-proof",
      publicationStatus: "verified",
      eventIdentityVisibility: "public",
      type: "hackathon",
      categoryLabel: "Hackathon",
      participationStatus: "participant",
      role: "Engineer",
      summary: "Missing eventName and provenance backing.",
      skillIds: [],
      provenance: baseProvenance,
    });

    assert.equal(invalidVerified.success, false);
  });
});

describe("Historical stats & GeeksforGeeks manual schemas", () => {
  it("Test 9: historical stats retain their November 30, 2026 snapshot date", () => {
    assert.equal(PORTFOLIO_DATASET.historicalBaselines.length, 3);
    for (const snapshot of PORTFOLIO_DATASET.historicalBaselines) {
      const parsed = HistoricalPlatformBaselineSchema.safeParse(snapshot);
      assert.equal(parsed.success, true);
      assert.equal(snapshot.snapshotDate, "2026-11-30");
      assert.equal(snapshot.isLiveData, false);
      assert.equal(snapshot.sourceType, "historical-snapshot");
    }

    const cf = PORTFOLIO_DATASET.historicalBaselines.find(
      (s) => s.provider === "codeforces"
    );
    assert.ok(cf);
    assert.equal(cf.metrics[0]?.displayValue, "1277");
  });

  it("validates nullable manual GeeksforGeeks snapshot records", () => {
    const record = GfgManualRecordSchema.safeParse({
      handle: "aryan31d2xk",
      profileUrl: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
      codingScore: null,
      problemsSolvedTotal: null,
      difficultyBreakdown: {
        school: null,
        basic: null,
        easy: null,
        medium: null,
        hard: null,
      },
      instituteRank: null,
      currentStreakDays: null,
      verifiedAt: "2026-11-30T00:00:00Z",
      verificationMethod: "owner-verified-profile-snapshot",
    });

    assert.equal(record.success, true);
  });
});
