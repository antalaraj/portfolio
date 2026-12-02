import { Suspense } from "react";
import type { Metadata } from "next";
import { PageSection } from "@/types";
import { publicApi } from "@/services/publicApi";
import { applyCanonicalProjectUrls } from "@/lib/projectData";
import { DEFAULT_SECTION_COPY, resolveSiteUiContent } from "@/lib/siteContent";
import { Navbar } from "@/components/public/Navbar";
import { HeroSection } from "@/components/public/HeroSection";
import { AboutSection } from "@/components/public/AboutSection";
import { SkillsGrid } from "@/components/public/SkillsGrid";
import { CinematicProjectShowcase } from "@/components/public/ProjectCard";
import { ExperienceTimeline } from "@/components/public/ExperienceTimeline";
import { EducationSection } from "@/components/public/EducationCard";
import { CertificationSection } from "@/components/public/CertificationCard";
import { TestimonialSection } from "@/components/public/TestimonialSection";
import { ContactSection } from "@/components/public/ContactForm";
import { CustomSection } from "@/components/public/CustomSection";
import { Footer } from "@/components/public/Footer";
import {
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_SKILLS,
  FALLBACK_EXPERIENCE,
  FALLBACK_EDUCATION,
  FALLBACK_NAV,
  FALLBACK_FOOTER,
} from "@/data/fallbackPortfolio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  try {
    const homeSeo = await publicApi.getSEO("home");
    if (homeSeo?.page_identifier === "home" && homeSeo.title) {
      return {
        title: homeSeo.title,
        description: homeSeo.meta_description,
        keywords: homeSeo.keywords
          ? homeSeo.keywords.split(",").map((k) => k.trim()).filter(Boolean)
          : undefined,
        alternates: homeSeo.canonical_url ? { canonical: homeSeo.canonical_url } : undefined,
        openGraph: {
          title: homeSeo.og_title || homeSeo.title,
          description: homeSeo.og_description || homeSeo.meta_description,
          images: homeSeo.og_image_url ? [homeSeo.og_image_url] : undefined,
        },
        robots: homeSeo.robots_directive || undefined,
      };
    }
  } catch {
    // Preserve root metadata cleanly if CMS home SEO is unset
  }
  return {};
}

const FALLBACK_SECTION_SLOTS: PageSection[] = [
  { id: "fallback-hero", section_type: "hero", title: "Hero Section", subtitle: "", display_order: 1, is_active: true, config_data: {} },
  { id: "fallback-about", section_type: "about", title: DEFAULT_SECTION_COPY.about.eyebrow, subtitle: DEFAULT_SECTION_COPY.about.headline, display_order: 2, is_active: true, config_data: {} },
  { id: "fallback-projects", section_type: "projects", title: DEFAULT_SECTION_COPY.projects.title, subtitle: DEFAULT_SECTION_COPY.projects.subtitle, display_order: 3, is_active: true, config_data: {} },
  { id: "fallback-skills", section_type: "skills", title: DEFAULT_SECTION_COPY.skills.title, subtitle: DEFAULT_SECTION_COPY.skills.subtitle, display_order: 4, is_active: true, config_data: {} },
  { id: "fallback-experience", section_type: "experience", title: DEFAULT_SECTION_COPY.experience.title, subtitle: DEFAULT_SECTION_COPY.experience.subtitle, display_order: 5, is_active: true, config_data: {} },
  { id: "fallback-education", section_type: "education", title: DEFAULT_SECTION_COPY.education.title, subtitle: DEFAULT_SECTION_COPY.education.subtitle, display_order: 6, is_active: true, config_data: {} },
  { id: "fallback-certifications", section_type: "certifications", title: DEFAULT_SECTION_COPY.certifications.title, subtitle: DEFAULT_SECTION_COPY.certifications.subtitle, display_order: 7, is_active: true, config_data: {} },
  { id: "fallback-testimonials", section_type: "testimonials", title: DEFAULT_SECTION_COPY.testimonials.title, subtitle: DEFAULT_SECTION_COPY.testimonials.subtitle, display_order: 8, is_active: true, config_data: {} },
  { id: "fallback-contact", section_type: "contact", title: DEFAULT_SECTION_COPY.contact.title, subtitle: DEFAULT_SECTION_COPY.contact.subtitle, display_order: 9, is_active: true, config_data: {} },
];

export default async function HomePage() {
  const [
    profile,
    homePageData,
    siteSettings,
    projects,
    skills,
    experience,
    education,
    certifications,
    testimonials,
    navigationItems,
    footerSetting,
  ] = await Promise.all([
    publicApi.getProfile().catch(() => FALLBACK_PROFILE),
    publicApi.getPage("home").catch(() => null),
    publicApi.getSettings().catch(() => null),
    publicApi.getProjects({ featured: true }).catch(() => FALLBACK_PROJECTS),
    publicApi.getSkills().catch(() => FALLBACK_SKILLS),
    publicApi.getExperience().catch(() => FALLBACK_EXPERIENCE),
    publicApi.getEducation().catch(() => FALLBACK_EDUCATION),
    publicApi.getCertifications().catch(() => []),
    publicApi.getTestimonials().catch(() => []),
    publicApi.getNavigation("header").catch(() => FALLBACK_NAV),
    publicApi.getFooter().catch(() => FALLBACK_FOOTER),
  ]);

  const ui = resolveSiteUiContent(siteSettings?.ui_content);
  const resumeDownloadEnabled = siteSettings?.resume_download_enabled !== false;

  const cmsSections = homePageData?.sections
    ? [...homePageData.sections].sort((a, b) => a.display_order - b.display_order)
    : null;
  const activeSections = cmsSections !== null ? cmsSections : FALLBACK_SECTION_SLOTS;

  const resolvedProjects = (projects.length > 0 ? projects : FALLBACK_PROJECTS).map(
    applyCanonicalProjectUrls
  );
  const resolvedSkills = skills.length > 0 ? skills : FALLBACK_SKILLS;
  const resolvedExperience = experience.length > 0 ? experience : FALLBACK_EXPERIENCE;
  const resolvedEducation = education.length > 0 ? education : FALLBACK_EDUCATION;

  const renderSection = (sec: PageSection) => {
    switch (sec.section_type) {
      case "hero":
        return (
          <HeroSection
            key={sec.id}
            profile={profile}
            config={sec.config_data || {}}
            resumeDownloadEnabled={resumeDownloadEnabled}
          />
        );
      case "about":
        return (
          <Suspense key={sec.id} fallback={null}>
            <AboutSection profile={profile} section={sec} config={sec.config_data || {}} />
          </Suspense>
        );
      case "projects":
        if (resolvedProjects.length === 0) return null;
        return (
          <Suspense key={sec.id} fallback={null}>
            <CinematicProjectShowcase
              projects={resolvedProjects}
              title={sec.title || DEFAULT_SECTION_COPY.projects.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.projects.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "skills":
        if (resolvedSkills.length === 0) return null;
        return (
          <Suspense key={sec.id} fallback={null}>
            <SkillsGrid
              categories={resolvedSkills}
              title={sec.title || DEFAULT_SECTION_COPY.skills.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.skills.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "experience":
        if (resolvedExperience.length === 0) return null;
        return (
          <Suspense key={sec.id} fallback={null}>
            <ExperienceTimeline
              items={resolvedExperience}
              title={sec.title || DEFAULT_SECTION_COPY.experience.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.experience.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "education":
        if (resolvedEducation.length === 0) return null;
        return (
          <Suspense key={sec.id} fallback={null}>
            <EducationSection
              items={resolvedEducation}
              title={sec.title || DEFAULT_SECTION_COPY.education.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.education.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "certifications":
        if (certifications.length === 0) return null;
        return (
          <Suspense key={sec.id} fallback={null}>
            <CertificationSection
              items={certifications}
              title={sec.title || DEFAULT_SECTION_COPY.certifications.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.certifications.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "testimonials":
        if (testimonials.length === 0) return null;
        return (
          <Suspense key={sec.id} fallback={null}>
            <TestimonialSection
              items={testimonials}
              title={sec.title || DEFAULT_SECTION_COPY.testimonials.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.testimonials.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "contact":
        return (
          <Suspense key={sec.id} fallback={null}>
            <ContactSection
              profile={profile}
              title={sec.title || DEFAULT_SECTION_COPY.contact.title}
              subtitle={sec.subtitle || DEFAULT_SECTION_COPY.contact.subtitle}
              config={sec.config_data || {}}
            />
          </Suspense>
        );
      case "custom":
        return (
          <Suspense key={sec.id} fallback={null}>
            <CustomSection section={sec} />
          </Suspense>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar
        items={navigationItems}
        resumeUrl="/resume"
        avatarUrl={profile.avatar_url}
        profileName={profile.full_name}
        uiContent={ui}
      />

      {siteSettings?.maintenance_mode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-medium text-center py-2 px-4 mt-16">
          {ui.maintenance_message}
        </div>
      )}

      <main className="flex-1">{activeSections.map(renderSection)}</main>

      <Footer setting={footerSetting} navItems={navigationItems} profile={profile} />
    </div>
  );
}
