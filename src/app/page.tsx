import { DesignSystemPreview } from "@/components/foundation/DesignSystemPreview";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";

export default function HomePage() {
  return <DesignSystemPreview verifiedLinks={VERIFIED_PROFILES.links} />;
}
