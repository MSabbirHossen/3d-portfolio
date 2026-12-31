import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Privacy",
  "What this site stores and what it does not.",
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy"
        lead="This site has no accounts, no contact form, no analytics and no advertising."
      />
      <Section id="browser" title="Kept in your browser">
        <p className="max-w-2xl text-soft">
          If you pick a light or dark theme, that choice is saved in your browser so the site opens
          the same way next time. It is not sent anywhere. Choosing the system theme removes it.
        </p>
      </Section>
      <Section id="messages" title="When you contact me">
        <p className="max-w-2xl text-soft">
          WhatsApp, email and the social links open those services. What you write there is handled
          by them under their own privacy rules, and I receive it like any other message.
        </p>
      </Section>
      <Section id="hosting" title="Hosting">
        <p className="max-w-2xl text-soft">
          The site is hosted by Vercel. Like any web host, it processes your IP address and basic
          request details to deliver pages and keep the service secure.
        </p>
      </Section>
    </>
  );
}
