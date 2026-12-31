import { z } from "zod";

export const profileSchema = z.object({
  name: z.string(),
  title: z.string(),
  mission: z.string(),
  journey: z.string(),
  location: z.string(),
  availability: z.string(),
  availableFor: z.array(z.string()),
  email: z.string().email(),
  whatsappUrl: z.string().url(),
  whatsappNumber: z.string(),
  resumeUrl: z.string(),
  languages: z.array(z.object({ name: z.string(), level: z.string() })),
  values: z.array(z.object({ title: z.string(), description: z.string() })),
  vision: z.array(z.string()),
});

export const channelSchema = z.object({
  name: z.string(),
  handle: z.string(),
  href: z.string(),
});

export const skillGroupSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  items: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      learning: z.boolean(),
      projectSlugs: z.array(z.string()),
    }),
  ),
});

export const experienceSchema = z.object({
  slug: z.string(),
  period: z.string(),
  periodNote: z.string().nullable(),
  role: z.string(),
  organization: z.string(),
  organizationNote: z.string().nullable(),
  summary: z.string(),
  outcomes: z.array(z.string()),
  technologies: z.array(z.string()),
  projectSlug: z.string().nullable(),
  metrics: z.array(z.object({ value: z.string(), label: z.string() })),
});

export const focusSchema = z.object({
  title: z.string(),
  description: z.string(),
  topics: z.array(z.string()),
});

export type Profile = z.infer<typeof profileSchema>;
export type Channel = z.infer<typeof channelSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Focus = z.infer<typeof focusSchema>;
