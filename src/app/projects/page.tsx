import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactBand } from "@/components/layout/contact-band";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { profileService } from "@/features/profile/service";
import { ProjectBrowser, ProjectGrid } from "@/features/projects/components/project-browser";
import { toCardData } from "@/features/projects/components/project-card";
import { projectService } from "@/features/projects/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Projects",
  "Web apps by Md. Sabbir Hossen, each with a case study on how it was built.",
  "/projects",
);

export default async function ProjectsPage() {
  const [{ items }, groups] = await Promise.all([
    projectService.getPublicProjects(),
    profileService.getSkillGroups(),
  ]);

  const skills = groups.flatMap((group) => group.items);
  const projects = items.map((project) => ({
    ...toCardData(project),
    skills: skills.filter((skill) => skill.projectSlugs.includes(project.slug)).map((s) => s.name),
  }));
  const techOptions = [
    ...new Set(skills.filter((skill) => skill.projectSlugs.length > 0).map((skill) => skill.name)),
  ].sort((a, b) => a.localeCompare(b));

  return (
    <>
      <PageHeader
        title="Projects"
        lead="Apps I designed and built on my own. Open one to see what it does, how it is built and what I learned."
      />
      <Container size="wide">
        <Suspense fallback={<ProjectGrid projects={projects} />}>
          <ProjectBrowser projects={projects} techOptions={techOptions} />
        </Suspense>
      </Container>
      <ContactBand />
    </>
  );
}
