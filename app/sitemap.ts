import type { MetadataRoute } from "next";
import { allProjects } from "@/data/projects";

const BASE = "https://nidhish-portfolio-lake.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...["", "/work", "/about", "/contact"].map((p) => ({
      url: `${BASE}${p}/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : 0.8,
    })),
    ...allProjects.map((p) => ({
      url: `${BASE}/work/${p.slug}/`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: p.featured ? 0.7 : 0.5,
    })),
  ];
}
