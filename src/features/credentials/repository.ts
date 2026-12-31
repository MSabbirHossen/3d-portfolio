import { content } from "@/content";
import type { Certification, Education } from "./schemas";

export interface ICredentialRepository {
  findCertifications(): Promise<Certification[]>;
  findEducation(): Promise<Education[]>;
}

class ContentCredentialRepository implements ICredentialRepository {
  async findCertifications(): Promise<Certification[]> {
    return content.certifications;
  }

  async findEducation(): Promise<Education[]> {
    return content.education;
  }
}

export const credentialRepository: ICredentialRepository = new ContentCredentialRepository();
