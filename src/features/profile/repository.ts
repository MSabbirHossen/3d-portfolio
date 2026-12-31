import { content } from "@/content";
import type { Channel, Experience, Focus, Profile, SkillGroup } from "./schemas";

export interface IProfileRepository {
  findProfile(): Promise<Profile>;
  findChannels(): Promise<Channel[]>;
  findSkillGroups(): Promise<SkillGroup[]>;
  findExperience(): Promise<Experience[]>;
  findFocus(): Promise<Focus[]>;
}

class ContentProfileRepository implements IProfileRepository {
  async findProfile(): Promise<Profile> {
    return content.profile;
  }

  async findChannels(): Promise<Channel[]> {
    return content.channels;
  }

  async findSkillGroups(): Promise<SkillGroup[]> {
    return content.skills;
  }

  async findExperience(): Promise<Experience[]> {
    return content.experience;
  }

  async findFocus(): Promise<Focus[]> {
    return content.focus;
  }
}

export const profileRepository: IProfileRepository = new ContentProfileRepository();
