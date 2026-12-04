import {
  siCodeforces,
  siGeeksforgeeks,
  siGithub,
  siLeetcode,
  type SimpleIcon,
} from "simple-icons";

export type BrandLogoId =
  | "leetcode"
  | "codeforces"
  | "geeksforgeeks"
  | "github";

export const CODING_PLATFORM_BRAND_META: Record<
  Exclude<BrandLogoId, "github">,
  {
    name: string;
    colorHex: string;
    icon: SimpleIcon;
  }
> = {
  leetcode: {
    name: "LeetCode",
    colorHex: "#FFA116",
    icon: siLeetcode,
  },
  codeforces: {
    name: "Codeforces",
    colorHex: "#1F8ACB",
    icon: siCodeforces,
  },
  geeksforgeeks: {
    name: "GeeksforGeeks",
    colorHex: "#2F8D46",
    icon: siGeeksforgeeks,
  },
};

const ICON_MAP: Record<
  BrandLogoId,
  {
    label: string;
    color: string;
    icon: SimpleIcon;
  }
> = {
  leetcode: {
    label: CODING_PLATFORM_BRAND_META.leetcode.name,
    color: CODING_PLATFORM_BRAND_META.leetcode.colorHex,
    icon: CODING_PLATFORM_BRAND_META.leetcode.icon,
  },
  codeforces: {
    label: CODING_PLATFORM_BRAND_META.codeforces.name,
    color: CODING_PLATFORM_BRAND_META.codeforces.colorHex,
    icon: CODING_PLATFORM_BRAND_META.codeforces.icon,
  },
  geeksforgeeks: {
    label: CODING_PLATFORM_BRAND_META.geeksforgeeks.name,
    color: CODING_PLATFORM_BRAND_META.geeksforgeeks.colorHex,
    icon: CODING_PLATFORM_BRAND_META.geeksforgeeks.icon,
  },
  github: {
    label: "GitHub",
    color: "currentColor",
    icon: siGithub,
  },
};

interface PlatformBrandLogoProps {
  platform: BrandLogoId;
  size?: number;
  className?: string;
  decorative?: boolean;
}

export function PlatformBrandLogo({
  platform,
  size = 20,
  className,
  decorative = false,
}: PlatformBrandLogoProps) {
  const entry = ICON_MAP[platform];

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : `${entry.label} logo`}
      style={{ color: entry.color }}
      className={className}
    >
      {!decorative ? <title>{entry.label}</title> : null}
      <path d={entry.icon.path} />
    </svg>
  );
}
