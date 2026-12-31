import type { Metadata } from "next";
import Link from "next/link";
import { ContactBand } from "@/components/layout/contact-band";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { profileService } from "@/features/profile/service";
import { projectService } from "@/features/projects/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Skills",
  "The tools Md. Sabbir Hossen uses, each linked to the projects that show it.",
  "/skills",
);

const SHOWN = 3;

export default async function SkillsPage() {
  const [groups, { items: projects }] = await Promise.all([
    profileService.getSkillGroups(),
    projectService.getPublicProjects(),
  ]);

  return (
    <>
      <PageHeader
        title="Skills, with proof"
        lead="Each tool links to projects where I used it, so you can check the work yourself."
      />
      {groups.map((group) => (
        <Section key={group.slug} id={group.slug} title={group.name} intro={group.description}>
          <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {group.items.map((skill) => {
              const evidence = projects.filter(({ slug }) => skill.projectSlugs.includes(slug));
              const more = evidence.length - SHOWN;
              return (
                <li key={skill.name}>
                  <h3 className="text-xl font-semibold">{skill.name}</h3>
                  <p className="mt-1 text-soft">{skill.description}</p>
                  {evidence.length > 0 && (
                    <ul
                      aria-label={`Projects that use ${skill.name}`}
                      className="mt-1 flex flex-wrap gap-x-4"
                    >
                      {evidence.slice(0, SHOWN).map(({ slug, title }) => (
                        <li key={slug}>
                          <Link
                            href={`/projects/${slug}`}
                            className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
                          >
                            {title}
                          </Link>
                        </li>
                      ))}
                      {more > 0 && (
                        <li>
                          <Link
                            href={`/projects?tech=${encodeURIComponent(skill.name)}`}
                            className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
                          >
                            {more} more
                            <span className="sr-only"> projects that use {skill.name}</span>
                          </Link>
                        </li>
                      )}
                    </ul>
                  )}
                  {skill.learning && <p className="mt-2 text-sm text-cyan">Learning now</p>}
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
      <ContactBand />
    </>
  );
}
