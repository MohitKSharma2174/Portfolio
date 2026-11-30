import type { Metadata } from "next";
import { ProjectsClient } from "@/components/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Shipped engineering builds by Mohit Kumar Sharma across full-stack web apps, enterprise workflows, and applied AI.",
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}
