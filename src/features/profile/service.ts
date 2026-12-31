import { profileRepository, type IProfileRepository } from "./repository";
import type { Channel, Experience, Focus, Profile, SkillGroup } from "./schemas";

export class ProfileService {
  constructor(private repo: IProfileRepository = profileRepository) {}

  getProfile(): Promise<Profile> {
    return this.repo.findProfile();
  }

  getChannels(): Promise<Channel[]> {
    return this.repo.findChannels();
  }

  getSkillGroups(): Promise<SkillGroup[]> {
    return this.repo.findSkillGroups();
  }

  getFocus(): Promise<Focus[]> {
    return this.repo.findFocus();
  }

  /** Work with people and organizations, apart from solo project builds. */
  async getExperience(): Promise<{ roles: Experience[]; builds: Experience[] }> {
    const items = await this.repo.findExperience();
    return {
      roles: items.filter((item) => !item.projectSlug),
      builds: items.filter((item) => item.projectSlug),
    };
  }
}

export const profileService = new ProfileService();
