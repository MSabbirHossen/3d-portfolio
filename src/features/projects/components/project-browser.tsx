"use client";

import React, { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { filterProjects, type ProjectQuery } from "../filter";
import { ProjectCard, type ProjectCardData } from "./project-card";

export type BrowserProject = ProjectCardData & { skills: string[] };

const fieldStyles =
  "h-12 w-full rounded-input border border-outline bg-surface px-3.5 text-base text-text";

export function ProjectBrowser({
  projects,
  techOptions,
}: {
  projects: BrowserProject[];
  techOptions: string[];
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const query: ProjectQuery = {
    search: params.get("q") ?? "",
    tech: params.get("tech") ?? "",
    stage: params.get("stage") ?? "",
  };
  // The box keeps its own text, so fast typing never waits for the address.
  // It follows the address only when the visitor is not typing in it.
  const searchBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const box = searchBox.current;
    if (box && document.activeElement !== box) box.value = query.search;
  }, [query.search]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const text = next.toString();
    // Next.js keeps useSearchParams in step with the native history call.
    window.history.replaceState(null, "", text ? `${pathname}?${text}` : pathname);
  };

  const shown = filterProjects(projects, query);
  const filtered = Boolean(query.search || query.tech || query.stage);

  return (
    <>
      <form
        role="search"
        aria-label="Projects"
        onSubmit={(event) => event.preventDefault()}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]"
      >
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="mb-1.5 block font-medium">Search</span>
          <span className="relative block">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-3.5 size-5 text-soft"
            />
            <input
              type="search"
              ref={searchBox}
              defaultValue={query.search}
              onChange={(event) => update({ q: event.target.value })}
              className={`${fieldStyles} pl-11`}
            />
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block font-medium">Technology</span>
          <select
            value={query.tech}
            onChange={(event) => update({ tech: event.target.value })}
            className={fieldStyles}
          >
            <option value="">Any</option>
            {techOptions.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block font-medium">Status</span>
          <select
            value={query.stage}
            onChange={(event) => update({ stage: event.target.value })}
            className={fieldStyles}
          >
            <option value="">Any</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In progress</option>
          </select>
        </label>
      </form>

      <p role="status" className="mt-6 text-soft">
        {filtered
          ? `Showing ${shown.length} of ${projects.length} projects`
          : `${projects.length} projects`}
      </p>

      {shown.length > 0 ? (
        <ProjectGrid projects={shown} />
      ) : (
        <div className="mt-8 rounded-panel bg-raised p-8 sm:p-12">
          <h2 className="text-2xl font-semibold">No projects match these filters</h2>
          <p className="mt-2 text-soft">Try a shorter search, or start again with every project.</p>
          <Button className="mt-6" onClick={() => update({ q: "", tech: "", stage: "" })}>
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}

export function ProjectGrid({ projects }: { projects: ProjectCardData[] }) {
  return (
    <ul className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <li key={project.slug}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
