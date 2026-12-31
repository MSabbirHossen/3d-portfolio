import type { Metadata } from "next";
import Link from "next/link";
import { ContactBand } from "@/components/layout/contact-band";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";
import { credentialService } from "@/features/credentials/service";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Certificates",
  "Course certificates earned by Md. Sabbir Hossen, with links to check each one.",
  "/certifications",
);

export default async function CertificationsPage() {
  const certifications = await credentialService.getCertifications();

  return (
    <>
      <PageHeader
        title="Certificates"
        lead="Courses I finished. Each one links to the issuer's copy so you can check it."
      >
        <ButtonLink href="/education" variant="outline" className="mt-8">
          See education
        </ButtonLink>
      </PageHeader>
      <Container size="wide">
        <ul>
          {certifications.map((item) => (
            <li
              key={item.slug}
              className="relative grid gap-3 border-t border-outline py-8 transition-colors duration-200 hover:border-accent lg:grid-cols-[6rem_minmax(0,1fr)_18rem] lg:gap-10"
            >
              <p className="font-display text-xl">{item.year}</p>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  <Link
                    href={`/certifications/${item.slug}`}
                    className="after:absolute after:inset-0"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-1 text-soft">{item.issuer}</p>
              </div>
              <p className="text-sm text-soft">{item.skills.join(", ")}</p>
            </li>
          ))}
        </ul>
      </Container>
      <ContactBand />
    </>
  );
}
