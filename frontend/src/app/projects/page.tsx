import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Project } from "@/types";
import { publicApi } from "@/services/publicApi";
import { mergeProjectsWithFallback } from "@/lib/projectData";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { ProjectsArchiveClient } from "@/components/public/ProjectsArchiveClient";
import {
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_NAV,
  FALLBACK_FOOTER,
} from "@/data/fallbackPortfolio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Projects Archive | Raj Antala — AI & Software Engineering",
  description:
    "Explore AI engineering case studies by Raj Antala spanning Agentic AI workflows, RAG pipelines, Computer Vision systems, Machine Learning analytics, and full-stack software.",
  openGraph: {
    title: "Projects Archive | Raj Antala — AI & Software Engineering",
    description:
      "Complete catalog of Agentic AI, Generative AI, RAG, Computer Vision, and full-stack projects engineered by Raj Antala.",
    type: "website",
  },
};

export default async function ProjectsPage() {
  const [profile, projects, navItems, footerSetting] = await Promise.all([
    publicApi.getProfile().catch(() => FALLBACK_PROFILE),
    publicApi.getProjects().catch(() => [] as Project[]),
    publicApi.getNavigation("header").catch(() => FALLBACK_NAV),
    publicApi.getFooter().catch(() => FALLBACK_FOOTER),
  ]);

  const resolvedProjects = mergeProjectsWithFallback(projects, FALLBACK_PROJECTS);

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar items={navItems} resumeUrl="/resume" avatarUrl={profile.avatar_url} />

      <main className="flex-1 pt-24 pb-20 sm:pt-32 sm:pb-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            Back to Portfolio
          </Link>
        </div>

        <div className="max-w-3xl mb-10 pb-8 border-b border-gray-200">
          <span className="eyebrow-pill">Engineering Archive</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-950 leading-tight">
            All AI &amp; Software Systems
          </h1>
          <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Complete catalog spanning Agentic AI workflows, RAG document intelligence, Computer
            Vision pipelines, Machine Learning analysis, and full-stack software built by Raj Antala.
          </p>
        </div>

        <ProjectsArchiveClient projects={resolvedProjects} />
      </main>

      <Footer setting={footerSetting} navItems={navItems} profile={profile} />
    </div>
  );
}
