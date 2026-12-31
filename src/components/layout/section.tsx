import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container } from "./container";

/** Heading on the left, content on the right; stacked on small screens. */
export function Section({
  id,
  title,
  intro,
  className,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Container size="wide" className={cn("mt-14 sm:mt-16", className)}>
      <section
        id={id}
        aria-labelledby={`${id}-title`}
        className="grid gap-8 border-t border-outline pt-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-14"
      >
        <div>
          <h2 id={`${id}-title`} className="text-3xl font-semibold tracking-tight">
            {title}
          </h2>
          {intro && <p className="mt-3 text-soft">{intro}</p>}
        </div>
        <div>{children}</div>
      </section>
    </Container>
  );
}
