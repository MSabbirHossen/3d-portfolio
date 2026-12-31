import { AppError } from "@/lib/api/errors";
import { credentialRepository, type ICredentialRepository } from "./repository";
import type { Certification, Education } from "./schemas";

export class CredentialService {
  constructor(private repo: ICredentialRepository = credentialRepository) {}

  /** Newest first. */
  async getCertifications(): Promise<Certification[]> {
    const items = await this.repo.findCertifications();
    return [...items].sort((a, b) => b.year.localeCompare(a.year));
  }

  async getCertificationBySlug(slug: string): Promise<Certification> {
    const items = await this.repo.findCertifications();
    const item = items.find((entry) => entry.slug === slug);
    if (!item) throw AppError.notFound("Certification");
    return item;
  }

  async getEducation(): Promise<Education[]> {
    return this.repo.findEducation();
  }
}

export const credentialService = new CredentialService();
