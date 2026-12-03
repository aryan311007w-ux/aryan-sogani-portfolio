import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import {
  CompetitionSchema,
  GfgManualRecordSchema,
  ProjectSchema,
  VerifiedProfilesRegistrySchema,
} from "@/lib/schemas";

describe("Verified profiles registry", () => {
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
});

describe("ProjectSchema publication gating", () => {
  it("accepts a draft project without repository or live demo links", () => {
    const draftProject = ProjectSchema.safeParse({
      id: "proj-unwritten-atlas",
      slug: "unwritten-atlas-cursed-sea",
      title: "The Unwritten Atlas: The Cursed Sea",
      publicationStatus: "draft",
      tagline: "Draft architectural record awaiting verified links.",
      category: "frontend-3d",
      displayOrder: 2,
      timeframe: { start: "2026-01", end: "Ongoing" },
      role: "Creator",
      status: "in-progress",
      links: {},
      skillIds: ["skill-ts"],
    });

    assert.equal(draftProject.success, true);
  });

  it("rejects a verified project lacking both repositoryUrl and liveDemoUrl", () => {
    const invalidVerified = ProjectSchema.safeParse({
      id: "proj-sih-catalyst",
      slug: "sih-team-catalyst",
      title: "SIH Team Catalyst",
      publicationStatus: "verified",
      tagline: "Verified project slot requiring public proof links.",
      category: "full-stack",
      displayOrder: 1,
      timeframe: { start: "2025-09", end: "2025-12" },
      role: "Developer",
      status: "production",
      links: {},
      skillIds: ["skill-ts"],
    });

    assert.equal(invalidVerified.success, false);
  });
});

describe("CompetitionSchema publication gating", () => {
  it("allows pending/draft competition submissions with redacted event identity", () => {
    const pendingComp = CompetitionSchema.safeParse({
      id: "comp-pending-submission",
      publicationStatus: "pending",
      eventIdentityVisibility: "redacted",
      type: "hackathon",
      date: "2026-03",
      role: "Team Member",
      summary: "Pending submission awaiting official organizer confirmation.",
      skillIds: ["skill-ts"],
    });

    assert.equal(pendingComp.success, true);
  });

  it("rejects verified competitions missing proofUrl or public eventName", () => {
    const invalidVerified = CompetitionSchema.safeParse({
      id: "comp-missing-proof",
      publicationStatus: "verified",
      eventIdentityVisibility: "public",
      organizer: "Test Organizer",
      type: "hackathon",
      date: "2025-11",
      resultOrPlacement: "Finalist",
      role: "Engineer",
      summary: "Missing eventName and verification proof link.",
      skillIds: ["skill-ts"],
    });

    assert.equal(invalidVerified.success, false);
  });
});

describe("GfgManualRecordSchema", () => {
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
      verifiedAt: "2026-12-03T08:00:00Z",
      verificationMethod: "owner-verified-profile-snapshot",
    });

    assert.equal(record.success, true);
  });
});
