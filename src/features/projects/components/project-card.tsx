import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Project } from "../types";
import { ProjectImage } from "./project-image";

export type ProjectCardData = Pick<Project, "slug" | "title" | "summary" | "stage" | "images"> & {
  technologies: string[];
};

export function toCardData(project: Project): ProjectCardData {
  const { slug, title, summary, stage, images, technologies } = project;
  return { slug, title, summary, stage, images, technologies };
}

export function ProjectCard({
  project,
  sizes = "(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw",
  headingLevel: Heading = "h2",
}: {
  project: ProjectCardData;
  sizes?: string;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="group relative flex flex-col">
      {project.images && (
        <ProjectImage
          images={project.images}
          sizes={sizes}
          className="rounded-card transition-colors duration-200 group-hover:border-accent"
        />
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Heading className="text-2xl font-semibold tracking-tight">
          {/* The link covers the whole card. */}
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
            {project.title}
          </Link>
        </Heading>
        {project.stage === "in-progress" && <Badge variant="warning">In progress</Badge>}
      </div>
      <p className="mt-2 text-soft">{project.summary}</p>
      <p className="mt-3 text-sm text-soft">{project.technologies.slice(0, 4).join(", ")}</p>
    </article>
  );
}
