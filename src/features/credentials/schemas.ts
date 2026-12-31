import { z } from "zod";

export const certificationSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(3),
  issuer: z.string().min(2),
  type: z.string(),
  year: z.string().regex(/^\d{4}$/),
  credentialId: z.string().nullable(),
  verificationUrl: z.string().url(),
  skills: z.array(z.string()),
});

export const educationSchema = z.object({
  slug: z.string(),
  when: z.string(),
  current: z.boolean(),
  institution: z.string(),
  degree: z.string(),
  summary: z.string(),
  topics: z.array(z.string()),
});

export type Certification = z.infer<typeof certificationSchema>;
export type Education = z.infer<typeof educationSchema>;
