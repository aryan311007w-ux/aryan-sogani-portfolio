import type { MetadataRoute } from "next";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { getPublicProjects } from "@/lib/content/selectors";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();

  const verifiedProjectRoutes: MetadataRoute.Sitemap = getPublicProjects(
    PORTFOLIO_DATASET.projects
  ).map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/projects`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...verifiedProjectRoutes,
    {
      url: `${baseUrl}/journey`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/resume`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
