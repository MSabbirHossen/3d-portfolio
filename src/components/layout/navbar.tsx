"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { navLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-outline bg-canvas">
      <Container size="wide" className="flex h-18 items-center justify-between gap-4">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex min-h-11 items-center font-display text-lg font-semibold tracking-tight"
        >
          Md. Sabbir Hossen
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href) ? "page" : undefined}
              className={cn(
                "inline-flex h-11 items-center rounded-input px-3.5 transition-colors duration-150 hover:text-text",
                isCurrent(href)
                  ? "text-text underline decoration-accent decoration-2 underline-offset-8"
                  : "text-soft",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            href="/resume"
            className={buttonStyles("outline", "md", "ml-2 hidden sm:inline-flex")}
          >
            Résumé
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="inline-flex size-11 items-center justify-center rounded-input text-text hover:bg-raised lg:hidden"
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </Container>

      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!open}
        className="border-t border-outline bg-canvas lg:hidden"
      >
        <Container size="wide" className="flex flex-col py-3">
          {[...navLinks, { href: "/resume", label: "Résumé" }].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={isCurrent(href) ? "page" : undefined}
              className={cn(
                "flex min-h-13 items-center font-display text-xl",
                isCurrent(href) ? "text-accent" : "text-text",
              )}
            >
              {label}
            </Link>
          ))}
        </Container>
      </nav>
    </header>
  );
}
