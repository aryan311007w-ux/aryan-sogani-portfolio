import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { validateResumePdfAsset } from "@/lib/content/resume";
import {
  getCompletedAchievements,
  getPublicCompetitions,
  getPublicProjectBySlug,
  getPublicProjects,
} from "@/lib/content/selectors";
import { validatePortfolioDataset } from "@/lib/content/validator";

describe("PORTFOLIO_DATASET integrity & exclusion rules", () => {
  it("validates the complete Milestone 2 portfolio dataset cleanly", () => {
    const result = validatePortfolioDataset(PORTFOLIO_DATASET);
    assert.equal(result.valid, true);
    assert.deepEqual(result.issues, []);
    assert.equal(result.summary.verifiedProjects, 1);
    assert.equal(result.summary.draftProjects, 1);
    assert.equal(result.summary.verifiedCompetitions, 4);
    assert.equal(result.summary.pendingOrDraftCompetitions, 3);
    assert.equal(result.summary.skills, 22);
    assert.equal(result.summary.historicalBaselines, 3);
  });

  it("Test 5: ensures excluded legacy project names are absent and TypeScript is excluded from personal skills", () => {
    const excludedLegacyToken = ["crypto", "guard"].join("");
    const serialized = JSON.stringify(PORTFOLIO_DATASET).toLowerCase();
    assert.equal(serialized.includes(excludedLegacyToken), false);
    assert.equal(
      PORTFOLIO_DATASET.skills.some(
        (skill) => skill.name.toLowerCase() === "typescript"
      ),
      false
    );
  });

  it("Test 6: excludes The Unwritten Atlas: The Cursed Sea from public projects", () => {
    const publicProjects = getPublicProjects(PORTFOLIO_DATASET.projects);
    assert.equal(publicProjects.length, 1);
    assert.equal(publicProjects[0]?.id, "proj-sih-team-catalyst");
    assert.equal(
      getPublicProjectBySlug(
        PORTFOLIO_DATASET.projects,
        "the-unwritten-atlas-the-cursed-sea"
      ),
      undefined
    );
  });

  it("Test 7: excludes pending and draft competitions from public listings and completed achievements", () => {
    const publicCompetitions = getPublicCompetitions(
      PORTFOLIO_DATASET.competitions
    );
    const publicIds = publicCompetitions.map((c) => c.id);
    assert.ok(publicIds.includes("comp-cortex-2026"));
    assert.ok(publicIds.includes("comp-smart-india-hackathon"));
    assert.ok(publicIds.includes("comp-toggle-wars"));
    assert.ok(publicIds.includes("comp-agntid-security-challenge"));
    assert.equal(publicIds.includes("comp-hax-baby"), false);
    assert.equal(publicIds.includes("comp-codequezt"), false);
    assert.equal(publicIds.includes("comp-unsaidtalks"), false);

    const achievements = getCompletedAchievements(
      PORTFOLIO_DATASET.competitions,
      PORTFOLIO_DATASET.achievements
    );
    const achievementIds = achievements.map((a) => a.id);
    assert.deepEqual(
      achievementIds.slice().sort(),
      ["comp-cortex-2026", "comp-smart-india-hackathon"].sort()
    );
    assert.equal(achievementIds.includes("comp-unsaidtalks"), false);
    assert.equal(achievementIds.includes("comp-hax-baby"), false);
    assert.equal(achievementIds.includes("comp-codequezt"), false);
  });

  it("rejects dangling references and verified competitions linking to draft projects", () => {
    const mutated = structuredClone(PORTFOLIO_DATASET);
    mutated.projects[0]!.skillIds.push("skill-nonexistent");
    mutated.journeyEdges.push({
      id: "edge-broken",
      sourceId: "skill-react",
      targetId: "proj-missing",
      relation: "APPLIED_IN",
    });
    mutated.competitions[1]!.linkedProjectId = "proj-unwritten-atlas";

    const result = validatePortfolioDataset(mutated);
    assert.equal(result.valid, false);
    const messages = result.issues.map((i) => i.message);
    assert.ok(
      messages.some((m) => m.includes('Unknown skillId "skill-nonexistent"'))
    );
    assert.ok(
      messages.some((m) => m.includes('Missing target node reference "proj-missing"'))
    );
    assert.ok(
      messages.some((m) =>
        m.includes("cannot publicly reference non-verified project")
      )
    );
  });
});

describe("Résumé PDF asset verification", () => {
  it("Test 14: résumé metadata references the real valid PDF at /files/aryan-sogani-resume.pdf", () => {
    assert.equal(
      PORTFOLIO_DATASET.profile.resume.pdfPublicPath,
      "/files/aryan-sogani-resume.pdf"
    );
    const check = validateResumePdfAsset(
      PORTFOLIO_DATASET.profile.resume.pdfPublicPath
    );
    assert.equal(check.valid, true);
    assert.ok((check.sizeBytes ?? 0) > 0);
  });

  it("Test 15: reports missing or invalid non-PDF résumé assets", () => {
    const missingCheck = validateResumePdfAsset("/files/does-not-exist.pdf");
    assert.equal(missingCheck.valid, false);
    assert.match(missingCheck.error ?? "", /Missing résumé PDF/i);

    const tempPublicDir = fs.mkdtempSync(path.join(os.tmpdir(), "resume-test-"));
    try {
      const filesDir = path.join(tempPublicDir, "files");
      fs.mkdirSync(filesDir, { recursive: true });
      fs.writeFileSync(path.join(filesDir, "corrupt.pdf"), "NOT_A_PDF_HEADER");

      const invalidCheck = validateResumePdfAsset(
        "/files/corrupt.pdf",
        tempPublicDir
      );
      assert.equal(invalidCheck.valid, false);
      assert.match(invalidCheck.error ?? "", /not a valid PDF/i);
    } finally {
      fs.rmSync(tempPublicDir, { recursive: true, force: true });
    }
  });
});
