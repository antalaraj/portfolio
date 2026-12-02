import { FooterSetting, Profile } from "@/types";

export interface FooterLinkItem {
  label: string;
  href: string;
  is_external?: boolean;
}

export interface FooterUiConfig {
  nav_heading: string;
  more_heading: string;
  built_with_text: string;
  admin_link_label: string;
  show_admin_link: boolean;
  nav_links: FooterLinkItem[];
  more_links: FooterLinkItem[];
}

export interface SiteUiContent {
  brand_name: string;
  brand_initials: string;
  nav_resume_label: string;
  nav_resume_visible: boolean;
  nav_primary_cta_label: string;
  nav_primary_cta_link: string;
  nav_primary_cta_visible: boolean;
  mobile_resume_label: string;
  mobile_cta_label: string;
  mobile_cta_link: string;
  maintenance_message: string;

  archive_back_label: string;
  archive_eyebrow: string;
  archive_title: string;
  archive_subtitle: string;
  archive_filter_all_label: string;
  archive_filter_genai_label: string;
  archive_filter_cv_label: string;
  archive_filter_ml_label: string;
  archive_filter_fullstack_label: string;
  archive_empty_title: string;
  archive_empty_subtitle: string;

  case_back_label: string;
  case_live_label: string;
  case_github_label: string;
  case_architecture_label: string;
  case_architecture_hint: string;
  case_problem_heading: string;
  case_solution_heading: string;
  case_features_heading: string;
  case_stack_heading: string;
  case_notes_heading: string;
  case_gallery_heading: string;
  case_prev_label: string;
  case_next_label: string;

  resume_back_label: string;
  resume_fullscreen_label: string;
  resume_download_label: string;
  resume_empty_title: string;
  resume_empty_body: string;
  resume_empty_projects_label: string;
  resume_empty_contact_label: string;
}

export const DEFAULT_SITE_UI: SiteUiContent = {
  brand_name: "",
  brand_initials: "",
  nav_resume_label: "Resume",
  nav_resume_visible: true,
  nav_primary_cta_label: "Connect",
  nav_primary_cta_link: "/#contact",
  nav_primary_cta_visible: true,
  mobile_resume_label: "View & Download Resume",
  mobile_cta_label: "Get in Touch",
  mobile_cta_link: "/#contact",
  maintenance_message: "Portfolio maintenance in progress — some sections may be temporarily updated.",

  archive_back_label: "Back to Portfolio",
  archive_eyebrow: "Engineering Archive",
  archive_title: "All AI & Software Systems",
  archive_subtitle:
    "Complete catalog spanning Agentic AI workflows, RAG document intelligence, Computer Vision pipelines, Machine Learning analysis, and full-stack software built by Raj Antala.",
  archive_filter_all_label: "All Projects",
  archive_filter_genai_label: "Generative & Agentic AI",
  archive_filter_cv_label: "Computer Vision",
  archive_filter_ml_label: "ML & Data Analytics",
  archive_filter_fullstack_label: "Full-Stack Software",
  archive_empty_title: "No projects matched this category",
  archive_empty_subtitle: "Switch filters to inspect all engineering projects.",

  case_back_label: "Back to All Projects",
  case_live_label: "View Live Application",
  case_github_label: "View Source on GitHub",
  case_architecture_label: "Interactive Architecture Flow",
  case_architecture_hint: "Select a stage to inspect pipeline responsibilities",
  case_problem_heading: "01 · Problem Statement",
  case_solution_heading: "02 · Solution & System Contribution",
  case_features_heading: "03 · Key Capabilities",
  case_stack_heading: "Technical Stack",
  case_notes_heading: "Implementation Notes",
  case_gallery_heading: "Screenshots & Media",
  case_prev_label: "Previous Case Study",
  case_next_label: "Next Case Study",

  resume_back_label: "Back to Home",
  resume_fullscreen_label: "Open Fullscreen",
  resume_download_label: "Download PDF Resume",
  resume_empty_title: "Resume Document Being Updated",
  resume_empty_body:
    "The official PDF resume will be uploaded by the administrator shortly. In the meantime, you can review technical skills and project case studies directly on the portfolio.",
  resume_empty_projects_label: "View Projects Portfolio",
  resume_empty_contact_label: "Get in Touch Directly",
};

export const DEFAULT_FOOTER_UI: FooterUiConfig = {
  nav_heading: "Navigation",
  more_heading: "More",
  built_with_text: "Built with Next.js, Django & Neon PostgreSQL",
  admin_link_label: "Admin",
  show_admin_link: true,
  nav_links: [
    { label: "About", href: "/#about" },
    { label: "Skills", href: "/#skills" },
    { label: "Projects", href: "/#projects" },
    { label: "Experience", href: "/#experience" },
    { label: "Education", href: "/#education" },
  ],
  more_links: [
    { label: "Contact", href: "/#contact" },
    { label: "Resume", href: "/resume" },
    { label: "All Projects", href: "/projects" },
  ],
};

export const DEFAULT_HERO_CONFIG = {
  badge_text: "",
  show_availability_badge: true,
  display_name: "",
  role_tagline: "AI Engineer · GenAI · Agentic AI · ML",
  headline_line_1: "Building Intelligent Systems.",
  headline_line_2: "Engineering What's Next.",
  headline_accent_words: "Intelligent, Next",
  hero_bio:
    "I build intelligent applications, agentic workflows, RAG-powered systems, and data-driven solutions across full-stack AI.",
  cta_primary_label: "Explore Projects",
  cta_primary_link: "/#projects",
  cta_primary_visible: true,
  cta_download_label: "Download Resume",
  cta_download_visible: true,
  cta_preview_label: "Preview CV",
  cta_preview_link: "/resume",
  cta_preview_visible: true,
  show_social_links: true,
  scroll_cue_text: "Scroll to explore the work",
  show_scroll_cue: true,
};

export const DEFAULT_SECTION_COPY = {
  about: {
    eyebrow: "About Me",
    headline:
      "From software engineering foundations to applied LLM workflows, retrieval pipelines, and vision systems.",
    highlight_words: "applied, LLM, retrieval, vision, intelligent, AI, engineering.",
  },
  projects: {
    eyebrow_text: "Featured Engineering",
    title: "Featured Projects",
    subtitle: "Selected AI, Machine Learning, Generative AI, and Computer Vision applications.",
    view_all_label: "View All Projects",
    view_all_link: "/projects",
    problem_label: "Problem Solved",
    contribution_label: "Architecture & Contribution",
    live_demo_label: "View Live Demo",
    github_label: "GitHub Repo",
    case_study_label: "Read Case Study",
    mobile_live_label: "Live Demo",
    mobile_github_label: "GitHub",
    mobile_case_study_label: "Case Study",
    max_display: 6,
  },
  skills: {
    eyebrow_text: "Engineering Capabilities",
    title: "Technical Skills",
    subtitle:
      "Core technologies across Programming, Artificial Intelligence, Frameworks, and Data Infrastructure.",
    all_domains_label: "All Domains",
    domains_label: "Domains",
    tools_label: "Technologies & Tools",
  },
  experience: {
    eyebrow_text: "Career Timeline",
    title: "Professional Experience",
    subtitle:
      "Practical AI engineering experience building intelligent assistants, LLM workflows, and ERP capabilities.",
    present_label: "Present",
    highlight_terms: "Luma Assistant, Google Gemini API, AI-powered ERP, Luma ERP / FarmERP, AWS SES, Smart Glasses",
  },
  education: {
    eyebrow_text: "Academic Background",
    title: "Education",
    subtitle: "Academic foundation in Computer Applications, Artificial Intelligence, and Data Science.",
    credential_label: "Academic Credential",
    specialization_label: "Specialization",
    present_label: "Present",
  },
  certifications: {
    eyebrow_text: "Credentials",
    title: "Licenses & Certifications",
    subtitle: "Completed certifications across Python, data science, and applied AI foundations.",
    credential_cta_label: "View Credential",
  },
  testimonials: {
    eyebrow_text: "Testimonials",
    title: "Endorsements & Recommendations",
    subtitle: "What mentors, colleagues, and team leads say.",
  },
  contact: {
    eyebrow_text: "Let's Connect",
    title: "Have an Interesting Idea? Let's Build Something Intelligent.",
    subtitle: "Open to AI Engineering roles, Generative AI collaborations, and intelligent application projects.",
    highlight_words: "Intelligent",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    resume_label: "Resume",
    resume_value: "Download PDF Resume",
    show_resume_channel: true,
    location_label: "Location",
    show_location: true,
    show_availability: true,
    name_label: "Your Name",
    name_placeholder: "Jane Doe",
    email_input_label: "Email Address",
    email_placeholder: "jane@example.com",
    subject_label: "Subject",
    subject_placeholder: "AI Engineering Role / Collaboration",
    message_label: "Message",
    message_placeholder: "Share details about your team, project, or opportunity...",
    submit_label: "Send Message",
    submitting_label: "Sending...",
    success_title: "Message sent successfully!",
    success_body: "Thank you for reaching out. I will respond shortly.",
  },
};

export function resolveSiteUiContent(raw?: Partial<SiteUiContent> | Record<string, unknown> | null): SiteUiContent {
  return {
    ...DEFAULT_SITE_UI,
    ...(raw && typeof raw === "object" ? (raw as Partial<SiteUiContent>) : {}),
  };
}

export function resolveFooterUiConfig(setting?: FooterSetting | null): FooterUiConfig {
  const raw = setting?.ui_config && typeof setting.ui_config === "object" ? setting.ui_config : {};
  const navLinks =
    Array.isArray((raw as Partial<FooterUiConfig>).nav_links) &&
    (raw as Partial<FooterUiConfig>).nav_links!.length > 0
      ? (raw as Partial<FooterUiConfig>).nav_links!
      : DEFAULT_FOOTER_UI.nav_links;
  const moreLinks =
    Array.isArray((raw as Partial<FooterUiConfig>).more_links) &&
    (raw as Partial<FooterUiConfig>).more_links!.length > 0
      ? (raw as Partial<FooterUiConfig>).more_links!
      : DEFAULT_FOOTER_UI.more_links;

  return {
    ...DEFAULT_FOOTER_UI,
    ...(raw as Partial<FooterUiConfig>),
    nav_links: navLinks,
    more_links: moreLinks,
  };
}

export function computeInitials(name?: string, explicitInitials?: string): string {
  if (explicitInitials && explicitInitials.trim()) {
    return explicitInitials.trim().slice(0, 3).toUpperCase();
  }
  const clean = (name || "Raj Antala").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "RA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function strVal(val: unknown, fallback = ""): string {
  return typeof val === "string" && val.trim().length > 0 ? val : fallback;
}

export function boolVal(val: unknown, fallback = true): boolean {
  return typeof val === "boolean" ? val : fallback;
}

export function resolveHeroPresentation(profile: Profile, config: Record<string, unknown> = {}) {
  const displayName =
    strVal(config.display_name) ||
    (profile.full_name === "Antala Raj" ? "Raj Antala" : profile.full_name) ||
    "Raj Antala";

  const badgeText =
    strVal(config.badge_text) ||
    profile.availability_status ||
    "Open to AI Engineering & Data Science Opportunities";

  const roleTagline = strVal(config.role_tagline, DEFAULT_HERO_CONFIG.role_tagline);
  const line1 = strVal(config.headline_line_1, DEFAULT_HERO_CONFIG.headline_line_1);
  const line2 = strVal(config.headline_line_2, DEFAULT_HERO_CONFIG.headline_line_2);
  const accentRaw = strVal(config.headline_accent_words, DEFAULT_HERO_CONFIG.headline_accent_words);
  const accentSet = new Set(
    accentRaw
      .split(",")
      .map((w) => w.trim().toLowerCase())
      .filter(Boolean)
  );

  return {
    displayName,
    initials: computeInitials(displayName),
    badgeText,
    showAvailabilityBadge: boolVal(config.show_availability_badge, true),
    roleTagline,
    line1,
    line2,
    accentSet,
    shortIntro: strVal(config.hero_bio, DEFAULT_HERO_CONFIG.hero_bio),
    ctaPrimaryLabel: strVal(config.cta_primary_label, DEFAULT_HERO_CONFIG.cta_primary_label),
    ctaPrimaryLink: strVal(config.cta_primary_link, DEFAULT_HERO_CONFIG.cta_primary_link),
    ctaPrimaryVisible: boolVal(config.cta_primary_visible, true),
    ctaDownloadLabel: strVal(config.cta_download_label, DEFAULT_HERO_CONFIG.cta_download_label),
    ctaDownloadVisible: boolVal(config.cta_download_visible, true),
    ctaPreviewLabel: strVal(config.cta_preview_label, DEFAULT_HERO_CONFIG.cta_preview_label),
    ctaPreviewLink: strVal(config.cta_preview_link, DEFAULT_HERO_CONFIG.cta_preview_link),
    ctaPreviewVisible: boolVal(config.cta_preview_visible, true),
    showSocialLinks: boolVal(config.show_social_links, true),
    scrollCueText: strVal(config.scroll_cue_text, DEFAULT_HERO_CONFIG.scroll_cue_text),
    showScrollCue: boolVal(config.show_scroll_cue, true),
  };
}
