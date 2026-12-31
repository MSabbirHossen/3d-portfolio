import type { Metadata } from "next";
import Link from "next/link";
import { ContactBand } from "@/components/layout/contact-band";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { profileService } from "@/features/profile/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Experience",
  "Volunteer mentoring and solo product work by Md. Sabbir Hossen.",
  "/experience",
);

export default async function ExperiencePage() {
  const { roles, builds } = await profileService.getExperience();

  return (
    <>
      <PageHeader
        title="Experience"
        lead="Volunteer mentoring for student applicants, and apps I built and run on my own."
      />

      <Section id="community" title="Community work">
        {roles.map((role) => (
          <article key={role.slug}>
            <h3 className="text-2xl font-semibold tracking-tight">{role.role}</h3>
            <p className="mt-1">{role.organization}</p>
            <p className="text-soft">{role.period}, volunteer</p>
            <p className="mt-5 max-w-2xl text-soft">{role.summary}</p>
            <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {role.metrics.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="text-soft">{label}</dt>
                  <dd className="font-display text-3xl font-semibold tracking-tight">{value}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-8 max-w-2xl space-y-3 text-soft">
              {role.outcomes.map((outcome) => (
                <li key={outcome} className="border-l-2 border-outline pl-5">
                  {outcome}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </Section>

      <Section
        id="builds"
        title="Product builds"
        intro="Self-directed projects, not paid employment."
      >
        <ol className="space-y-12">
          {builds.map((build) => (
            <li key={build.slug}>
              <h3 className="text-2xl font-semibold tracking-tight">
                <Link
                  href={`/projects/${build.projectSlug}`}
                  className="underline decoration-outline underline-offset-4 transition-colors duration-150 hover:decoration-accent"
                >
                  {build.organization}
                </Link>
              </h3>
              <p className="mt-1 text-soft">
                {[build.role, build.period, build.periodNote?.toLowerCase()]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="mt-3 max-w-2xl text-soft">{build.summary}</p>
              <ul className="mt-4 max-w-2xl space-y-2 text-soft">
                {build.outcomes.map((outcome) => (
                  <li key={outcome} className="border-l-2 border-outline pl-5">
                    {outcome}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>
      <ContactBand />
    </>
  );
}
