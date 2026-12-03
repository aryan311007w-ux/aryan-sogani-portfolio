import { COMPETITIONS } from "@/content/competitions";
import { EDUCATION } from "@/content/education";
import { HISTORICAL_STATS } from "@/content/historical-stats";
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CURATED_JOURNEY_EDGES,
  EXPERIENCE,
} from "@/content/milestones";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { SKILLS } from "@/content/skills";
import { PortfolioDatasetSchema, type PortfolioDataset } from "@/lib/schemas";

export const PORTFOLIO_DATASET: PortfolioDataset = PortfolioDatasetSchema.parse({
  profile: PROFILE,
  education: EDUCATION,
  skills: SKILLS,
  projects: PROJECTS,
  competitions: COMPETITIONS,
  experience: EXPERIENCE,
  achievements: ACHIEVEMENTS,
  certifications: CERTIFICATIONS,
  journeyEdges: CURATED_JOURNEY_EDGES,
  historicalBaselines: HISTORICAL_STATS,
});
