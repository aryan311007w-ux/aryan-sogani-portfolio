import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { validateResumePdfAsset } from "@/lib/content/resume";
import { validatePortfolioDataset } from "@/lib/content/validator";

function main(): void {
  const datasetResult = validatePortfolioDataset(PORTFOLIO_DATASET);

  if (!datasetResult.valid) {
    console.error("[validate:content] Portfolio dataset validation failed:");
    for (const issue of datasetResult.issues) {
      console.error(` - ${issue.path}: ${issue.message}`);
    }
    process.exit(1);
  }

  const resumeCheck = validateResumePdfAsset(
    PORTFOLIO_DATASET.profile.resume.pdfPublicPath
  );

  if (!resumeCheck.valid) {
    console.error(
      `[validate:content] Résumé asset validation failed: ${resumeCheck.error}`
    );
    process.exit(1);
  }

  console.log(
    `[validate:content] Dataset valid: ${datasetResult.summary.verifiedProjects} verified project(s), ${datasetResult.summary.draftProjects} draft project(s), ${datasetResult.summary.verifiedCompetitions} verified competition(s), ${datasetResult.summary.pendingOrDraftCompetitions} pending/draft competition(s).`
  );
  console.log(
    `[validate:content] Skills: ${datasetResult.summary.skills} | Historical snapshots: ${datasetResult.summary.historicalBaselines} | Public Journey Graph: ${datasetResult.summary.journeyNodes} nodes, ${datasetResult.summary.journeyEdges} edges.`
  );
  console.log(
    `[validate:content] Résumé PDF verified: ${resumeCheck.publicUrl} (${resumeCheck.sizeBytes} bytes).`
  );
}

main();
