import { publicApi } from "@/services/publicApi";
import { Navbar } from "@/components/public/Navbar";
import { ProjectCard } from "@/components/public/ProjectCard";
import { Footer } from "@/components/public/Footer";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import {
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_NAV,
  FALLBACK_FOOTER,
} from "@/data/fallbackPortfolio";

export default async function ProjectsPage() {
  const [profile, projects, navItems, footerSetting] = await Promise.all([
    publicApi.getProfile().catch(() => FALLBACK_PROFILE),
    publicApi.getProjects().catch(() => FALLBACK_PROJECTS),
    publicApi.getNavigation("header").catch(() => FALLBACK_NAV),
    publicApi.getFooter().catch(() => FALLBACK_FOOTER),
  ]);

  const resolvedProjects = projects.length > 0 ? projects : FALLBACK_PROJECTS;

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar items={navItems} resumeUrl="/resume" avatarUrl={profile.avatar_url} />

      <main className="flex-1 pt-24 pb-16 sm:pt-32 sm:pb-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            Back to Home
          </Link>
        </div>

        <div className="max-w-3xl mb-8 sm:mb-12">
          <span className="label-eyebrow text-blue-600 mb-2 block">Portfolio Archive</span>
          <h1 className="heading-section text-gray-950">All AI &amp; Engineering Projects</h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            A catalog of Generative AI, Agentic AI, Computer Vision, Machine Learning, and full-stack software projects engineered by Raj Antala.
          </p>
        </div>

        {resolvedProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {resolvedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center border border-gray-200 rounded-2xl bg-slate-50">
            <Sparkles className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <div className="text-sm font-semibold text-gray-900">No projects currently available</div>
            <div className="text-xs text-slate-500 mt-1">Check back soon for new case studies.</div>
          </div>
        )}
      </main>

      <Footer setting={footerSetting} navItems={navItems} profile={profile} />
    </div>
  );
}
