import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReactNode } from "react";
import { ContactBand } from "@/components/layout/contact-band";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { ProjectCard, toCardData } from "@/features/projects/components/project-card";
import { ProjectImage } from "@/features/projects/components/project-image";
import { projectService } from "@/features/projects/service";
import { AppError } from "@/lib/api/errors";
import { pageMetadata, siteName, siteUrl } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { items } = await projectService.getPublicProjects();
  return items.map(({ slug }) => ({ slug }));
}

async function findProject(slug: string) {
  try {
    return await projectService.getPublicProjectBySlug(slug);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject((await params).slug);
  return pageMetadata(
    project.title,
    project.summary,
    `/projects/${project.slug}`,
    project.images?.share,
  );
}

/** "Name: explanation" becomes a term with its explanation. */
function PointList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const match = /^([^:.]{3,60}): ([A-Z0-9].+)$/s.exec(item);
        return (
          <li key={item} className="border-l-2 border-outline pl-5">
            {match ? (
              <>
                <strong className="block font-semibold text-text">{match[1]}</strong>
                {match[2]}
              </>
            ) : (
              item
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default async function ProjectPage({ params }: Props) {
  const project = await findProject((await params).slug);
  const { items: all } = await projectService.getPublicProjects();
  const position = all.findIndex(({ slug }) => slug === project.slug);
  const related = [1, 2].map((step) => all[(position + step) % all.length]);

  const facts = [
    { label: "Role", value: project.role },
    { label: "Built", value: project.period },
    { label: "Type", value: project.category },
  ];

  const allSections: { id: string; title: string; show: boolean; body: ReactNode }[] = [
    {
      id: "overview",
      title: "Overview",
      show: true,
      body: (
        <div className="space-y-5">
          {project.build && <p className="text-lead text-text">{project.build}</p>}
          <p>{project.description}</p>
        </div>
      ),
    },
    {
      id: "features",
      title: "What it does",
      show: project.features.length > 0,
      body: <PointList items={project.features} />,
    },
    {
      id: "architecture",
      title: "How it is built",
      show: project.architecture.length > 0,
      body: <PointList items={project.architecture} />,
    },
    {
      id: "challenges",
      title: "Hard parts",
      show: project.challenges.length > 0,
      body: <PointList items={project.challenges} />,
    },
    {
      id: "lessons",
      title: "What I learned",
      show: project.lessonsLearned.length > 0,
      body: <PointList items={project.lessonsLearned} />,
    },
    {
      id: "next",
      title: "What could come next",
      show: project.futureImprovements.length > 0,
      body: <PointList items={project.futureImprovements} />,
    },
    {
      id: "api",
      title: "API",
      show: project.apiEndpoints.length > 0,
      body: (
        <details className="group">
          <summary className="cursor-pointer py-2 font-medium text-accent">
            {project.apiEndpoints.length} endpoints
          </summary>
          <ul className="mt-4 space-y-3">
            {project.apiEndpoints.map((endpoint) => {
              const [call, ...rest] = endpoint.split(" - ");
              return (
                <li key={endpoint}>
                  <code className="break-all text-sm text-text">{call}</code>
                  {rest.length > 0 && <span className="block">{rest.join(" - ")}</span>}
                </li>
              );
            })}
          </ul>
        </details>
      ),
    },
  ];
  const sections = allSections.filter(({ show }) => show);

  return (
    <>
      <JsonLd
        data={{
          "@type": "SoftwareSourceCode",
          name: project.title,
          description: project.summary,
          codeRepository: project.githubUrl,
          url: `${siteUrl}/projects/${project.slug}`,
          programmingLanguage: project.technologies,
          author: { "@type": "Person", name: siteName, url: siteUrl },
        }}
      />
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Projects", item: `${siteUrl}/projects` },
            { "@type": "ListItem", position: 2, name: project.title },
          ],
        }}
      />

      <article>
        <Container size="wide" className="pt-10">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-soft">
              <li>
                <Link href="/projects" className="inline-flex min-h-11 items-center underline">
                  Projects
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{project.title}</li>
            </ol>
          </nav>

          <header className="grid gap-10 pb-12 pt-6 lg:grid-cols-[1.6fr_1fr] lg:items-end">
            <div>
              {project.stage === "in-progress" && (
                <Badge variant="warning" className="mb-4">
                  In progress
                </Badge>
              )}
              <h1 className="text-title font-semibold">{project.title}</h1>
              <p className="mt-4 max-w-2xl text-lead text-soft">{project.summary}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <ButtonLink href={project.liveUrl}>Open the live app</ButtonLink>
                )}
                <ButtonLink href={project.githubUrl} variant="outline">
                  Read the code on GitHub
                </ButtonLink>
              </div>
            </div>
            <dl className="grid gap-4">
              {facts.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[4.5rem_1fr] gap-4">
                  <dt className="text-soft">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </header>

          {project.images && (
            <ProjectImage
              images={project.images}
              sizes="(min-width: 1248px) 74rem, 100vw"
              className="rounded-panel"
            />
          )}
        </Container>

        <Container size="wide" className="mt-16 grid gap-12 lg:grid-cols-[15rem_minmax(0,44rem)]">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-28">
              <ul>
                {sections.map(({ id, title }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="flex min-h-11 items-center text-soft transition-colors duration-150 hover:text-text"
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="space-y-16">
            {sections.map(({ id, title, body }) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`} className="mb-6 text-section font-semibold">
                  {title}
                </h2>
                <div className="text-soft">{body}</div>
              </section>
            ))}
            <section aria-labelledby="stack-title">
              <h2 id="stack-title" className="mb-6 text-section font-semibold">
                Tools used
              </h2>
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((name) => (
                  <li key={name}>
                    <Badge>{name}</Badge>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </Container>
      </article>

      <Container size="wide" className="mt-24">
        <h2 className="text-section font-semibold">More projects</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          {related.map((item) => (
            <ProjectCard
              key={item.slug}
              project={toCardData(item)}
              headingLevel="h3"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          ))}
        </div>
      </Container>
      <ContactBand message={`Hello Sabbir, I saw ${project.title} in your portfolio.`} />
    </>
  );
}
