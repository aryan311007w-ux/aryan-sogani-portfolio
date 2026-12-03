import type {
  Achievement,
  Certification,
  Experience,
  JourneyEdge,
} from "@/lib/schemas";

// Intentionally empty until verified work experience is supplied.
export const EXPERIENCE: Experience[] = [];

// Confirmed competition honors live in competitions.ts and surface via getCompletedAchievements().
export const ACHIEVEMENTS: Achievement[] = [];

// Intentionally empty until verified certification credentials are supplied.
export const CERTIFICATIONS: Certification[] = [];

// Evidence-backed edges are derived deterministically by buildPublicJourneyGraph() from verified content.
export const CURATED_JOURNEY_EDGES: JourneyEdge[] = [];
