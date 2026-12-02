import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { Project } from "@/types";
import { publicApi } from "@/services/publicApi";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { GithubIcon } from "@/components/ui/Icons";
import { ProjectArchitectureStage } from "@/components/public/ProjectArchitectureStage";
import {
  applyCanonicalProjectUrls,
  getProjectCaseSpec,
  parseProjectMarkdown,
  isRealProjectImageUrl,
  mergeProjectsWithFallback,
} from "@/lib/projectData";
import { resolveSiteUiContent } from "@/lib/siteContent";
import {
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_NAV,
  FALLBACK_FOOTER,
} from "@/data/fallbackPortfolio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [apiProject, seoGlobal] = await Promise.all([
    publicApi.getProjectBySlug(slug).catch(() => null),
    publicApi.getSEO("projects").catch(() => null),
  ]);
  const rawProject = apiProject || FALLBACK_PROJECTS.find((p) => p.slug === slug) || null;
  const brandTitle = seoGlobal?.title?.split("|")?.[0]?.trim() || "Raj Antala";

  if (!rawProject) {
    return {
      title: `Project Not Found | ${brandTitle}`,
    };
  }

  const project = applyCanonicalProjectUrls(rawProject);
  const spec = getProjectCaseSpec(project);
  const description = project.short_description || spec.solution;
  const techNames = (project.technologies || []).map((t) => t.name);

  return {
    title: `${project.title} | Case Study — ${brandTitle}`,
    description,
    keywords: [brandTitle, project.title, spec.category, ...techNames],
    openGraph: {
      title: `${project.title} — ${spec.category} | ${brandTitle}`,
      description,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;

  const [apiProject, allProjects, profile, navItems, footerSetting, siteSettings] = await Promise.all([
    publicApi.getProjectBySlug(slug).catch(() => null),
    publicApi.getProjects().catch(() => [] as Project[]),
    publicApi.getProfile().catch(() => FALLBACK_PROFILE),
    publicApi.getNavigation("header").catch(() => FALLBACK_NAV),
    publicApi.getFooter().catch(() => FALLBACK_FOOTER),
    publicApi.getSettings().catch(() => null),
  ]);

  const resolvedList = mergeProjectsWithFallback(allProjects, FALLBACK_PROJECTS);
  const rawProject = apiProject || resolvedList.find((p) => p.slug === slug) || null;
  const project = rawProject ? applyCanonicalProjectUrls(rawProject) : null;

  if (!project) {
    notFound();
  }

  const ui = resolveSiteUiContent(siteSettings?.ui_content);
  const currentIdx = resolvedList.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIdx > 0 ? resolvedList[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < resolvedList.length - 1
      ? resolvedList[currentIdx + 1]
      : null;

  const spec = getProjectCaseSpec(project);
  const parsed = parseProjectMarkdown(project.full_description || "", project.short_description);
  const hasRealImage = isRealProjectImageUrl(project.thumbnail_url);

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar
        items={navItems}
        resumeUrl="/resume"
        avatarUrl={profile.avatar_url}
        profileName={profile.full_name}
        uiContent={ui}
      />

      <main className="flex-1 pt-24 pb-20 sm:pt-32 sm:pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-7">
          <Link
            href="/projects"
            className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            {ui.case_back_label}
          </Link>
        </div>

        {/* Case Study Header */}
        <header className="pb-8 border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="eyebrow-pill !mb-0">{spec.category}</span>
            <span className="text-xs font-mono-tech text-slate-500">{project.slug}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-950 leading-tight">
            {project.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            {project.short_description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.live_demo_url && (
              <a
                href={project.live_demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group btn-primary text-xs px-5 py-2.5"
              >
                {ui.case_live_label}
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}

            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group btn-secondary text-xs px-5 py-2.5"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                {ui.case_github_label}
                <ArrowUpRight className="w-3 h-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </header>

        {/* Real Product Image Preview if uploaded */}
        {hasRealImage && (
          <div className="mt-8 rounded-2xl overflow-hidden double-bezel aspect-video bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.thumbnail_url}
              alt={`${project.title} application interface`}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Interactive Engineering Architecture Diagram */}
        <section className="mt-8" aria-label="System Architecture">
          <ProjectArchitectureStage
            project={project}
            spec={spec}
            variant="case-study"
            architectureLabel={ui.case_architecture_label}
            architectureHint={ui.case_architecture_hint}
          />
        </section>

        {/* Structured Engineering Breakdown */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Narrative Columns */}
          <div className="lg:col-span-8 space-y-8">
            <section className="pb-6 border-b border-gray-200">
              <div className="text-xs font-mono-tech uppercase tracking-widest text-blue-600 font-semibold mb-2">
                {ui.case_problem_heading}
              </div>
              <p className="text-sm sm:text-base text-gray-800 leading-relaxed">{spec.problem}</p>
              {parsed.overview.length > 0 && (
                <div className="mt-3 space-y-2.5 text-sm text-slate-600 leading-relaxed">
                  {parsed.overview.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
            </section>

            <section className="pb-6 border-b border-gray-200">
              <div className="text-xs font-mono-tech uppercase tracking-widest text-blue-600 font-semibold mb-2">
                {ui.case_solution_heading}
              </div>
              <p className="text-sm sm:text-base text-gray-800 leading-relaxed">{spec.solution}</p>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{spec.contribution}</p>
            </section>

            {parsed.features.length > 0 && (
              <section className="pb-6 border-b border-gray-200">
                <div className="text-xs font-mono-tech uppercase tracking-widest text-blue-600 font-semibold mb-3">
                  {ui.case_features_heading}
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {parsed.features.map((feat, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-[#FAFAFB] border border-gray-200/80 p-3.5 text-xs sm:text-sm text-slate-700 leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {parsed.extraNotes.length > 0 && (
              <section className="rounded-xl bg-[#F5F5F7] border border-gray-200 px-4 py-3.5 text-xs text-slate-600 leading-relaxed space-y-1">
                {parsed.extraNotes.map((note, i) => (
                  <p key={i}>{note}</p>
                ))}
              </section>
            )}
          </div>

          {/* Right Technical Specifications Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl bg-[#FAFAFB] double-bezel p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-gray-900 font-bold">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>{ui.case_stack_heading}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies?.map((tech) => (
                  <span
                    key={tech.id}
                    className="px-2.5 py-1 text-xs font-mono-tech rounded-lg bg-white border border-gray-200 text-gray-800"
                  >
                    {tech.name}
                  </span>
                ))}
              </div>

              {parsed.technical.length > 0 && (
                <ul className="pt-3 border-t border-gray-200 space-y-2 text-xs text-slate-600">
                  {parsed.technical.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-blue-600 font-mono-tech">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {spec.outcomes.length > 0 && (
              <div className="rounded-2xl bg-white double-bezel p-5 space-y-3">
                <div className="text-xs font-mono-tech uppercase tracking-widest text-gray-900 font-bold">
                  {ui.case_notes_heading}
                </div>
                <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                  {spec.outcomes.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {/* Uploaded Gallery Screenshots if present */}
        {project.gallery_images && project.gallery_images.length > 0 && (
          <section className="mt-12 pt-8 border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-950 mb-4">{ui.case_gallery_heading}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.gallery_images.map((img) => (
                <div key={img.id} className="rounded-xl overflow-hidden double-bezel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt={img.caption || project.title}
                    className="w-full h-52 object-cover"
                  />
                  {img.caption && (
                    <div className="p-3 text-xs text-slate-600 bg-[#FAFAFB] border-t border-gray-100">
                      {img.caption}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Case Study Cross-Navigation */}
        {(prevProject || nextProject) && (
          <nav
            aria-label="Case study pagination"
            className="mt-14 pt-8 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevProject ? (
              <Link
                href={`/projects/${prevProject.slug}`}
                className="group rounded-2xl bg-[#FAFAFB] double-bezel p-5 hover:bg-white hover:border-blue-200 transition-all"
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-slate-500">
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                  {ui.case_prev_label}
                </div>
                <div className="mt-1.5 text-base font-bold text-gray-950 group-hover:text-blue-600 transition-colors">
                  {prevProject.title}
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextProject && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group rounded-2xl bg-[#FAFAFB] double-bezel p-5 hover:bg-white hover:border-blue-200 transition-all sm:text-right"
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-slate-500">
                  {ui.case_next_label}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-1.5 text-base font-bold text-gray-950 group-hover:text-blue-600 transition-colors">
                  {nextProject.title}
                </div>
              </Link>
            )}
          </nav>
        )}
      </main>

      <Footer setting={footerSetting} navItems={navItems} profile={profile} />
    </div>
  );
}
