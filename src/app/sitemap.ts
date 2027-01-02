import type { MetadataRoute } from "next";
import { credentialService } from "@/features/credentials/service";
import { projectService } from "@/features/projects/service";
import { siteUrl } from "@/lib/site";

const pages = [
  "",
  "/projects",
  "/about",
  "/skills",
  "/experience",
  "/education",
  "/certifications",
  "/resume",
  "/contact",
  "/developer",
  "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ items }, certifications] = await Promise.all([
    projectService.getPublicProjects(),
    credentialService.getCertifications(),
  ]);
  return [
    ...pages,
    ...items.map(({ slug }) => `/projects/${slug}`),
    ...certifications.map(({ slug }) => `/certifications/${slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
