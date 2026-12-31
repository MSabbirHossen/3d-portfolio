import { z } from "zod";
import { certificationSchema, educationSchema } from "@/features/credentials/schemas";
import {
  channelSchema,
  experienceSchema,
  focusSchema,
  profileSchema,
  skillGroupSchema,
} from "@/features/profile/schemas";
import { createProjectDtoSchema } from "@/features/projects/schemas";

const uniqueSlugs = (items: { slug: string }[]) =>
  new Set(items.map((item) => item.slug)).size === items.length;

export const contentSchema = z
  .object({
    source: z.object({ repository: z.string().url(), commit: z.string().length(40) }),
    profile: profileSchema,
    channels: z.array(channelSchema).min(1),
    projects: z.array(createProjectDtoSchema).min(1).refine(uniqueSlugs, "Duplicate project slug"),
    experience: z.array(experienceSchema),
    education: z.array(educationSchema),
    certifications: z.array(certificationSchema).refine(uniqueSlugs, "Duplicate certificate slug"),
    skills: z.array(skillGroupSchema),
    focus: z.array(focusSchema),
  })
  .superRefine((value, context) => {
    const known = new Set(value.projects.map((project) => project.slug));
    const used = [
      ...value.skills.flatMap((group) => group.items.flatMap((item) => item.projectSlugs)),
      ...value.experience.flatMap((item) => item.projectSlug ?? []),
    ];
    for (const slug of new Set(used)) {
      if (!known.has(slug)) {
        context.addIssue({ code: "custom", message: `Link to unknown project "${slug}"` });
      }
    }
  });
