import { describe, expect, it } from "vitest";
import { filterProjects, type FilterableProject } from "@/features/projects/filter";

const make = (title: string, extra: Partial<FilterableProject> = {}): FilterableProject => ({
  title,
  summary: "",
  stage: "completed",
  technologies: [],
  skills: [],
  ...extra,
});

const projects = [
  make("Shop", { technologies: ["Stripe"], skills: ["Node.js"] }),
  make("Chat", { summary: "Private messages", stage: "in-progress", skills: ["TypeScript"] }),
];
const none = { search: "", tech: "", stage: "" };
const titles = (query: Partial<typeof none>) =>
  filterProjects(projects, { ...none, ...query }).map(({ title }) => title);

describe("filterProjects", () => {
  it("returns everything when nothing is asked", () => {
    expect(titles({})).toEqual(["Shop", "Chat"]);
  });

  it("needs every word, in any order and any case", () => {
    expect(titles({ search: "  MESSAGES chat " })).toEqual(["Chat"]);
    expect(titles({ search: "chat stripe" })).toEqual([]);
  });

  it("combines technology and status", () => {
    expect(titles({ tech: "TypeScript", stage: "in-progress" })).toEqual(["Chat"]);
    expect(titles({ tech: "TypeScript", stage: "completed" })).toEqual([]);
  });

  it("finds nothing for an unknown technology in the address", () => {
    expect(titles({ tech: "Cobol" })).toEqual([]);
  });
});
