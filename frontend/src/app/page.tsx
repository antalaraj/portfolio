import { Suspense } from "react";
import type { Metadata } from "next";
import { publicApi } from "@/services/publicApi";
import { applyCanonicalProjectUrls } from "@/lib/projectData";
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

  const sections = homePageData?.sections || [];
  const getSection = (type: string) => sections.find((s) => s.section_type === type);

  const heroConfig = getSection("hero")?.config_data || {};
  const aboutConfig = getSection("about")?.config_data || {};
  const projectsSection = getSection("projects");
  const experienceSection = getSection("experience");
  const educationSection = getSection("education");
  const certSection = getSection("certifications");
  const testSection = getSection("testimonials");
  const contactSection = getSection("contact");

  const resolvedProjects = (projects.length > 0 ? projects : FALLBACK_PROJECTS).map(
    applyCanonicalProjectUrls
  );
  const resolvedSkills = skills.length > 0 ? skills : FALLBACK_SKILLS;
  const resolvedExperience = experience.length > 0 ? experience : FALLBACK_EXPERIENCE;
  const resolvedEducation = education.length > 0 ? education : FALLBACK_EDUCATION;

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar items={navigationItems} resumeUrl="/resume" avatarUrl={profile.avatar_url} />

      {siteSettings?.maintenance_mode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-medium text-center py-2 px-4 mt-16">
          Portfolio maintenance in progress — some sections may be temporarily updated.
        </div>
      )}

      <main className="flex-1">
        {/* Section 01: Cinematic Hero */}
        <HeroSection profile={profile} config={heroConfig} />

        {/* Section 02: About Me — Scroll Storytelling */}
        {getSection("about")?.is_active !== false && (
          <Suspense fallback={null}>
            <AboutSection profile={profile} section={getSection("about")} config={aboutConfig} />
          </Suspense>
        )}

        {/* Section 03: Cinematic Project Showcase */}
        {projectsSection?.is_active !== false && resolvedProjects.length > 0 && (
          <Suspense fallback={null}>
            <CinematicProjectShowcase
              projects={resolvedProjects}
              title={projectsSection?.title || "Featured Projects"}
              subtitle={
                projectsSection?.subtitle ||
                "Selected AI, Machine Learning, Generative AI, and Computer Vision applications."
              }
            />
          </Suspense>
        )}

        {/* Section 04: Technical Skills */}
        {getSection("skills")?.is_active !== false && resolvedSkills.length > 0 && (
          <Suspense fallback={null}>
            <SkillsGrid
              categories={resolvedSkills}
              title={getSection("skills")?.title || "Technical Skills"}
              subtitle={
                getSection("skills")?.subtitle ||
                "Core technologies across Programming, Artificial Intelligence, Frameworks, and Data Infrastructure."
              }
            />
          </Suspense>
        )}

        {/* Section 05: Professional Experience */}
        {experienceSection?.is_active !== false && resolvedExperience.length > 0 && (
          <Suspense fallback={null}>
            <ExperienceTimeline
              items={resolvedExperience}
              title={experienceSection?.title || "Professional Experience"}
              subtitle={
                experienceSection?.subtitle ||
                "Practical AI engineering experience building intelligent assistants, LLM workflows, and ERP capabilities."
              }
            />
          </Suspense>
        )}

        {/* Section 06: Education */}
        {educationSection?.is_active !== false && resolvedEducation.length > 0 && (
          <Suspense fallback={null}>
            <EducationSection
              items={resolvedEducation}
              title={educationSection?.title || "Education"}
              subtitle={
                educationSection?.subtitle ||
                "Academic foundation in Computer Applications, Artificial Intelligence, and Data Science."
              }
            />
          </Suspense>
        )}

        {/* Optional CMS Certifications */}
        {certifications.length > 0 && (
          <Suspense fallback={null}>
            <CertificationSection
              items={certifications}
              title={certSection?.title || "Licenses & Certifications"}
              subtitle={
                certSection?.subtitle ||
                "Completed certifications across Python, data science, and applied AI foundations."
              }
            />
          </Suspense>
        )}

        {/* Optional CMS Testimonials */}
        {testimonials.length > 0 && (
          <Suspense fallback={null}>
            <TestimonialSection
              items={testimonials}
              title={testSection?.title || "Endorsements & Recommendations"}
              subtitle={testSection?.subtitle || "What mentors, colleagues, and team leads say."}
            />
          </Suspense>
        )}

        {/* Section 07: Contact / Let's Connect */}
        {contactSection?.is_active !== false && (
          <Suspense fallback={null}>
            <ContactSection
              profile={profile}
              title={
                contactSection?.title ||
                "Have an Interesting Idea? Let's Build Something Intelligent."
              }
              subtitle={
                contactSection?.subtitle ||
                "Open to AI Engineering roles, Generative AI collaborations, and intelligent application projects."
              }
              config={contactSection?.config_data}
            />
          </Suspense>
        )}
      </main>

      <Footer setting={footerSetting} navItems={navigationItems} profile={profile} />
    </div>
  );
}
