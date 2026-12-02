import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Project } from "@/types";
import { publicApi } from "@/services/publicApi";
import { mergeProjectsWithFallback } from "@/lib/projectData";
import { resolveSiteUiContent } from "@/lib/siteContent";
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

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await publicApi.getSEO("projects");
    if (seo?.page_identifier === "projects" && seo.title) {
      return {
        title: seo.title,
        description: seo.meta_description,
        keywords: seo.keywords
          ? seo.keywords.split(",").map((k) => k.trim()).filter(Boolean)
          : undefined,
        alternates: seo.canonical_url ? { canonical: seo.canonical_url } : undefined,
        robots: seo.robots_directive || undefined,
        openGraph: {
          title: seo.og_title || seo.title,
          description: seo.og_description || seo.meta_description,
          images: seo.og_image_url ? [seo.og_image_url] : undefined,
          type: "website",
        },
      };
    }
  } catch {
    // Fallback cleanly
  }
  return {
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
}

export default async function ProjectsPage() {
  const [profile, projects, navItems, footerSetting, siteSettings] = await Promise.all([
    publicApi.getProfile().catch(() => FALLBACK_PROFILE),
    publicApi.getProjects().catch(() => [] as Project[]),
    publicApi.getNavigation("header").catch(() => FALLBACK_NAV),
    publicApi.getFooter().catch(() => FALLBACK_FOOTER),
    publicApi.getSettings().catch(() => null),
  ]);

  const resolvedProjects = mergeProjectsWithFallback(projects, FALLBACK_PROJECTS);
  const ui = resolveSiteUiContent(siteSettings?.ui_content);

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar
        items={navItems}
        resumeUrl="/resume"
        avatarUrl={profile.avatar_url}
        profileName={profile.full_name}
        uiContent={ui}
      />

      <main className="flex-1 pt-24 pb-20 sm:pt-32 sm:pb-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            {ui.archive_back_label}
          </Link>
        </div>

        <div className="max-w-3xl mb-10 pb-8 border-b border-gray-200">
          <span className="eyebrow-pill">{ui.archive_eyebrow}</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-950 leading-tight">
            {ui.archive_title}
          </h1>
          <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {ui.archive_subtitle}
          </p>
        </div>

        <ProjectsArchiveClient projects={resolvedProjects} uiContent={ui} />
      </main>

      <Footer setting={footerSetting} navItems={navItems} profile={profile} />
    </div>
  );
}
