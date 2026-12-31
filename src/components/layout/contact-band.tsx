import React from "react";
import { ButtonLink } from "@/components/ui/button";
import { profileService } from "@/features/profile/service";
import { whatsappLink } from "@/features/profile/whatsapp";
import { Container } from "./container";

export async function ContactBand({ message }: { message?: string }) {
  const profile = await profileService.getProfile();

  return (
    <Container size="wide" className="mt-24">
      <section
        aria-labelledby="contact-band"
        className="grid items-end gap-8 rounded-panel bg-raised p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr]"
      >
        <div>
          <h2 id="contact-band" className="text-section font-semibold">
            Have a role or a project in mind?
          </h2>
          <p className="mt-3 max-w-xl text-lead text-soft">
            I am open to remote roles, internships and junior full-stack work. A WhatsApp message
            comes straight to me.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <ButtonLink href={whatsappLink(profile.whatsappUrl, message)} size="lg">
            Message on WhatsApp
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline" size="lg">
            Other ways to contact me
          </ButtonLink>
        </div>
      </section>
    </Container>
  );
}
