import { content } from "@/content";
import { AppError } from "@/lib/api/errors";
import { Project, CreateProjectDto, UpdateProjectDto, ProjectFilter } from "./types";

export interface IProjectRepository {
  findMany(filter?: Partial<ProjectFilter>): Promise<{ items: Project[]; total: number }>;
  findBySlug(slug: string): Promise<Project | null>;
  findById(id: string): Promise<Project | null>;
  create(data: CreateProjectDto): Promise<Project>;
  update(id: string, data: UpdateProjectDto): Promise<Project | null>;
  delete(id: string): Promise<boolean>;
}

const readOnly = () =>
  AppError.badRequest("Projects come from the content files and cannot be changed here.");

/**
 * Reads the generated content files (ADR 0003 §2.2). It cannot write; the
 * MongoDB repository in Phase 5 replaces it behind the same interface.
 */
export class ContentProjectRepository implements IProjectRepository {
  private readonly projects: Project[];

  constructor(projects: Project[] = content.projects.map((item) => ({ ...item, id: item.slug }))) {
    this.projects = [...projects].sort(
      (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
    );
  }

  async findMany(
    filter: Partial<ProjectFilter> = {},
  ): Promise<{ items: Project[]; total: number }> {
    const { status, category, featured, page = 1, limit } = filter;
    const matches = this.projects.filter(
      (project) =>
        (!status || project.status === status) &&
        (!category || project.category.toLowerCase() === category.toLowerCase()) &&
        (featured === undefined || project.featured === featured),
    );
    const size = limit ?? matches.length;

    return { items: matches.slice((page - 1) * size, page * size), total: matches.length };
  }

  async findBySlug(slug: string): Promise<Project | null> {
    return this.projects.find((project) => project.slug === slug) ?? null;
  }

  async findById(id: string): Promise<Project | null> {
    return this.projects.find((project) => project.id === id) ?? null;
  }

  async create(): Promise<Project> {
    throw readOnly();
  }

  async update(): Promise<Project | null> {
    throw readOnly();
  }

  async delete(): Promise<boolean> {
    throw readOnly();
  }
}

export const projectRepository: IProjectRepository = new ContentProjectRepository();
