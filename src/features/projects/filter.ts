export interface FilterableProject {
  title: string;
  summary: string;
  stage?: "in-progress" | "completed";
  technologies: string[];
  /** Skill names that this project proves. */
  skills: string[];
}

export interface ProjectQuery {
  search: string;
  tech: string;
  stage: string;
}

export function filterProjects<T extends FilterableProject>(
  projects: T[],
  query: ProjectQuery,
): T[] {
  const words = query.search.toLowerCase().split(/\s+/).filter(Boolean);

  return projects.filter((project) => {
    const text = [project.title, project.summary, ...project.technologies, ...project.skills]
      .join(" ")
      .toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!query.tech || project.skills.includes(query.tech)) &&
      (!query.stage || project.stage === query.stage)
    );
  });
}
