import { fetchApi, getApiBaseUrl, getCsrfToken } from "./api";
import {
  ApiResponse,
  Profile,
  PageData,
  PageSection,
  Project,
  ProjectGalleryImage,
  TechTag,
  Skill,
  SkillCategory,
  Experience,
  Education,
  Certification,
  Testimonial,
  NavigationItem,
  FooterSetting,
  SiteSetting,
  SEOMetadata,
  ContactMessage,
  AnalyticsOverview,
  User,
} from "@/types";

async function revalidatePublic(tags: string[], paths: string[] = ["/"]) {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tags, paths }),
    });
  } catch {
    // Non-blocking cache invalidation
  }
}

async function mutateAndRevalidate<T>(
  endpoint: string,
  options: RequestInit,
  tags: string[],
  paths: string[] = ["/"]
): Promise<T> {
  const result = await fetchApi<T>(endpoint, options);
  void revalidatePublic(tags, paths);
  return result;
}

export const adminApi = {
  revalidateSite: () =>
    revalidatePublic(
      [
        "profile",
        "settings",
        "navigation",
        "footer",
        "page-home",
        "projects",
        "skills",
        "experience",
        "education",
        "certifications",
        "testimonials",
        "seo",
      ],
      ["/", "/projects", "/resume"]
    ),

  // Auth
  getCsrf: () => fetchApi<{ success: boolean; csrfToken: string }>("/auth/csrf/"),
  login: (credentials: { username: string; password: string }) =>
    fetchApi<ApiResponse<{ user: User }>>("/auth/login/", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  logout: () =>
    fetchApi<ApiResponse<null>>("/auth/logout/", {
      method: "POST",
    }),
  getMe: () => fetchApi<ApiResponse<{ user: User }>>("/auth/me/"),
  changePassword: (data: {
    current_password?: string;
    new_password: string;
    confirm_password: string;
  }) =>
    fetchApi<ApiResponse<null>>("/auth/change-password/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Analytics Overview
  getAnalyticsOverview: () => fetchApi<ApiResponse<AnalyticsOverview>>("/admin/analytics/overview/"),

  // Profile
  getProfile: () => fetchApi<ApiResponse<Profile>>("/admin/profile/"),
  updateProfile: (data: Partial<Profile>) =>
    mutateAndRevalidate<ApiResponse<Profile>>(
      "/admin/profile/",
      { method: "PATCH", body: JSON.stringify(data) },
      ["profile", "footer", "page-home"],
      ["/", "/projects", "/resume"]
    ),

  // Dynamic Pages & Builder
  getPages: () => fetchApi<ApiResponse<PageData[]>>("/admin/pages/"),
  getPage: (id: string) => fetchApi<ApiResponse<PageData>>(`/admin/pages/${id}/`),
  updatePage: (id: string, data: Partial<PageData>) =>
    mutateAndRevalidate<ApiResponse<PageData>>(
      `/admin/pages/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["page-home"],
      ["/"]
    ),
  getSections: (pageSlug?: string) =>
    fetchApi<ApiResponse<PageSection[]>>("/admin/sections/", {
      params: pageSlug ? { page_slug: pageSlug } : undefined,
    }),
  createSection: (data: Partial<PageSection>) =>
    mutateAndRevalidate<ApiResponse<PageSection>>(
      "/admin/sections/",
      { method: "POST", body: JSON.stringify(data) },
      ["page-home"],
      ["/"]
    ),
  updateSection: (id: string, data: Partial<PageSection>) =>
    mutateAndRevalidate<ApiResponse<PageSection>>(
      `/admin/sections/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["page-home"],
      ["/"]
    ),
  deleteSection: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/sections/${id}/`,
      { method: "DELETE" },
      ["page-home"],
      ["/"]
    ),
  reorderSections: (order: { id: string; display_order: number }[]) =>
    mutateAndRevalidate<ApiResponse<null>>(
      "/admin/pages/reorder-sections/",
      { method: "POST", body: JSON.stringify({ order }) },
      ["page-home"],
      ["/"]
    ),

  // Projects & Tech Tags & Gallery CRUD
  getProjects: () => fetchApi<ApiResponse<Project[]> | Project[]>("/admin/projects/"),
  getProject: (id: string) => fetchApi<ApiResponse<Project> | Project>(`/admin/projects/${id}/`),
  createProject: (data: Partial<Project>) =>
    mutateAndRevalidate<ApiResponse<Project> | Project>(
      "/admin/projects/",
      { method: "POST", body: JSON.stringify(data) },
      ["projects"],
      ["/", "/projects"]
    ),
  updateProject: (id: string, data: Partial<Project>) =>
    mutateAndRevalidate<ApiResponse<Project> | Project>(
      `/admin/projects/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["projects"],
      ["/", "/projects"]
    ),
  deleteProject: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/projects/${id}/`,
      { method: "DELETE" },
      ["projects"],
      ["/", "/projects"]
    ),

  getTechTags: () => fetchApi<ApiResponse<TechTag[]> | TechTag[]>("/admin/tech-tags/"),
  createTechTag: (data: Partial<TechTag>) =>
    mutateAndRevalidate<ApiResponse<TechTag> | TechTag>(
      "/admin/tech-tags/",
      { method: "POST", body: JSON.stringify(data) },
      ["projects"],
      ["/", "/projects"]
    ),
  updateTechTag: (id: string, data: Partial<TechTag>) =>
    mutateAndRevalidate<ApiResponse<TechTag> | TechTag>(
      `/admin/tech-tags/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["projects"],
      ["/", "/projects"]
    ),
  deleteTechTag: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/tech-tags/${id}/`,
      { method: "DELETE" },
      ["projects"],
      ["/", "/projects"]
    ),

  createProjectGalleryImage: (data: {
    project: string;
    image_url: string;
    caption?: string;
    display_order?: number;
  }) =>
    mutateAndRevalidate<ProjectGalleryImage>(
      "/admin/project-gallery/",
      { method: "POST", body: JSON.stringify(data) },
      ["projects"],
      ["/", "/projects"]
    ),
  deleteProjectGalleryImage: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/project-gallery/${id}/`,
      { method: "DELETE" },
      ["projects"],
      ["/", "/projects"]
    ),

  // Skills CRUD
  getSkillCategories: () =>
    fetchApi<ApiResponse<SkillCategory[]> | SkillCategory[]>("/admin/skill-categories/"),
  createSkillCategory: (data: Partial<SkillCategory>) =>
    mutateAndRevalidate<ApiResponse<SkillCategory> | SkillCategory>(
      "/admin/skill-categories/",
      { method: "POST", body: JSON.stringify(data) },
      ["skills"],
      ["/"]
    ),
  updateSkillCategory: (id: string, data: Partial<SkillCategory>) =>
    mutateAndRevalidate<ApiResponse<SkillCategory> | SkillCategory>(
      `/admin/skill-categories/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["skills"],
      ["/"]
    ),
  deleteSkillCategory: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/skill-categories/${id}/`,
      { method: "DELETE" },
      ["skills"],
      ["/"]
    ),

  getSkills: () => fetchApi<ApiResponse<Skill[]> | Skill[]>("/admin/skills/"),
  createSkill: (data: Partial<Skill>) =>
    mutateAndRevalidate<ApiResponse<Skill> | Skill>(
      "/admin/skills/",
      { method: "POST", body: JSON.stringify(data) },
      ["skills"],
      ["/"]
    ),
  updateSkill: (id: string, data: Partial<Skill>) =>
    mutateAndRevalidate<ApiResponse<Skill> | Skill>(
      `/admin/skills/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["skills"],
      ["/"]
    ),
  deleteSkill: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/skills/${id}/`,
      { method: "DELETE" },
      ["skills"],
      ["/"]
    ),

  // Experience CRUD
  getExperience: () => fetchApi<ApiResponse<Experience[]> | Experience[]>("/admin/experience/"),
  createExperience: (data: Partial<Experience>) =>
    mutateAndRevalidate<ApiResponse<Experience> | Experience>(
      "/admin/experience/",
      { method: "POST", body: JSON.stringify(data) },
      ["experience"],
      ["/"]
    ),
  updateExperience: (id: string, data: Partial<Experience>) =>
    mutateAndRevalidate<ApiResponse<Experience> | Experience>(
      `/admin/experience/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["experience"],
      ["/"]
    ),
  deleteExperience: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/experience/${id}/`,
      { method: "DELETE" },
      ["experience"],
      ["/"]
    ),

  // Education CRUD
  getEducation: () => fetchApi<ApiResponse<Education[]> | Education[]>("/admin/education/"),
  createEducation: (data: Partial<Education>) =>
    mutateAndRevalidate<ApiResponse<Education> | Education>(
      "/admin/education/",
      { method: "POST", body: JSON.stringify(data) },
      ["education"],
      ["/"]
    ),
  updateEducation: (id: string, data: Partial<Education>) =>
    mutateAndRevalidate<ApiResponse<Education> | Education>(
      `/admin/education/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["education"],
      ["/"]
    ),
  deleteEducation: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/education/${id}/`,
      { method: "DELETE" },
      ["education"],
      ["/"]
    ),

  // Certifications CRUD
  getCertifications: () =>
    fetchApi<ApiResponse<Certification[]> | Certification[]>("/admin/certifications/"),
  createCertification: (data: Partial<Certification>) =>
    mutateAndRevalidate<ApiResponse<Certification> | Certification>(
      "/admin/certifications/",
      { method: "POST", body: JSON.stringify(data) },
      ["certifications"],
      ["/"]
    ),
  updateCertification: (id: string, data: Partial<Certification>) =>
    mutateAndRevalidate<ApiResponse<Certification> | Certification>(
      `/admin/certifications/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["certifications"],
      ["/"]
    ),
  deleteCertification: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/certifications/${id}/`,
      { method: "DELETE" },
      ["certifications"],
      ["/"]
    ),

  // Testimonials CRUD
  getTestimonials: () =>
    fetchApi<ApiResponse<Testimonial[]> | Testimonial[]>("/admin/testimonials/"),
  createTestimonial: (data: Partial<Testimonial>) =>
    mutateAndRevalidate<ApiResponse<Testimonial> | Testimonial>(
      "/admin/testimonials/",
      { method: "POST", body: JSON.stringify(data) },
      ["testimonials"],
      ["/"]
    ),
  updateTestimonial: (id: string, data: Partial<Testimonial>) =>
    mutateAndRevalidate<ApiResponse<Testimonial> | Testimonial>(
      `/admin/testimonials/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["testimonials"],
      ["/"]
    ),
  deleteTestimonial: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/testimonials/${id}/`,
      { method: "DELETE" },
      ["testimonials"],
      ["/"]
    ),

  // Navigation CRUD
  getNavigation: () =>
    fetchApi<ApiResponse<NavigationItem[]> | NavigationItem[]>("/admin/navigation/"),
  createNavigation: (data: Partial<NavigationItem>) =>
    mutateAndRevalidate<ApiResponse<NavigationItem> | NavigationItem>(
      "/admin/navigation/",
      { method: "POST", body: JSON.stringify(data) },
      ["navigation"],
      ["/", "/projects", "/resume"]
    ),
  updateNavigation: (id: string, data: Partial<NavigationItem>) =>
    mutateAndRevalidate<ApiResponse<NavigationItem> | NavigationItem>(
      `/admin/navigation/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["navigation"],
      ["/", "/projects", "/resume"]
    ),
  deleteNavigation: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/navigation/${id}/`,
      { method: "DELETE" },
      ["navigation"],
      ["/", "/projects", "/resume"]
    ),

  // Footer
  getFooter: () => fetchApi<ApiResponse<FooterSetting>>("/admin/footer/"),
  updateFooter: (data: Partial<FooterSetting>) =>
    mutateAndRevalidate<ApiResponse<FooterSetting>>(
      "/admin/footer/",
      { method: "PATCH", body: JSON.stringify(data) },
      ["footer"],
      ["/", "/projects", "/resume"]
    ),

  // Settings
  getSettings: () => fetchApi<ApiResponse<SiteSetting>>("/admin/settings/"),
  updateSettings: (data: Partial<SiteSetting>) =>
    mutateAndRevalidate<ApiResponse<SiteSetting>>(
      "/admin/settings/",
      { method: "PATCH", body: JSON.stringify(data) },
      ["settings"],
      ["/", "/projects", "/resume"]
    ),

  // Contact Inquiries
  getContactMessages: (params?: { is_read?: boolean; is_archived?: boolean; q?: string }) =>
    fetchApi<ApiResponse<ContactMessage[]> | ContactMessage[]>("/admin/contact/", { params }),
  updateContactMessage: (id: string, data: Partial<ContactMessage>) =>
    fetchApi<ApiResponse<ContactMessage>>(`/admin/contact/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteContactMessage: (id: string) =>
    fetchApi<void>(`/admin/contact/${id}/`, {
      method: "DELETE",
    }),

  // SEO
  getSEOMetadata: () => fetchApi<ApiResponse<SEOMetadata[]> | SEOMetadata[]>("/admin/seo/"),
  createSEOMetadata: (data: Partial<SEOMetadata>) =>
    mutateAndRevalidate<ApiResponse<SEOMetadata> | SEOMetadata>(
      "/admin/seo/",
      { method: "POST", body: JSON.stringify(data) },
      ["seo"],
      ["/", "/projects", "/resume"]
    ),
  updateSEOMetadata: (id: string, data: Partial<SEOMetadata>) =>
    mutateAndRevalidate<ApiResponse<SEOMetadata> | SEOMetadata>(
      `/admin/seo/${id}/`,
      { method: "PATCH", body: JSON.stringify(data) },
      ["seo"],
      ["/", "/projects", "/resume"]
    ),
  deleteSEOMetadata: (id: string) =>
    mutateAndRevalidate<void>(
      `/admin/seo/${id}/`,
      { method: "DELETE" },
      ["seo"],
      ["/", "/projects", "/resume"]
    ),

  // Media Upload
  uploadMedia: async (file: File, title?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (title) formData.append("title", title);

    const csrfToken = getCsrfToken();
    const headers: Record<string, string> = {};
    if (csrfToken) headers["X-CSRFToken"] = csrfToken;

    const baseUrl = getApiBaseUrl();

    const res = await fetch(`${baseUrl}/admin/media/upload/`, {
      method: "POST",
      body: formData,
      credentials: "include",
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error?.message || data.detail || `Upload failed with status ${res.status}`);
    }
    return data;
  },
  getMedia: () => fetchApi<ApiResponse<any[]> | any[]>("/admin/media/"),
  deleteMedia: (id: string) =>
    fetchApi<void>(`/admin/media/${id}/`, {
      method: "DELETE",
    }),
};
