import type { Metadata } from "next";
import { statSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ContactBand } from "@/components/layout/contact-band";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { buttonStyles } from "@/components/ui/button";
import { credentialService } from "@/features/credentials/service";
import { profileService } from "@/features/profile/service";
import { projectService } from "@/features/projects/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Résumé",
  "The résumé of Md. Sabbir Hossen, to read here or download as a PDF.",
  "/resume",
);
export const dynamic = "force-static";

const linkStyles = "underline decoration-outline underline-offset-4 hover:decoration-accent";

export default async function ResumePage() {
  const [profile, { items: featured }, groups, { roles }, education, certifications] =
    await Promise.all([
      profileService.getProfile(),
      projectService.getPublicProjects({ featured: true, page: 1, limit: 20 }),
      profileService.getSkillGroups(),
      profileService.getExperience(),
      credentialService.getEducation(),
      credentialService.getCertifications(),
    ]);
  const kilobytes = Math.round(
    statSync(join(process.cwd(), "public", profile.resumeUrl)).size / 1024,
  );

  return (
    <>
      <PageHeader
        title="Résumé"
        lead={`${profile.title} in ${profile.location}. ${profile.mission}`}
      >
        <a href={profile.resumeUrl} download className={buttonStyles("primary", "lg", "mt-8")}>
          Download the PDF ({kilobytes} KB)
        </a>
      </PageHeader>

      <Section id="projects" title="Main projects">
        <ul className="space-y-6">
          {featured.map(({ slug, title, summary, build }) => (
            <li key={slug}>
              <h3 className="text-xl font-semibold">
                <Link href={`/projects/${slug}`} className={linkStyles}>
                  {title}
                </Link>
              </h3>
              <p className="mt-1 max-w-2xl text-soft">
                {summary} {build}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="skills" title="Skills">
        <dl className="space-y-5">
          {groups.map(({ slug, name, items }) => (
            <div key={slug} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="font-semibold">{name}</dt>
              <dd className="text-soft">{items.map((item) => item.name).join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="community" title="Community work">
        {roles.map((role) => (
          <div key={role.slug} className="max-w-2xl">
            <h3 className="text-xl font-semibold">{role.role}</h3>
            <p className="text-soft">
              {role.organization}, {role.period}
            </p>
            <p className="mt-3 text-soft">{role.summary}</p>
          </div>
        ))}
      </Section>

      <Section id="education" title="Education">
        <ul className="space-y-5">
          {education.map(({ slug, degree, institution, when }) => (
            <li key={slug} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <span className="text-soft">{when}</span>
              <span>
                <span className="font-semibold">{degree}</span>
                <span className="block text-soft">{institution}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="certificates" title="Certificates">
        <ul className="space-y-5">
          {certifications.map(({ slug, title, issuer, year }) => (
            <li key={slug} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <span className="text-soft">{year}</span>
              <span>
                <Link href={`/certifications/${slug}`} className={`font-semibold ${linkStyles}`}>
                  {title}
                </Link>
                <span className="block text-soft">{issuer}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBand />
    </>
  );
}
