import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { content } from "@/content";
import { contentSchema } from "@/content/schema";
import { credentialService } from "@/features/credentials/service";
import { profileService } from "@/features/profile/service";
import { ContentProjectRepository } from "@/features/projects/repository";
import { projectService } from "@/features/projects/service";

const raw = () =>
  JSON.parse(readFileSync(join(process.cwd(), "src/content/portfolio.json"), "utf8"));

describe("Synced portfolio content", () => {
  it("has every project from the existing portfolio", () => {
    expect(content.projects.map((project) => project.slug)).toEqual([
      "report-bd",
      "eta-digital-education-platform",
      "life-os",
      "madinah-prep",
      "communication-system",
      "digital-life-lessons",
      "export-import-project",
      "movie-explorer",
      "online-game-library",
      "personal-app-store",
    ]);
  });

  it("points only to files that exist", () => {
    const paths = content.projects.flatMap(({ images }) =>
      images
        ? [
            images.share,
            images.light.small,
            images.light.large,
            images.dark?.small,
            images.dark?.large,
          ]
        : [],
    );
    for (const path of [content.profile.resumeUrl, ...paths]) {
      if (path) expect(existsSync(join(process.cwd(), "public", path)), path).toBe(true);
    }
  });

  it("rejects a skill that links to a project that does not exist", () => {
    const broken = raw();
    broken.skills[0].items[0].projectSlugs = ["no-such-project"];
    expect(contentSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects two projects with the same slug", () => {
    const broken = raw();
    broken.projects.push(broken.projects[0]);
    expect(contentSchema.safeParse(broken).success).toBe(false);
  });
});

describe("Content-backed services", () => {
  it("pages and filters projects in the curated order", async () => {
    const repo = new ContentProjectRepository();
    const { items, total } = await repo.findMany({ page: 2, limit: 4 });
    expect(total).toBe(10);
    expect(items[0].slug).toBe("communication-system");

    const featured = await projectService.getPublicProjects({ featured: true, page: 1, limit: 20 });
    expect(featured.items.map((project) => project.title)).toEqual([
      "BPS Report",
      "ETA",
      "Life OS",
    ]);
  });

  it("refuses to write", async () => {
    await expect(new ContentProjectRepository().create()).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it("lists certificates newest first and returns 404 for an unknown one", async () => {
    const years = (await credentialService.getCertifications()).map((item) => item.year);
    expect(years).toEqual([...years].sort().reverse());
    await expect(credentialService.getCertificationBySlug("missing")).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("keeps community work apart from project builds", async () => {
    const { roles, builds } = await profileService.getExperience();
    expect(roles.map((item) => item.slug)).toEqual(["community-mentorship"]);
    expect(builds).toHaveLength(8);
  });
});
