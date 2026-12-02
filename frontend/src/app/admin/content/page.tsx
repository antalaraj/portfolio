"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  SlidersHorizontal,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Globe,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import { adminApi } from "@/services/adminApi";
import { FooterSetting, PageSection, Profile, SiteSetting } from "@/types";
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_SECTION_COPY,
  FooterUiConfig,
  resolveFooterUiConfig,
  resolveSiteUiContent,
  SiteUiContent,
} from "@/lib/siteContent";
import { HeroLivePreview } from "@/components/admin/HeroLivePreview";

type TabId =
  | "hero"
  | "navbar"
  | "about"
  | "projects"
  | "skills"
  | "experience_edu"
  | "certs_test"
  | "contact"
  | "pages_ui"
  | "footer"
  | "sections_custom";

const TABS: { id: TabId; label: string }[] = [
  { id: "hero", label: "Hero Section" },
  { id: "navbar", label: "Navbar & Header" },
  { id: "about", label: "About Section" },
  { id: "projects", label: "Projects Section" },
  { id: "skills", label: "Skills Section" },
  { id: "experience_edu", label: "Experience & Education" },
  { id: "certs_test", label: "Certs & Testimonials" },
  { id: "contact", label: "Contact Section" },
  { id: "pages_ui", label: "Archive, Case Study & Resume" },
  { id: "footer", label: "Footer & Admin Link" },
  { id: "sections_custom", label: "Sections Order & Custom" },
];

function isValidLinkOrPath(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  if (/^(javascript|vbscript|data):/i.test(v)) return false;
  if (v.startsWith("/") || v.startsWith("#")) return true;
  try {
    const parsed = new URL(v);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function normalizeList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === "object") {
    const obj = res as { results?: unknown; data?: unknown };
    if (Array.isArray(obj.results)) return obj.results as T[];
    if (Array.isArray(obj.data)) return obj.data as T[];
  }
  return [];
}

function unwrapData<T>(res: unknown): T {
  if (res && typeof res === "object" && "data" in res) {
    return (res as { data: T }).data;
  }
  return res as T;
}

export default function WebsiteContentCmsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [sections, setSections] = useState<PageSection[]>([]);
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [settings, setSettings] = useState<Partial<SiteSetting>>({});
  const [siteUi, setSiteUi] = useState<SiteUiContent>(() => resolveSiteUiContent(null));
  const [footer, setFooter] = useState<Partial<FooterSetting>>({});
  const [footerUi, setFooterUi] = useState<FooterUiConfig>(() => resolveFooterUiConfig(null));

  // Snapshot for Cancel / Discard Changes
  const [snapshot, setSnapshot] = useState<{
    sections: PageSection[];
    profile: Partial<Profile>;
    settings: Partial<SiteSetting>;
    siteUi: SiteUiContent;
    footer: Partial<FooterSetting>;
    footerUi: FooterUiConfig;
  } | null>(null);

  // New custom section modal state
  const [newCustomOpen, setNewCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState({
    title: "",
    subtitle: "",
    eyebrow_text: "Featured Highlight",
    body: "",
    cta_label: "",
    cta_link: "",
    image_url: "",
    tone: "light",
    is_active: true,
  });

  const applyLoadedState = useCallback(
    (secRes: unknown, profRes: unknown, setRes: unknown, footRes: unknown) => {
      const secList = normalizeList<PageSection>(secRes).sort(
        (a, b) => a.display_order - b.display_order
      );
      const profData = unwrapData<Profile>(profRes) || {};
      const setData = unwrapData<SiteSetting>(setRes) || ({} as SiteSetting);
      const footData = unwrapData<FooterSetting>(footRes) || ({} as FooterSetting);
      const resolvedUi = resolveSiteUiContent(setData.ui_content);
      const resolvedFooter = resolveFooterUiConfig(footData);

      setSections(secList);
      setProfile(profData);
      setSettings(setData);
      setSiteUi(resolvedUi);
      setFooter(footData);
      setFooterUi(resolvedFooter);

      setSnapshot({
        sections: JSON.parse(JSON.stringify(secList)),
        profile: JSON.parse(JSON.stringify(profData)),
        settings: JSON.parse(JSON.stringify(setData)),
        siteUi: JSON.parse(JSON.stringify(resolvedUi)),
        footer: JSON.parse(JSON.stringify(footData)),
        footerUi: JSON.parse(JSON.stringify(resolvedFooter)),
      });
    },
    []
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [secRes, profRes, setRes, footRes] = await Promise.all([
        adminApi.getSections("home"),
        adminApi.getProfile(),
        adminApi.getSettings(),
        adminApi.getFooter(),
      ]);
      applyLoadedState(secRes, profRes, setRes, footRes);
    } catch {
      setMessage({ type: "error", text: "Failed to load CMS content from backend." });
    } finally {
      setLoading(false);
    }
  }, [applyLoadedState]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getSections("home"),
      adminApi.getProfile(),
      adminApi.getSettings(),
      adminApi.getFooter(),
    ])
      .then(([secRes, profRes, setRes, footRes]) => {
        if (active) applyLoadedState(secRes, profRes, setRes, footRes);
      })
      .catch(() => {
        if (active) setMessage({ type: "error", text: "Failed to load CMS content from backend." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyLoadedState]);

  const getSection = (type: PageSection["section_type"]): PageSection | undefined =>
    sections.find((s) => s.section_type === type);

  const patchSection = (
    id: string,
    patch: Partial<Pick<PageSection, "title" | "subtitle" | "is_active" | "display_order">> & {
      configPatch?: Record<string, unknown>;
    }
  ) => {
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.id !== id) return sec;
        const { configPatch, ...rest } = patch;
        return {
          ...sec,
          ...rest,
          config_data: configPatch ? { ...(sec.config_data || {}), ...configPatch } : sec.config_data,
        };
      })
    );
  };

  const patchSectionByType = (
    type: PageSection["section_type"],
    patch: Partial<Pick<PageSection, "title" | "subtitle" | "is_active">> & {
      configPatch?: Record<string, unknown>;
    }
  ) => {
    const existing = getSection(type);
    if (existing) {
      patchSection(existing.id, patch);
    }
  };

  const strCfg = (sec: PageSection | undefined, key: string, fallback = ""): string => {
    const v = sec?.config_data?.[key];
    return typeof v === "string" ? v : fallback;
  };

  const boolCfg = (sec: PageSection | undefined, key: string, fallback = true): boolean => {
    const v = sec?.config_data?.[key];
    return typeof v === "boolean" ? v : fallback;
  };

  const handleCancel = () => {
    if (!snapshot) return;
    setSections(JSON.parse(JSON.stringify(snapshot.sections)));
    setProfile(JSON.parse(JSON.stringify(snapshot.profile)));
    setSettings(JSON.parse(JSON.stringify(snapshot.settings)));
    setSiteUi(JSON.parse(JSON.stringify(snapshot.siteUi)));
    setFooter(JSON.parse(JSON.stringify(snapshot.footer)));
    setFooterUi(JSON.parse(JSON.stringify(snapshot.footerUi)));
    setMessage({ type: "success", text: "Unsaved changes reverted to saved database state." });
  };

  const validateCurrentTab = (): string | null => {
    if (activeTab === "hero") {
      const hero = getSection("hero");
      const line1 = strCfg(hero, "headline_line_1", DEFAULT_HERO_CONFIG.headline_line_1).trim();
      const line2 = strCfg(hero, "headline_line_2", DEFAULT_HERO_CONFIG.headline_line_2).trim();
      if (!line1 && !line2) return "At least one Hero headline line is required.";
      for (const linkKey of ["cta_primary_link", "cta_preview_link"]) {
        const linkVal = strCfg(hero, linkKey, "");
        if (linkVal && !isValidLinkOrPath(linkVal)) {
          return `Invalid URL or path for ${linkKey}. Use https://..., http://..., /, or #.`;
        }
      }
    }
    if (activeTab === "navbar") {
      for (const linkVal of [siteUi.nav_primary_cta_link, siteUi.mobile_cta_link]) {
        if (linkVal && !isValidLinkOrPath(linkVal)) {
          return "Navbar button link must start with https://, http://, /, or #.";
        }
      }
    }
    if (activeTab === "projects") {
      const proj = getSection("projects");
      const viewAllLink = strCfg(proj, "view_all_link", "/projects");
      if (viewAllLink && !isValidLinkOrPath(viewAllLink)) {
        return "Projects 'View All' link must start with https://, http://, /, or #.";
      }
    }
    if (activeTab === "footer") {
      if (!footer.description?.trim() || !footer.copyright_text?.trim()) {
        return "Footer description and copyright text are required.";
      }
    }
    return null;
  };

  const handleSave = async (mode: "publish" | "draft") => {
    const errText = validateCurrentTab();
    if (errText) {
      setMessage({ type: "error", text: errText });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const publishActiveOverride = mode === "draft" ? false : true;

      if (activeTab === "hero") {
        const hero = getSection("hero");
        if (hero) {
          const payload = {
            title: hero.title || "Hero Section",
            subtitle: hero.subtitle || "",
            is_active: mode === "draft" ? false : hero.is_active ?? true,
            config_data: {
              ...hero.config_data,
              experience_badge_title:
                hero.config_data?.experience_badge_title ?? profile.experience_badge_title ?? "",
              experience_badge_subtitle:
                hero.config_data?.experience_badge_subtitle ?? profile.experience_badge_subtitle ?? "",
            },
          };
          await adminApi.updateSection(hero.id, payload);
        } else {
          await adminApi.createSection({
            section_type: "hero",
            title: "Hero Section",
            subtitle: "",
            display_order: 1,
            is_active: publishActiveOverride,
            config_data: {},
          });
        }
        // Sync experience badge / availability status to Profile if present
        await adminApi.updateProfile({
          availability_status: profile.availability_status,
          show_experience_badge: Boolean(hero?.config_data?.show_experience_badge ?? profile.show_experience_badge),
          experience_badge_title: strCfg(hero, "experience_badge_title", profile.experience_badge_title || ""),
          experience_badge_subtitle: strCfg(hero, "experience_badge_subtitle", profile.experience_badge_subtitle || ""),
        });
      } else if (activeTab === "navbar" || activeTab === "pages_ui") {
        await adminApi.updateSettings({
          site_title: settings.site_title,
          maintenance_mode: settings.maintenance_mode,
          resume_download_enabled: settings.resume_download_enabled,
          ui_content: siteUi,
        });
      } else if (activeTab === "footer") {
        await adminApi.updateFooter({
          ...footer,
          is_visible: mode === "draft" ? false : footer.is_visible ?? true,
          ui_config: footerUi,
        });
      } else if (activeTab === "sections_custom") {
        const orderPayload = sections.map((s, idx) => ({
          id: s.id,
          display_order: idx + 1,
        }));
        await adminApi.reorderSections(orderPayload);
        for (const sec of sections) {
          if (sec.section_type === "custom") {
            await adminApi.updateSection(sec.id, {
              title: sec.title,
              subtitle: sec.subtitle,
              is_active: sec.is_active,
              config_data: sec.config_data,
            });
          }
        }
      } else {
        const tabSectionMap: Record<string, PageSection["section_type"][]> = {
          about: ["about"],
          projects: ["projects"],
          skills: ["skills"],
          experience_edu: ["experience", "education"],
          certs_test: ["certifications", "testimonials"],
          contact: ["contact"],
        };
        const targetTypes = tabSectionMap[activeTab] || [];
        for (const st of targetTypes) {
          const sec = getSection(st);
          if (sec) {
            await adminApi.updateSection(sec.id, {
              title: sec.title,
              subtitle: sec.subtitle,
              is_active: mode === "draft" ? false : sec.is_active ?? true,
              config_data: sec.config_data || {},
            });
          }
        }
      }

      if (mode === "publish") {
        await adminApi.revalidateSite();
      }
      await loadAll();
      setMessage({
        type: "success",
        text:
          mode === "publish"
            ? "Changes saved, published, and synced to live website!"
            : "Section saved and hidden as draft (not visible publicly).",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save website content changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCustomSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDraft.title.trim()) {
      setMessage({ type: "error", text: "Custom section title is required." });
      return;
    }
    if (customDraft.cta_link && !isValidLinkOrPath(customDraft.cta_link)) {
      setMessage({ type: "error", text: "Invalid CTA link. Use https://..., /, or #." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await adminApi.createSection({
        section_type: "custom",
        title: customDraft.title.trim(),
        subtitle: customDraft.subtitle.trim(),
        display_order: sections.length + 1,
        is_active: customDraft.is_active,
        config_data: {
          eyebrow_text: customDraft.eyebrow_text.trim(),
          body: customDraft.body.trim(),
          cta_label: customDraft.cta_label.trim(),
          cta_link: customDraft.cta_link.trim(),
          image_url: customDraft.image_url.trim(),
          tone: customDraft.tone,
        },
      });
      setCustomDraft({
        title: "",
        subtitle: "",
        eyebrow_text: "Featured Highlight",
        body: "",
        cta_label: "",
        cta_link: "",
        image_url: "",
        tone: "light",
        is_active: true,
      });
      setNewCustomOpen(false);
      await loadAll();
      setMessage({ type: "success", text: "Custom section added and published cleanly!" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create custom section.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSection = async (sec: PageSection) => {
    if (!confirm(`Delete section "${sec.title || sec.section_type}"? This removes it permanently.`)) {
      return;
    }
    setSaving(true);
    try {
      await adminApi.deleteSection(sec.id);
      await loadAll();
      setMessage({ type: "success", text: `Section "${sec.title || sec.section_type}" deleted.` });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete section.",
      });
    } finally {
      setSaving(false);
    }
  };

  const moveSectionOrder = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setSections(copy.map((s, i) => ({ ...s, display_order: i + 1 })));
  };

  const heroSection = getSection("hero");
  const aboutSection = getSection("about");
  const projectsSection = getSection("projects");
  const skillsSection = getSection("skills");
  const expSection = getSection("experience");
  const eduSection = getSection("education");
  const certSection = getSection("certifications");
  const testSection = getSection("testimonials");
  const contactSection = getSection("contact");

  return (
    <div className="space-y-6 max-w-6xl pb-12">
      {/* Sticky Top Action Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-blue-600" />
            Website Content CMS
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Control every public headline, button, label, section visibility, order, and global UI copy directly from the Admin Panel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-gray-300 text-slate-700 bg-white hover:bg-slate-50"
          >
            <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
            View Live Site
          </Link>
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving || loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-gray-300 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Cancel
          </button>
          {activeTab !== "navbar" && activeTab !== "pages_ui" && activeTab !== "sections_custom" && (
            <button
              type="button"
              onClick={() => void handleSave("draft")}
              disabled={saving || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
            >
              <EyeOff className="w-3.5 h-3.5" />
              Save as Draft
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleSave("publish")}
            disabled={saving || loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 shadow-2xs disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Save &amp; Publish Live
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-rose-50 border border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button type="button" onClick={() => setMessage(null)} className="text-[11px] font-bold opacity-60">
            Dismiss
          </button>
        </div>
      )}

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-2 rounded-xl border border-gray-200 shadow-2xs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === t.id
                ? "bg-blue-600 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-gray-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-16 text-center text-xs text-slate-500 flex items-center justify-center gap-2 bg-white rounded-xl border border-gray-200">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Loading website content schema...
        </div>
      ) : (
        <div className="space-y-6">
          {/* ── TAB 1: HERO SECTION ─────────────────────────────────────────── */}
          {activeTab === "hero" && (
            <div className="space-y-6">
              <HeroLivePreview
                profile={profile}
                config={heroSection?.config_data || {}}
                title={heroSection?.title}
              />

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-5 text-xs">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Hero Typography, Formatting &amp; Headlines
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Edit each headline line, highlighted accent words, profile intro, availability pill, and CTA buttons.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={heroSection?.is_active ?? true}
                      onChange={(e) =>
                        patchSectionByType("hero", { is_active: e.target.checked })
                      }
                      className="rounded border-gray-300 text-blue-600"
                    />
                    Hero Section Visible
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">
                      Headline Line 1 *
                    </label>
                    <input
                      type="text"
                      value={strCfg(heroSection, "headline_line_1", DEFAULT_HERO_CONFIG.headline_line_1)}
                      onChange={(e) =>
                        patchSectionByType("hero", {
                          configPatch: { headline_line_1: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">
                      Headline Line 2
                    </label>
                    <input
                      type="text"
                      value={strCfg(heroSection, "headline_line_2", DEFAULT_HERO_CONFIG.headline_line_2)}
                      onChange={(e) =>
                        patchSectionByType("hero", {
                          configPatch: { headline_line_2: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">
                      Gradient Highlight Words (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={strCfg(heroSection, "headline_accent_words", DEFAULT_HERO_CONFIG.headline_accent_words)}
                      onChange={(e) =>
                        patchSectionByType("hero", {
                          configPatch: { headline_accent_words: e.target.value },
                        })
                      }
                      placeholder="Intelligent, Next"
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">
                      Role Tagline (beside name)
                    </label>
                    <input
                      type="text"
                      value={strCfg(heroSection, "role_tagline", DEFAULT_HERO_CONFIG.role_tagline)}
                      onChange={(e) =>
                        patchSectionByType("hero", {
                          configPatch: { role_tagline: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">
                      Hero Display Name Override (blank uses Profile Full Name)
                    </label>
                    <input
                      type="text"
                      value={strCfg(heroSection, "display_name", "")}
                      onChange={(e) =>
                        patchSectionByType("hero", {
                          configPatch: { display_name: e.target.value },
                        })
                      }
                      placeholder={profile.full_name || "Raj Antala"}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-gray-800">
                        Availability Status Pill
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                        <input
                          type="checkbox"
                          checked={boolCfg(heroSection, "show_availability_badge", true)}
                          onChange={(e) =>
                            patchSectionByType("hero", {
                              configPatch: { show_availability_badge: e.target.checked },
                            })
                          }
                          className="rounded border-gray-300 text-blue-600"
                        />
                        Show
                      </label>
                    </div>
                    <input
                      type="text"
                      value={strCfg(heroSection, "badge_text", profile.availability_status || "")}
                      onChange={(e) => {
                        patchSectionByType("hero", {
                          configPatch: { badge_text: e.target.value },
                        });
                        setProfile((p) => ({ ...p, availability_status: e.target.value }));
                      }}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">
                    Profile Introduction Statement
                  </label>
                  <textarea
                    rows={3}
                    value={strCfg(heroSection, "hero_bio", DEFAULT_HERO_CONFIG.hero_bio)}
                    onChange={(e) =>
                      patchSectionByType("hero", { configPatch: { hero_bio: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>

                {/* CTAs & Visibility Controls */}
                <div className="p-4 rounded-xl border border-gray-200 bg-slate-50/70 space-y-4">
                  <div className="font-bold text-gray-900">CTA Buttons, Socials &amp; Portrait Badge</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-gray-700">Primary Button Label</label>
                        <input
                          type="checkbox"
                          checked={boolCfg(heroSection, "cta_primary_visible", true)}
                          onChange={(e) =>
                            patchSectionByType("hero", {
                              configPatch: { cta_primary_visible: e.target.checked },
                            })
                          }
                          title="Toggle Primary CTA visibility"
                        />
                      </div>
                      <input
                        type="text"
                        value={strCfg(heroSection, "cta_primary_label", DEFAULT_HERO_CONFIG.cta_primary_label)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { cta_primary_label: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Primary Button Link</label>
                      <input
                        type="text"
                        value={strCfg(heroSection, "cta_primary_link", DEFAULT_HERO_CONFIG.cta_primary_link)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { cta_primary_link: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-gray-700">Download Resume Button</label>
                        <input
                          type="checkbox"
                          checked={boolCfg(heroSection, "cta_download_visible", true)}
                          onChange={(e) =>
                            patchSectionByType("hero", {
                              configPatch: { cta_download_visible: e.target.checked },
                            })
                          }
                          title="Toggle Download Resume visibility"
                        />
                      </div>
                      <input
                        type="text"
                        value={strCfg(heroSection, "cta_download_label", DEFAULT_HERO_CONFIG.cta_download_label)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { cta_download_label: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-gray-700">Preview CV Label</label>
                        <input
                          type="checkbox"
                          checked={boolCfg(heroSection, "cta_preview_visible", true)}
                          onChange={(e) =>
                            patchSectionByType("hero", {
                              configPatch: { cta_preview_visible: e.target.checked },
                            })
                          }
                          title="Toggle Preview CV visibility"
                        />
                      </div>
                      <input
                        type="text"
                        value={strCfg(heroSection, "cta_preview_label", DEFAULT_HERO_CONFIG.cta_preview_label)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { cta_preview_label: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Preview CV Link</label>
                      <input
                        type="text"
                        value={strCfg(heroSection, "cta_preview_link", DEFAULT_HERO_CONFIG.cta_preview_link)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { cta_preview_link: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-gray-700">Scroll Cue Text</label>
                        <input
                          type="checkbox"
                          checked={boolCfg(heroSection, "show_scroll_cue", true)}
                          onChange={(e) =>
                            patchSectionByType("hero", {
                              configPatch: { show_scroll_cue: e.target.checked },
                            })
                          }
                          title="Toggle Scroll Cue visibility"
                        />
                      </div>
                      <input
                        type="text"
                        value={strCfg(heroSection, "scroll_cue_text", DEFAULT_HERO_CONFIG.scroll_cue_text)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { scroll_cue_text: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-gray-200/70">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Experience Badge Title
                      </label>
                      <input
                        type="text"
                        value={strCfg(heroSection, "experience_badge_title", profile.experience_badge_title || "")}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { experience_badge_title: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Experience Badge Subtitle
                      </label>
                      <input
                        type="text"
                        value={strCfg(heroSection, "experience_badge_subtitle", profile.experience_badge_subtitle || "")}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { experience_badge_subtitle: e.target.value },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                      <input
                        type="checkbox"
                        checked={boolCfg(heroSection, "show_experience_badge", Boolean(profile.show_experience_badge))}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { show_experience_badge: e.target.checked },
                          })
                        }
                      />
                      Show Experience Highlight Badge on Portrait
                    </label>
                    <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                      <input
                        type="checkbox"
                        checked={boolCfg(heroSection, "show_social_links", true)}
                        onChange={(e) =>
                          patchSectionByType("hero", {
                            configPatch: { show_social_links: e.target.checked },
                          })
                        }
                      />
                      Show Social Icons in Hero
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: NAVBAR & HEADER ──────────────────────────────────────── */}
          {activeTab === "navbar" && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-5 text-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Navbar Branding, Action Buttons &amp; Banner</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Edit navbar logo text, Resume &amp; Connect buttons, mobile menu labels, and maintenance banner text.
                  </p>
                </div>
                <Link href="/admin/navigation" className="text-xs font-semibold text-blue-600 hover:underline">
                  Manage Navigation Links &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">
                    Navbar Brand Name Override (blank uses Profile Full Name)
                  </label>
                  <input
                    type="text"
                    value={siteUi.brand_name}
                    onChange={(e) => setSiteUi({ ...siteUi, brand_name: e.target.value })}
                    placeholder={profile.full_name || "Raj Antala"}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">
                    Brand Monogram Initials Override (fallback when no avatar)
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={siteUi.brand_initials}
                    onChange={(e) => setSiteUi({ ...siteUi, brand_initials: e.target.value })}
                    placeholder="RA"
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-gray-800">Navbar Resume Button Label</label>
                    <label className="inline-flex items-center gap-1 text-[11px]">
                      <input
                        type="checkbox"
                        checked={siteUi.nav_resume_visible}
                        onChange={(e) => setSiteUi({ ...siteUi, nav_resume_visible: e.target.checked })}
                      />
                      Visible
                    </label>
                  </div>
                  <input
                    type="text"
                    value={siteUi.nav_resume_label}
                    onChange={(e) => setSiteUi({ ...siteUi, nav_resume_label: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-gray-800">Navbar Primary CTA Label</label>
                    <label className="inline-flex items-center gap-1 text-[11px]">
                      <input
                        type="checkbox"
                        checked={siteUi.nav_primary_cta_visible}
                        onChange={(e) =>
                          setSiteUi({ ...siteUi, nav_primary_cta_visible: e.target.checked })
                        }
                      />
                      Visible
                    </label>
                  </div>
                  <input
                    type="text"
                    value={siteUi.nav_primary_cta_label}
                    onChange={(e) => setSiteUi({ ...siteUi, nav_primary_cta_label: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Navbar Primary CTA Link</label>
                  <input
                    type="text"
                    value={siteUi.nav_primary_cta_link}
                    onChange={(e) => setSiteUi({ ...siteUi, nav_primary_cta_link: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono rounded-md border border-gray-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Mobile Drawer Resume Button Label</label>
                  <input
                    type="text"
                    value={siteUi.mobile_resume_label}
                    onChange={(e) => setSiteUi({ ...siteUi, mobile_resume_label: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Mobile Drawer CTA Label</label>
                  <input
                    type="text"
                    value={siteUi.mobile_cta_label}
                    onChange={(e) => setSiteUi({ ...siteUi, mobile_cta_label: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Mobile Drawer CTA Link</label>
                  <input
                    type="text"
                    value={siteUi.mobile_cta_link}
                    onChange={(e) => setSiteUi({ ...siteUi, mobile_cta_link: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono rounded-md border border-gray-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Maintenance Mode Top Banner Message
                </label>
                <input
                  type="text"
                  value={siteUi.maintenance_message}
                  onChange={(e) => setSiteUi({ ...siteUi, maintenance_message: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                />
              </div>
            </div>
          )}

          {/* ── TAB 3: ABOUT SECTION ────────────────────────────────────────── */}
          {activeTab === "about" && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">About Section Headings &amp; Narrative</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Edit badge, headline, accented words, and bio paragraphs. Stats &amp; capability cards remain synced with /admin/about.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href="/admin/about" className="font-semibold text-blue-600 hover:underline">
                    Stats &amp; Capability Cards Editor &rarr;
                  </Link>
                  <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={aboutSection?.is_active ?? true}
                      onChange={(e) => patchSectionByType("about", { is_active: e.target.checked })}
                    />
                    Visible
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Eyebrow Badge</label>
                  <input
                    type="text"
                    value={strCfg(aboutSection, "badge_text", aboutSection?.title || DEFAULT_SECTION_COPY.about.eyebrow)}
                    onChange={(e) =>
                      patchSectionByType("about", {
                        title: e.target.value,
                        configPatch: { badge_text: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">
                    Highlighted Headline Words (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={strCfg(aboutSection, "highlight_words", DEFAULT_SECTION_COPY.about.highlight_words)}
                    onChange={(e) =>
                      patchSectionByType("about", { configPatch: { highlight_words: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">Main Editorial Headline</label>
                <textarea
                  rows={2}
                  value={strCfg(aboutSection, "headline", aboutSection?.subtitle || DEFAULT_SECTION_COPY.about.headline)}
                  onChange={(e) =>
                    patchSectionByType("about", {
                      subtitle: e.target.value,
                      configPatch: { headline: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">Bio Paragraph 1</label>
                <textarea
                  rows={3}
                  value={strCfg(aboutSection, "bio_paragraph_1", "")}
                  onChange={(e) =>
                    patchSectionByType("about", { configPatch: { bio_paragraph_1: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">Bio Paragraph 2</label>
                <textarea
                  rows={3}
                  value={strCfg(aboutSection, "bio_paragraph_2", "")}
                  onChange={(e) =>
                    patchSectionByType("about", { configPatch: { bio_paragraph_2: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">Bio Paragraph 3 / Engineering Approach</label>
                <textarea
                  rows={2}
                  value={strCfg(aboutSection, "bio_paragraph_3", strCfg(aboutSection, "core_philosophy", ""))}
                  onChange={(e) =>
                    patchSectionByType("about", {
                      configPatch: { bio_paragraph_3: e.target.value, core_philosophy: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                />
              </div>
            </div>
          )}

          {/* ── TAB 4: PROJECTS SHOWCASE SECTION ────────────────────────────── */}
          {activeTab === "projects" && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Homepage Projects Showcase Copy &amp; Labels</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Edit section headings, card labels, and CTA buttons. Manage project items &amp; architecture diagrams in /admin/projects.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href="/admin/projects" className="font-semibold text-blue-600 hover:underline">
                    Manage Projects CRUD &rarr;
                  </Link>
                  <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={projectsSection?.is_active ?? true}
                      onChange={(e) =>
                        patchSectionByType("projects", { is_active: e.target.checked })
                      }
                    />
                    Visible
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "eyebrow_text", DEFAULT_SECTION_COPY.projects.eyebrow_text)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { eyebrow_text: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Section Title</label>
                  <input
                    type="text"
                    value={projectsSection?.title ?? DEFAULT_SECTION_COPY.projects.title}
                    onChange={(e) => patchSectionByType("projects", { title: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-800 mb-1">Section Subtitle</label>
                  <input
                    type="text"
                    value={projectsSection?.subtitle ?? DEFAULT_SECTION_COPY.projects.subtitle}
                    onChange={(e) => patchSectionByType("projects", { subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">View All Button Label (blank = automatic count)</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "view_all_label", "")}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { view_all_label: e.target.value } })
                    }
                    placeholder="View All Projects"
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">View All Link</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "view_all_link", DEFAULT_SECTION_COPY.projects.view_all_link)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { view_all_link: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm font-mono rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Problem Box Label</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "problem_label", DEFAULT_SECTION_COPY.projects.problem_label)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { problem_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Contribution Box Label</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "contribution_label", DEFAULT_SECTION_COPY.projects.contribution_label)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { contribution_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Live Demo CTA Label</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "live_demo_label", DEFAULT_SECTION_COPY.projects.live_demo_label)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { live_demo_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">GitHub CTA Label</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "github_label", DEFAULT_SECTION_COPY.projects.github_label)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { github_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Case Study CTA Label</label>
                  <input
                    type="text"
                    value={strCfg(projectsSection, "case_study_label", DEFAULT_SECTION_COPY.projects.case_study_label)}
                    onChange={(e) =>
                      patchSectionByType("projects", { configPatch: { case_study_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Max Featured Showcase Projects</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={Number(projectsSection?.config_data?.max_display ?? DEFAULT_SECTION_COPY.projects.max_display)}
                    onChange={(e) =>
                      patchSectionByType("projects", {
                        configPatch: { max_display: parseInt(e.target.value, 10) || 6 },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: SKILLS SECTION ───────────────────────────────────────── */}
          {activeTab === "skills" && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Technical Skills Section Copy</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Edit section headings and filter/counter labels. Edit category summaries and skills inside /admin/skills.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href="/admin/skills" className="font-semibold text-blue-600 hover:underline">
                    Manage Categories &amp; Skills &rarr;
                  </Link>
                  <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={skillsSection?.is_active ?? true}
                      onChange={(e) => patchSectionByType("skills", { is_active: e.target.checked })}
                    />
                    Visible
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                  <input
                    type="text"
                    value={strCfg(skillsSection, "eyebrow_text", DEFAULT_SECTION_COPY.skills.eyebrow_text)}
                    onChange={(e) =>
                      patchSectionByType("skills", { configPatch: { eyebrow_text: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Section Title</label>
                  <input
                    type="text"
                    value={skillsSection?.title ?? DEFAULT_SECTION_COPY.skills.title}
                    onChange={(e) => patchSectionByType("skills", { title: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-800 mb-1">Section Subtitle</label>
                  <input
                    type="text"
                    value={skillsSection?.subtitle ?? DEFAULT_SECTION_COPY.skills.subtitle}
                    onChange={(e) => patchSectionByType("skills", { subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">All Domains Filter Label</label>
                  <input
                    type="text"
                    value={strCfg(skillsSection, "all_domains_label", DEFAULT_SECTION_COPY.skills.all_domains_label)}
                    onChange={(e) =>
                      patchSectionByType("skills", { configPatch: { all_domains_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Domains Counter Label</label>
                    <input
                      type="text"
                      value={strCfg(skillsSection, "domains_label", DEFAULT_SECTION_COPY.skills.domains_label)}
                      onChange={(e) =>
                        patchSectionByType("skills", { configPatch: { domains_label: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Tools Counter Label</label>
                    <input
                      type="text"
                      value={strCfg(skillsSection, "tools_label", DEFAULT_SECTION_COPY.skills.tools_label)}
                      onChange={(e) =>
                        patchSectionByType("skills", { configPatch: { tools_label: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 6: EXPERIENCE & EDUCATION ───────────────────────────────── */}
          {activeTab === "experience_edu" && (
            <div className="space-y-6 text-xs">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-900">Experience Timeline Headings</h3>
                  <div className="flex items-center gap-3">
                    <Link href="/admin/experience" className="font-semibold text-blue-600 hover:underline">
                      Manage Experience Entries &rarr;
                    </Link>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                      <input
                        type="checkbox"
                        checked={expSection?.is_active ?? true}
                        onChange={(e) =>
                          patchSectionByType("experience", { is_active: e.target.checked })
                        }
                      />
                      Visible
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                    <input
                      type="text"
                      value={strCfg(expSection, "eyebrow_text", DEFAULT_SECTION_COPY.experience.eyebrow_text)}
                      onChange={(e) =>
                        patchSectionByType("experience", { configPatch: { eyebrow_text: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Section Title</label>
                    <input
                      type="text"
                      value={expSection?.title ?? DEFAULT_SECTION_COPY.experience.title}
                      onChange={(e) => patchSectionByType("experience", { title: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-semibold text-gray-800 mb-1">Section Subtitle</label>
                    <input
                      type="text"
                      value={expSection?.subtitle ?? DEFAULT_SECTION_COPY.experience.subtitle}
                      onChange={(e) => patchSectionByType("experience", { subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">&ldquo;Present&rdquo; Status Label</label>
                    <input
                      type="text"
                      value={strCfg(expSection, "present_label", DEFAULT_SECTION_COPY.experience.present_label)}
                      onChange={(e) =>
                        patchSectionByType("experience", { configPatch: { present_label: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Bolded Contribution Terms (comma-separated)</label>
                    <input
                      type="text"
                      value={strCfg(expSection, "highlight_terms", DEFAULT_SECTION_COPY.experience.highlight_terms)}
                      onChange={(e) =>
                        patchSectionByType("experience", { configPatch: { highlight_terms: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-900">Education Headings</h3>
                  <div className="flex items-center gap-3">
                    <Link href="/admin/education" className="font-semibold text-blue-600 hover:underline">
                      Manage Education Records &rarr;
                    </Link>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                      <input
                        type="checkbox"
                        checked={eduSection?.is_active ?? true}
                        onChange={(e) =>
                          patchSectionByType("education", { is_active: e.target.checked })
                        }
                      />
                      Visible
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                    <input
                      type="text"
                      value={strCfg(eduSection, "eyebrow_text", DEFAULT_SECTION_COPY.education.eyebrow_text)}
                      onChange={(e) =>
                        patchSectionByType("education", { configPatch: { eyebrow_text: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Section Title</label>
                    <input
                      type="text"
                      value={eduSection?.title ?? DEFAULT_SECTION_COPY.education.title}
                      onChange={(e) => patchSectionByType("education", { title: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-semibold text-gray-800 mb-1">Section Subtitle</label>
                    <input
                      type="text"
                      value={eduSection?.subtitle ?? DEFAULT_SECTION_COPY.education.subtitle}
                      onChange={(e) => patchSectionByType("education", { subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Row Badge Label</label>
                    <input
                      type="text"
                      value={strCfg(eduSection, "credential_label", DEFAULT_SECTION_COPY.education.credential_label)}
                      onChange={(e) =>
                        patchSectionByType("education", { configPatch: { credential_label: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Specialization Prefix</label>
                    <input
                      type="text"
                      value={strCfg(eduSection, "specialization_label", DEFAULT_SECTION_COPY.education.specialization_label)}
                      onChange={(e) =>
                        patchSectionByType("education", { configPatch: { specialization_label: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 7: CERTIFICATIONS & TESTIMONIALS ────────────────────────── */}
          {activeTab === "certs_test" && (
            <div className="space-y-6 text-xs">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-900">Certifications Section</h3>
                  <div className="flex items-center gap-3">
                    <Link href="/admin/certifications" className="font-semibold text-blue-600 hover:underline">
                      Manage Certifications &rarr;
                    </Link>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                      <input
                        type="checkbox"
                        checked={certSection?.is_active ?? false}
                        onChange={(e) =>
                          patchSectionByType("certifications", { is_active: e.target.checked })
                        }
                      />
                      Section Visible (when items exist)
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                    <input
                      type="text"
                      value={strCfg(certSection, "eyebrow_text", DEFAULT_SECTION_COPY.certifications.eyebrow_text)}
                      onChange={(e) =>
                        patchSectionByType("certifications", { configPatch: { eyebrow_text: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Section Title</label>
                    <input
                      type="text"
                      value={certSection?.title ?? DEFAULT_SECTION_COPY.certifications.title}
                      onChange={(e) => patchSectionByType("certifications", { title: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Section Subtitle</label>
                    <input
                      type="text"
                      value={certSection?.subtitle ?? DEFAULT_SECTION_COPY.certifications.subtitle}
                      onChange={(e) => patchSectionByType("certifications", { subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">View Link Label</label>
                    <input
                      type="text"
                      value={strCfg(certSection, "credential_cta_label", DEFAULT_SECTION_COPY.certifications.credential_cta_label)}
                      onChange={(e) =>
                        patchSectionByType("certifications", {
                          configPatch: { credential_cta_label: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-900">Testimonials &amp; Recommendations Section</h3>
                  <div className="flex items-center gap-3">
                    <Link href="/admin/testimonials" className="font-semibold text-blue-600 hover:underline">
                      Manage Testimonials &rarr;
                    </Link>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                      <input
                        type="checkbox"
                        checked={testSection?.is_active ?? false}
                        onChange={(e) =>
                          patchSectionByType("testimonials", { is_active: e.target.checked })
                        }
                      />
                      Section Visible (when approved items exist)
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                    <input
                      type="text"
                      value={strCfg(testSection, "eyebrow_text", DEFAULT_SECTION_COPY.testimonials.eyebrow_text)}
                      onChange={(e) =>
                        patchSectionByType("testimonials", { configPatch: { eyebrow_text: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Section Title</label>
                    <input
                      type="text"
                      value={testSection?.title ?? DEFAULT_SECTION_COPY.testimonials.title}
                      onChange={(e) => patchSectionByType("testimonials", { title: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Section Subtitle</label>
                    <input
                      type="text"
                      value={testSection?.subtitle ?? DEFAULT_SECTION_COPY.testimonials.subtitle}
                      onChange={(e) => patchSectionByType("testimonials", { subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 8: CONTACT SECTION ──────────────────────────────────────── */}
          {activeTab === "contact" && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-sm font-bold text-gray-900">Contact Section Copy, Channels &amp; Form Labels</h3>
                <div className="flex items-center gap-3">
                  <Link href="/admin/profile" className="font-semibold text-blue-600 hover:underline">
                    Edit Email / GitHub / LinkedIn &rarr;
                  </Link>
                  <label className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={contactSection?.is_active ?? true}
                      onChange={(e) =>
                        patchSectionByType("contact", { is_active: e.target.checked })
                      }
                    />
                    Visible
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "eyebrow_text", DEFAULT_SECTION_COPY.contact.eyebrow_text)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { eyebrow_text: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Highlight Words</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "highlight_words", DEFAULT_SECTION_COPY.contact.highlight_words)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { highlight_words: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-800 mb-1">Main Heading</label>
                  <input
                    type="text"
                    value={contactSection?.title ?? DEFAULT_SECTION_COPY.contact.title}
                    onChange={(e) => patchSectionByType("contact", { title: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-800 mb-1">Prompt / Subtitle</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "contact_prompt", contactSection?.subtitle || DEFAULT_SECTION_COPY.contact.subtitle)}
                    onChange={(e) =>
                      patchSectionByType("contact", {
                        subtitle: e.target.value,
                        configPatch: { contact_prompt: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Name Field Label</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "name_label", DEFAULT_SECTION_COPY.contact.name_label)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { name_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Email Field Label</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "email_input_label", DEFAULT_SECTION_COPY.contact.email_input_label)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { email_input_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Subject Field Label</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "subject_label", DEFAULT_SECTION_COPY.contact.subject_label)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { subject_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Message Field Label</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "message_label", DEFAULT_SECTION_COPY.contact.message_label)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { message_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Submit Button Label</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "submit_label", DEFAULT_SECTION_COPY.contact.submit_label)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { submit_label: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Success Confirmation Title</label>
                  <input
                    type="text"
                    value={strCfg(contactSection, "success_title", DEFAULT_SECTION_COPY.contact.success_title)}
                    onChange={(e) =>
                      patchSectionByType("contact", { configPatch: { success_title: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={boolCfg(contactSection, "show_availability", true)}
                    onChange={(e) =>
                      patchSectionByType("contact", {
                        configPatch: { show_availability: e.target.checked },
                      })
                    }
                  />
                  Show Availability Pill
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={boolCfg(contactSection, "show_resume_channel", true)}
                    onChange={(e) =>
                      patchSectionByType("contact", {
                        configPatch: { show_resume_channel: e.target.checked },
                      })
                    }
                  />
                  Show Resume Channel Card
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={boolCfg(contactSection, "show_location", true)}
                    onChange={(e) =>
                      patchSectionByType("contact", {
                        configPatch: { show_location: e.target.checked },
                      })
                    }
                  />
                  Show Location Card
                </label>
              </div>
            </div>
          )}

          {/* ── TAB 9: ARCHIVE, CASE STUDY & RESUME ─────────────────────────── */}
          {activeTab === "pages_ui" && (
            <div className="space-y-6 text-xs">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-blue-600" />
                    Projects Archive Page (/projects)
                  </h3>
                  <Link href="/projects" target="_blank" className="text-blue-600 font-semibold hover:underline">
                    View /projects &rarr;
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Back Button Label</label>
                    <input
                      type="text"
                      value={siteUi.archive_back_label}
                      onChange={(e) => setSiteUi({ ...siteUi, archive_back_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Eyebrow Pill</label>
                    <input
                      type="text"
                      value={siteUi.archive_eyebrow}
                      onChange={(e) => setSiteUi({ ...siteUi, archive_eyebrow: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-semibold text-gray-800 mb-1">Main H1 Title</label>
                    <input
                      type="text"
                      value={siteUi.archive_title}
                      onChange={(e) => setSiteUi({ ...siteUi, archive_title: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-semibold text-gray-800 mb-1">Subtitle</label>
                    <textarea
                      rows={2}
                      value={siteUi.archive_subtitle}
                      onChange={(e) => setSiteUi({ ...siteUi, archive_subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3">
                  Project Case Study Headings (/projects/[slug])
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Back Link Label</label>
                    <input
                      type="text"
                      value={siteUi.case_back_label}
                      onChange={(e) => setSiteUi({ ...siteUi, case_back_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Live App Button</label>
                    <input
                      type="text"
                      value={siteUi.case_live_label}
                      onChange={(e) => setSiteUi({ ...siteUi, case_live_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">GitHub Source Button</label>
                    <input
                      type="text"
                      value={siteUi.case_github_label}
                      onChange={(e) => setSiteUi({ ...siteUi, case_github_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Problem Heading</label>
                    <input
                      type="text"
                      value={siteUi.case_problem_heading}
                      onChange={(e) => setSiteUi({ ...siteUi, case_problem_heading: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Solution Heading</label>
                    <input
                      type="text"
                      value={siteUi.case_solution_heading}
                      onChange={(e) => setSiteUi({ ...siteUi, case_solution_heading: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Features Heading</label>
                    <input
                      type="text"
                      value={siteUi.case_features_heading}
                      onChange={(e) => setSiteUi({ ...siteUi, case_features_heading: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-blue-600" />
                    Resume Page Labels (/resume)
                  </h3>
                  <Link href="/admin/resume" className="text-blue-600 font-semibold hover:underline">
                    Upload Resume File &rarr;
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Back Button Label</label>
                    <input
                      type="text"
                      value={siteUi.resume_back_label}
                      onChange={(e) => setSiteUi({ ...siteUi, resume_back_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Open Fullscreen Label</label>
                    <input
                      type="text"
                      value={siteUi.resume_fullscreen_label}
                      onChange={(e) => setSiteUi({ ...siteUi, resume_fullscreen_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-800 mb-1">Download PDF Label</label>
                    <input
                      type="text"
                      value={siteUi.resume_download_label}
                      onChange={(e) => setSiteUi({ ...siteUi, resume_download_label: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 10: FOOTER & ADMIN LINK ─────────────────────────────────── */}
          {activeTab === "footer" && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-sm font-bold text-gray-900">Footer Copy, Links &amp; Admin Button</h3>
                <Link href="/admin/footer" className="font-semibold text-blue-600 hover:underline">
                  Full Footer Link Groups Editor &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-800 mb-1">Footer Description *</label>
                  <textarea
                    rows={2}
                    value={footer.description || ""}
                    onChange={(e) => setFooter({ ...footer, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Copyright Statement *</label>
                  <input
                    type="text"
                    value={footer.copyright_text || ""}
                    onChange={(e) => setFooter({ ...footer, copyright_text: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Built-With Attribution Line</label>
                  <input
                    type="text"
                    value={footerUi.built_with_text}
                    onChange={(e) => setFooterUi({ ...footerUi, built_with_text: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Navigation Column Heading</label>
                  <input
                    type="text"
                    value={footerUi.nav_heading}
                    onChange={(e) => setFooterUi({ ...footerUi, nav_heading: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Secondary Column Heading</label>
                  <input
                    type="text"
                    value={footerUi.more_heading}
                    onChange={(e) => setFooterUi({ ...footerUi, more_heading: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Admin Access Link Label</label>
                  <input
                    type="text"
                    value={footerUi.admin_link_label}
                    onChange={(e) => setFooterUi({ ...footerUi, admin_link_label: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300"
                  />
                </div>
                <div className="flex items-center gap-6 pt-5">
                  <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                    <input
                      type="checkbox"
                      checked={footer.is_visible ?? true}
                      onChange={(e) => setFooter({ ...footer, is_visible: e.target.checked })}
                    />
                    Footer Visible
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-gray-700">
                    <input
                      type="checkbox"
                      checked={footerUi.show_admin_link}
                      onChange={(e) => setFooterUi({ ...footerUi, show_admin_link: e.target.checked })}
                    />
                    Show Admin Link
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 11: SECTIONS ORDER & CUSTOM SECTIONS ────────────────────── */}
          {activeTab === "sections_custom" && (
            <div className="space-y-6 text-xs">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Homepage Sections Order, Visibility &amp; Custom Blocks</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Reorder sections on /, hide/show sections, or add/edit/delete custom sections.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewCustomOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Custom Section
                  </button>
                </div>

                {newCustomOpen && (
                  <form
                    onSubmit={handleCreateCustomSection}
                    className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3"
                  >
                    <div className="font-bold text-gray-900">Create Custom Homepage Section</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">Eyebrow Pill</label>
                        <input
                          type="text"
                          value={customDraft.eyebrow_text}
                          onChange={(e) => setCustomDraft({ ...customDraft, eyebrow_text: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">Title *</label>
                        <input
                          type="text"
                          required
                          value={customDraft.title}
                          onChange={(e) => setCustomDraft({ ...customDraft, title: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block font-semibold text-gray-700 mb-1">Subtitle</label>
                        <input
                          type="text"
                          value={customDraft.subtitle}
                          onChange={(e) => setCustomDraft({ ...customDraft, subtitle: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block font-semibold text-gray-700 mb-1">Body Copy (separate paragraphs by blank line)</label>
                        <textarea
                          rows={3}
                          value={customDraft.body}
                          onChange={(e) => setCustomDraft({ ...customDraft, body: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">CTA Label (optional)</label>
                        <input
                          type="text"
                          value={customDraft.cta_label}
                          onChange={(e) => setCustomDraft({ ...customDraft, cta_label: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">CTA Link (optional)</label>
                        <input
                          type="text"
                          value={customDraft.cta_link}
                          onChange={(e) => setCustomDraft({ ...customDraft, cta_link: e.target.value })}
                          placeholder="/#contact or https://..."
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white font-mono"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setNewCustomOpen(false)}
                        className="px-3 py-1.5 rounded border border-gray-300 bg-white text-slate-700 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-1.5 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700"
                      >
                        Create Section
                      </button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                  {sections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        sec.is_active ? "bg-white" : "bg-slate-50 opacity-70"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded bg-slate-100 border border-gray-200 font-mono font-bold text-slate-700 flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-gray-900 flex items-center gap-2">
                            <span className="truncate">{sec.title || sec.section_type.toUpperCase()}</span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-mono uppercase text-slate-600">
                              {sec.section_type}
                            </span>
                            {!sec.is_active && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-semibold">
                                Hidden
                              </span>
                            )}
                          </div>
                          {sec.subtitle && (
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">{sec.subtitle}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded border border-gray-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, 1)}
                          disabled={idx === sections.length - 1}
                          className="p-1.5 rounded border border-gray-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = !(sec.is_active ?? true);
                            patchSection(sec.id, { is_active: updated });
                            await adminApi.updateSection(sec.id, { is_active: updated });
                            await adminApi.revalidateSite();
                          }}
                          className="p-1.5 rounded border border-gray-200 text-slate-600 hover:bg-slate-100"
                          title={sec.is_active ? "Hide section" : "Show section"}
                        >
                          {sec.is_active ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        {sec.section_type === "custom" && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteSection(sec)}
                            className="p-1.5 rounded border border-gray-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete Custom Section"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
