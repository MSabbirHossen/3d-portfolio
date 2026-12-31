import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink, ExternalLink } from "@/components/ui/button";
import { profileService } from "@/features/profile/service";
import { whatsappLink } from "@/features/profile/whatsapp";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Contact",
  "Reach Md. Sabbir Hossen on WhatsApp, by email or on social profiles.",
  "/contact",
);

export default async function ContactPage() {
  const [profile, channels] = await Promise.all([
    profileService.getProfile(),
    profileService.getChannels(),
  ]);

  return (
    <>
      <PageHeader
        title="Send me a message"
        lead="Tell me about the role or project, and how you would like to work together."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={whatsappLink(profile.whatsappUrl)} size="lg">
            Message on WhatsApp
          </ButtonLink>
          <ButtonLink href={`mailto:${profile.email}`} variant="outline" size="lg">
            Send an email
          </ButtonLink>
        </div>
      </PageHeader>

      <Container size="wide" className="grid gap-14 lg:grid-cols-2">
        <section aria-labelledby="channels-title">
          <h2 id="channels-title" className="text-3xl font-semibold tracking-tight">
            All the ways to reach me
          </h2>
          <ul className="mt-6">
            {[
              { name: "WhatsApp", handle: profile.whatsappNumber, href: profile.whatsappUrl },
              ...channels,
            ].map(({ name, handle, href }) => {
              const row = (
                <>
                  <span className="font-semibold">{name}</span>
                  <span className="break-all text-soft">{handle}</span>
                </>
              );
              const styles =
                "grid min-h-14 grid-cols-[7rem_1fr] items-center gap-4 border-t border-outline py-3 transition-colors duration-150 hover:border-accent";
              return (
                <li key={name}>
                  {href.startsWith("mailto:") ? (
                    <a href={href} className={styles}>
                      {row}
                    </a>
                  ) : (
                    <ExternalLink href={href} className={styles}>
                      {row}
                    </ExternalLink>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="open-title">
          <h2 id="open-title" className="text-3xl font-semibold tracking-tight">
            What I am open to
          </h2>
          <ul className="mt-6">
            {profile.availableFor.map((item) => (
              <li key={item} className="flex min-h-14 items-center border-t border-outline py-3">
                {item}
              </li>
            ))}
            <li className="flex min-h-14 items-center border-t border-outline py-3 text-soft">
              Based in {profile.location}
            </li>
          </ul>
        </section>
      </Container>
    </>
  );
}
