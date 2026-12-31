import type { Metadata } from "next";
import Link from "next/link";
import { ContactBand } from "@/components/layout/contact-band";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { credentialService } from "@/features/credentials/service";
import { HeroVisual } from "@/features/hero/hero-visual";
import { profileService } from "@/features/profile/service";
import { ProjectCard, toCardData } from "@/features/projects/components/project-card";
import { ProjectImage } from "@/features/projects/components/project-image";
import { projectService } from "@/features/projects/service";
import { siteName, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/", siteName, type: "website" },
};

const HERO_PROJECT = "life-os";
const linkStyles =
  "inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:no-underline";

export default async function HomePage() {
  const [
    profile,
    channels,
    { items: featured },
    { items: all },
    groups,
    { roles },
    education,
    certifications,
    heroProject,
  ] = await Promise.all([
    profileService.getProfile(),
    profileService.getChannels(),
    projectService.getPublicProjects({ featured: true, page: 1, limit: 20 }),
    projectService.getPublicProjects(),
    profileService.getSkillGroups(),
    profileService.getExperience(),
    credentialService.getEducation(),
    credentialService.getCertifications(),
    projectService.getPublicProjectBySlug(HERO_PROJECT),
  ]);
  const [lead, ...others] = featured;
  const { images } = heroProject;
  const capabilities = groups
    .map((group) => ({
      ...group,
      proven: group.items.filter((item) => !item.learning && item.projectSlugs.length > 0),
    }))
    .filter(({ proven }) => proven.length > 0);

  return (
    <>
      <JsonLd
        data={{
          "@type": "Person",
          name: profile.name,
          jobTitle: profile.title,
          description: profile.mission,
          url: siteUrl,
          sameAs: channels.map(({ href }) => href).filter((href) => href.startsWith("https://")),
          affiliation: { "@type": "CollegeOrUniversity", name: "Islamic University of Madinah" },
        }}
      />
      <JsonLd data={{ "@type": "WebSite", name: siteName, url: siteUrl }} />

      <Container
        size="wide"
        className="grid items-center gap-10 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pt-12"
      >
        <div>
          <h1 className="text-display font-semibold">
            I build web apps from the screen to the database
          </h1>
          <p className="mt-6 max-w-xl text-lead text-soft">
            I am Sabbir, a computer science student at the Islamic University of Madinah and a
            junior MERN stack developer.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/projects" size="lg">
              Explore projects
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline" size="lg">
              Contact me
            </ButtonLink>
          </div>
          <p className="mt-6 text-soft">{profile.availability}</p>
        </div>
        {images && (
          <figure>
            <HeroVisual
              screenshots={{
                light: images.light.large,
                dark: (images.dark ?? images.light).large,
              }}
            />
            <figcaption className="text-center text-sm text-soft">
              <Link href={`/projects/${heroProject.slug}`} className="underline underline-offset-4">
                {heroProject.title}
              </Link>{" "}
              taken apart: the screen, the server and the database
            </figcaption>
          </figure>
        )}
      </Container>

      <Container size="wide" className="mt-20 sm:mt-28">
        <section aria-labelledby="work-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="work-title" className="text-section font-semibold">
              Selected work
            </h2>
            <Link href="/projects" className={linkStyles}>
              See all {all.length} projects
            </Link>
          </div>

          <article className="group relative mt-10 grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-center lg:gap-12">
            {lead.images && (
              <ProjectImage
                images={lead.images}
                sizes="(min-width: 1024px) 46rem, 100vw"
                className="rounded-panel transition-colors duration-200 group-hover:border-accent"
              />
            )}
            <div>
              {lead.stage === "in-progress" && (
                <Badge variant="warning" className="mb-3">
                  In progress
                </Badge>
              )}
              <h3 className="text-section font-semibold">
                <Link href={`/projects/${lead.slug}`} className="after:absolute after:inset-0">
                  {lead.title}
                </Link>
              </h3>
              <p className="mt-3 text-lead">{lead.summary}</p>
              {lead.build && <p className="mt-4 text-soft">{lead.build}</p>}
            </div>
          </article>

          <div className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2">
            {others.map((project) => (
              <ProjectCard
                key={project.slug}
                project={toCardData(project)}
                headingLevel="h3"
                sizes="(min-width: 640px) 50vw, 100vw"
              />
            ))}
          </div>
        </section>
      </Container>

      <Section id="skills" title="What I can do" intro="Every tool here is used in a real project.">
        <dl className="space-y-8">
          {capabilities.map(({ slug, name, description, proven }) => (
            <div key={slug}>
              <dt className="text-xl font-semibold">{name}</dt>
              <dd className="mt-1 max-w-2xl text-soft">
                {description}
                <span className="mt-1 block text-text">
                  {proven
                    .slice(0, 5)
                    .map((item) => item.name)
                    .join(", ")}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <Link href="/skills" className={`mt-6 ${linkStyles}`}>
          See each skill and its projects
        </Link>
      </Section>

      <Section id="about" title="About me">
        <p className="max-w-2xl text-lead text-soft">{profile.journey}</p>
        <Link href="/about" className={`mt-4 ${linkStyles}`}>
          More about me
        </Link>
      </Section>

      <Section id="credentials" title="Study and certificates">
        <ul>
          {[
            ...education.slice(0, 2).map(({ slug, when, degree, institution }) => ({
              key: slug,
              when,
              title: degree,
              detail: institution,
              href: "/education",
            })),
            ...certifications.slice(0, 1).map(({ slug, year, title, issuer }) => ({
              key: slug,
              when: year,
              title,
              detail: issuer,
              href: `/certifications/${slug}`,
            })),
          ].map(({ key, when, title, detail, href }) => (
            <li
              key={key}
              className="grid gap-1 border-b border-outline py-5 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6"
            >
              <span className="text-soft">{when}</span>
              <span>
                <Link
                  href={href}
                  className="text-lg font-semibold underline decoration-outline underline-offset-4 hover:decoration-accent"
                >
                  {title}
                </Link>
                <span className="block text-soft">{detail}</span>
              </span>
            </li>
          ))}
        </ul>
        <Link href="/certifications" className={`mt-5 ${linkStyles}`}>
          See all certificates
        </Link>
      </Section>

      {roles.map((role) => (
        <Section key={role.slug} id="community" title="Helping other students">
          <p className="max-w-2xl text-lead text-soft">{role.summary}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {role.metrics.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-soft">{label}</dt>
                <dd className="font-display text-3xl font-semibold tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href="/experience" className={`mt-6 ${linkStyles}`}>
            See all experience
          </Link>
        </Section>
      ))}

      <ContactBand />
    </>
  );
}
