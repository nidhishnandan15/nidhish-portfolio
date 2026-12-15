import type { ProjectRecord } from "../types";
import { engDelivered } from "./eng-delivered";
import { engEnergy } from "./eng-energy";
import { engIndustry } from "./eng-industry";
import { engFintech } from "./eng-fintech";
import { engHealthPublic } from "./eng-health-public";
import { engPlatform } from "./eng-platform";
import { aiDelivered } from "./ai-delivered";
import { aiPlatform } from "./ai-platform";
import { aiRegulated } from "./ai-regulated";
import { aiOperations } from "./ai-operations";
import { aiExperience } from "./ai-experience";

export const engineeringProjects: ProjectRecord[] = [
  ...engDelivered,
  ...engEnergy,
  ...engIndustry,
  ...engFintech,
  ...engHealthPublic,
  ...engPlatform,
];

export const aiProjects: ProjectRecord[] = [
  ...aiDelivered,
  ...aiPlatform,
  ...aiRegulated,
  ...aiOperations,
  ...aiExperience,
];

export const allProjects: ProjectRecord[] = [...engineeringProjects, ...aiProjects];

export const projectBySlug = (slug: string): ProjectRecord | undefined =>
  allProjects.find((p) => p.slug === slug);

export const featuredProjects: ProjectRecord[] = allProjects.filter((p) => p.featured);

export const deliveredProjects: ProjectRecord[] = allProjects.filter(
  (p) => p.recordClass === "delivered",
);

export const industries: string[] = Array.from(
  new Set(allProjects.map((p) => p.industry)),
).sort();

export const allTags: string[] = Array.from(
  new Set(allProjects.flatMap((p) => p.tags)),
).sort();

export const completedProjects: ProjectRecord[] = allProjects.filter(
  (p) => p.recordClass === "completed",
);

export const registerCounts = {
  total: allProjects.length,
  engineering: engineeringProjects.length,
  ai: aiProjects.length,
  delivered: deliveredProjects.length,
  completed: completedProjects.length,
  industries: industries.length,
};

/** Adjacent records in the register, for prev/next navigation on detail pages. */
export function neighbours(slug: string) {
  const list = allProjects;
  const i = list.findIndex((p) => p.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  return {
    prev: i > 0 ? list[i - 1] : list[list.length - 1],
    next: i < list.length - 1 ? list[i + 1] : list[0],
  };
}
