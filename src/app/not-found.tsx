import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageHeader
      title="This page does not exist"
      lead="The address may be mistyped, or the page may have moved. Everything on the site can be reached from these two pages."
    >
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Go to the home page</ButtonLink>
        <ButtonLink href="/projects" variant="outline">
          See all projects
        </ButtonLink>
      </div>
    </PageHeader>
  );
}
