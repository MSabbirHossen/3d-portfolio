import React, { ReactNode } from "react";
import { Container } from "./container";

export function PageHeader({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Container size="wide" className="pb-10 pt-14 sm:pt-20">
      <h1 className="max-w-4xl text-title font-semibold">{title}</h1>
      {lead && <p className="mt-5 max-w-2xl text-lead text-soft">{lead}</p>}
      {children}
    </Container>
  );
}
