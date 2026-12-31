import type { Metadata } from "next";
import { ContactBand } from "@/components/layout/contact-band";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { credentialService } from "@/features/credentials/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Education",
  "Computer science and Arabic at the Islamic University of Madinah, and earlier study in Bangladesh.",
  "/education",
);

export default async function EducationPage() {
  const education = await credentialService.getEducation();

  return (
    <>
      <PageHeader
        title="Education"
        lead="Computer science and Arabic in Madinah, after science-track study in Bangladesh."
      >
        <ButtonLink href="/certifications" variant="outline" className="mt-8">
          See certificates
        </ButtonLink>
      </PageHeader>
      <Container size="wide">
        <ol>
          {education.map((item) => (
            <li
              key={item.slug}
              className="grid gap-4 border-t border-outline py-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-14"
            >
              <p className="font-display text-xl">{item.when}</p>
              <div className="max-w-2xl">
                <h2 className="text-2xl font-semibold tracking-tight">{item.degree}</h2>
                <p className="mt-1">{item.institution}</p>
                {item.current && (
                  <Badge variant="success" className="mt-3">
                    Studying now
                  </Badge>
                )}
                <p className="mt-4 text-soft">{item.summary}</p>
                <p className="mt-3 text-sm text-soft">{item.topics.join(", ")}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
      <ContactBand />
    </>
  );
}
