import {
  VerifiedProfilesRegistrySchema,
  type VerifiedProfilesRegistry,
} from "@/lib/schemas";

const rawVerifiedProfiles: VerifiedProfilesRegistry = {
  handles: {
    github: "aryan311007w-ux",
    leetcode: "whitegalaxy4746",
    codeforces: "aryan311007w",
    geeksforgeeks: "aryan31d2xk",
  },
  links: [
    {
      platform: "github",
      label: "GitHub",
      handle: "aryan311007w-ux",
      url: "https://github.com/aryan311007w-ux",
      showInHeader: true,
    },
    {
      platform: "linkedin",
      label: "LinkedIn",
      handle: "aryan-jain-361a5b380",
      url: "https://www.linkedin.com/in/aryan-jain-361a5b380/",
      showInHeader: true,
    },
    {
      platform: "leetcode",
      label: "LeetCode",
      handle: "whitegalaxy4746",
      url: "https://leetcode.com/u/whitegalaxy4746/",
      showInHeader: false,
    },
    {
      platform: "codeforces",
      label: "Codeforces",
      handle: "aryan311007w",
      url: "https://codeforces.com/profile/aryan311007w",
      showInHeader: false,
    },
    {
      platform: "geeksforgeeks",
      label: "GeeksforGeeks",
      handle: "aryan31d2xk",
      url: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
      showInHeader: false,
    },
  ],
};

export const VERIFIED_PROFILES: VerifiedProfilesRegistry =
  VerifiedProfilesRegistrySchema.parse(rawVerifiedProfiles);
