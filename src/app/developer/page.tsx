import type { Metadata } from "next";
import { DeveloperInfo } from "@/components/developer/DeveloperInfo";
import { Container } from "@/components/layout/container";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Developer",
  "Who Md. Sabbir Hossen is, how to reach him and his projects.",
  "/developer",
);

export default function DeveloperPage() {
  return (
    <Container className="pt-14">
      <DeveloperInfo />
    </Container>
  );
}
