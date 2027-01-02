import React from "react";
import Link from "next/link";
import { ExternalLink } from "@/components/ui/button";
import { profileService } from "@/features/profile/service";
import { Container } from "./container";

const pages = [
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/skills", label: "Skills" },
  { href: "/experience", label: "Experience" },
  { href: "/education", label: "Education" },
  { href: "/certifications", label: "Certificates" },
  { href: "/resume", label: "Résumé" },
  { href: "/contact", label: "Contact" },
  { href: "/developer", label: "Developer" },
  { href: "/privacy", label: "Privacy" },
];

const linkStyles =
  "inline-flex min-h-11 items-center text-soft transition-colors duration-150 hover:text-text";

export async function Footer() {
  const [profile, channels] = await Promise.all([
    profileService.getProfile(),
    profileService.getChannels(),
  ]);

  return (
    <footer className="mt-24 border-t border-outline">
      <Container size="wide" className="grid gap-10 py-12 md:grid-cols-[1.2fr_2fr]">
        <div>
          <p className="font-display text-xl font-semibold">{profile.name}</p>
          <p className="mt-2 text-soft">{profile.title}</p>
          <p className="text-soft">{profile.location}</p>
        </div>
        <div className="grid gap-6">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            {pages.map(({ href, label }) => (
              <Link key={href} href={href} className={linkStyles}>
                {label}
              </Link>
            ))}
          </nav>
          <ul aria-label="Profiles" className="flex flex-wrap gap-x-6 border-t border-outline pt-4">
            {channels
              .filter(({ href }) => href.startsWith("https://"))
              .map(({ name, href }) => (
                <li key={name}>
                  <ExternalLink href={href} className={linkStyles}>
                    {name}
                  </ExternalLink>
                </li>
              ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
