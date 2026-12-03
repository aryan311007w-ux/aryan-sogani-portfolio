import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import {
  PortfolioDatasetSchema,
  VerifiedProfilesRegistrySchema,
} from "@/lib/schemas";

function main(): void {
  const registryCheck = VerifiedProfilesRegistrySchema.safeParse(VERIFIED_PROFILES);

  if (!registryCheck.success) {
    console.error("Verified profile registry validation failed:");
    for (const issue of registryCheck.error.issues) {
      console.error(` - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }

  // Verify root dataset schema compiles and exposes expected top-level fields.
  const shapeKeys = Object.keys(PortfolioDatasetSchema.shape);
  if (shapeKeys.length < 10) {
    console.error("PortfolioDatasetSchema is incomplete.");
    process.exit(1);
  }

  console.log(
    `[validate:content] Verified profile registry OK (${registryCheck.data.links.length} external links).`
  );
  console.log(
    `[validate:content] Schema modules compiled (${shapeKeys.length} domain collections ready for Milestone 2 content intake).`
  );
}

main();
