import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactBand } from "@/components/layout/contact-band";
import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { credentialService } from "@/features/credentials/service";
import { AppError } from "@/lib/api/errors";
import { pageMetadata } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const items = await credentialService.getCertifications();
  return items.map(({ slug }) => ({ slug }));
}

async function findCertification(slug: string) {
  try {
    return await credentialService.getCertificationBySlug(slug);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await findCertification((await params).slug);
  return pageMetadata(
    item.title,
    `Certificate from ${item.issuer}, ${item.year}.`,
    `/certifications/${item.slug}`,
  );
}

export default async function CertificationPage({ params }: Props) {
  const item = await findCertification((await params).slug);
  const facts = [
    { label: "Issued by", value: item.issuer },
    { label: "Year", value: item.year },
    { label: "Type", value: item.type },
    { label: "Certificate ID", value: item.credentialId },
    { label: "Covers", value: item.skills.join(", ") },
  ].filter(({ value }) => value);

  return (
    <>
      <JsonLd
        data={{
          "@type": "EducationalOccupationalCredential",
          name: item.title,
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: item.issuer },
          url: item.verificationUrl,
        }}
      />
      <Container size="wide" className="pt-10">
        <Link
          href="/certifications"
          className="inline-flex min-h-11 items-center text-soft underline"
        >
          All certificates
        </Link>
        <h1 className="mt-6 max-w-4xl text-title font-semibold">{item.title}</h1>
        <dl className="mt-10 max-w-3xl">
          {facts.map(({ label, value }) => (
            <div
              key={label}
              className="grid gap-1 border-t border-outline py-4 sm:grid-cols-[10rem_1fr]"
            >
              <dt className="text-soft">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink href={item.verificationUrl} className="mt-8">
          View the certificate
        </ButtonLink>
      </Container>
      <ContactBand />
    </>
  );
}
