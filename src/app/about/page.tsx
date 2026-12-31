import type { Metadata } from "next";
import { ContactBand } from "@/components/layout/contact-band";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { ButtonLink } from "@/components/ui/button";
import { credentialService } from "@/features/credentials/service";
import { profileService } from "@/features/profile/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "About",
  "Who Md. Sabbir Hossen is, how the work started and what comes next.",
  "/about",
);

export default async function AboutPage() {
  const [profile, focus, { roles }, education] = await Promise.all([
    profileService.getProfile(),
    profileService.getFocus(),
    profileService.getExperience(),
    credentialService.getEducation(),
  ]);

  return (
    <>
      <PageHeader title="A computer science student who ships" lead={profile.mission}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/projects">See my projects</ButtonLink>
          <ButtonLink href="/resume" variant="outline">
            Read my résumé
          </ButtonLink>
        </div>
      </PageHeader>

      <Section id="journey" title="How I got here">
        <p className="max-w-2xl text-lead text-soft">{profile.journey}</p>
      </Section>

      <Section id="focus" title="What I work on now">
        <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {focus.map(({ title, description, topics }) => (
            <li key={title}>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-soft">{description}</p>
              <p className="mt-2 text-sm text-soft">{topics.join(", ")}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="community" title="Helping other students">
        {roles.map((role) => (
          <div key={role.slug} className="max-w-2xl">
            <p className="text-lead text-soft">{role.summary}</p>
            <ButtonLink href="/experience" variant="outline" className="mt-6">
              Read about this work
            </ButtonLink>
          </div>
        ))}
      </Section>

      <Section id="study" title="Study">
        <ul className="space-y-4">
          {education.slice(0, 2).map(({ slug, degree, institution, when }) => (
            <li key={slug} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <span className="text-soft">{when}</span>
              <span>
                <span className="font-semibold">{degree}</span>
                <span className="block text-soft">{institution}</span>
              </span>
            </li>
          ))}
        </ul>
        <ButtonLink href="/education" variant="outline" className="mt-8">
          See all education
        </ButtonLink>
      </Section>

      <Section id="values" title="What I care about">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {profile.values.map(({ title, description }) => (
            <div key={title}>
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-1 text-soft">{description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="plans" title="Where I want to go">
        <ul className="max-w-2xl space-y-3 text-soft">
          {profile.vision.map((goal) => (
            <li key={goal} className="border-l-2 border-outline pl-5">
              {goal}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="languages" title="Languages I speak">
        <ul className="flex flex-wrap gap-x-10 gap-y-4">
          {profile.languages.map(({ name, level }) => (
            <li key={name}>
              <span className="font-semibold">{name}</span>
              <span className="block text-soft">{level}</span>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBand />
    </>
  );
}
