import { z } from "zod";
import { ProjectSchema, type Project } from "@/lib/schemas";

const rawProjects: Project[] = [
  {
    id: "proj-sih-team-catalyst",
    slug: "societal-innovation-collaboration-portal",
    title: "Societal Innovation Collaboration Portal",
    teamProjectName: "SIH Team Catalyst",
    publicationStatus: "verified",
    ownership: "team",
    tagline:
      "A full-stack civic problem-solving platform for citizens and institutions to submit, categorize and track societal challenges.",
    category: "full-stack",
    featured: true,
    displayOrder: 1,
    role: "Team Member — Backend API, Data Storage, Authentication & RBAC",
    myContributions: [
      "Engineered REST APIs.",
      "Implemented MongoDB data storage.",
      "Implemented JWT authentication.",
      "Implemented role-based access control.",
    ],
    knownImplementationWork: [],
    status: "active",
    links: {
      liveDemoUrl: "https://sih-frontend-lake-one.vercel.app/",
      repositoryUrl: "https://github.com/raghatatetanu93-bot/sih-team-catalyst",
    },
    skillIds: [
      "skill-react",
      "skill-nodejs",
      "skill-expressjs",
      "skill-mongodb",
      "skill-jwt",
      "skill-rest-apis",
    ],
    techStackLabels: ["React", "Node.js", "Express.js", "MongoDB", "JWT"],
    competitionId: "comp-smart-india-hackathon",
    relatedAchievementLabel: "Smart India Hackathon — Internal Round Shortlisted",
    verifiedMetrics: [],
    caseStudy: {
      solution:
        "A full-stack civic problem-solving platform for citizens and institutions to submit, categorize and track societal challenges.",
      constraints: [],
      keyDecisionsAndTradeoffs: [],
      outcomesAndLearnings: [],
      pendingFields: [
        "problemStatement",
        "constraints",
        "architectureOverview",
        "keyDecisionsAndTradeoffs",
        "outcomesAndLearnings",
      ],
    },
    provenance: {
      sourceType: "verified-public-link",
      sourceNote:
        "Verified team repository and live demo URLs; individual team contributions and Smart India Hackathon Internal Round Shortlisted association supplied by owner.",
      verifiedPublicly: true,
    },
  },
  {
    id: "proj-unwritten-atlas",
    slug: "the-unwritten-atlas-the-cursed-sea",
    title: "The Unwritten Atlas: The Cursed Sea",
    publicationStatus: "draft",
    ownership: "unspecified",
    tagline:
      "Draft interactive project record awaiting verified live demo and source repository links.",
    category: "frontend-3d",
    featured: false,
    displayOrder: 2,
    role: "Creator (Draft)",
    myContributions: [],
    knownImplementationWork: [
      "Deterministic island generation.",
      "Smart route suggestions.",
      "HTTP 404 routing.",
      "Keyboard accessibility.",
      "Reduced-motion support.",
      "Original keepers, lore and illustrations.",
    ],
    status: "in-progress",
    links: {},
    skillIds: [],
    techStackLabels: [],
    verifiedMetrics: [],
    provenance: {
      sourceType: "draft",
      sourceNote:
        "Draft project record; live demo and verified GitHub repository URL must be supplied and verified before public listing.",
      verifiedPublicly: false,
    },
  },
];

export const PROJECTS: Project[] = z.array(ProjectSchema).parse(rawProjects);
