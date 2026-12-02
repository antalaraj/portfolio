"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  PanelBottom,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  Sparkles,
  Plus,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { adminApi } from "@/services/adminApi";
import { FooterSetting } from "@/types";
import {
  DEFAULT_FOOTER_UI,
  FooterLinkItem,
  FooterUiConfig,
  resolveFooterUiConfig,
} from "@/lib/siteContent";

export default function AdminFooterPage() {
  const [footer, setFooter] = useState<Partial<FooterSetting>>({});
  const [savedSnapshot, setSavedSnapshot] = useState<Partial<FooterSetting>>({});
  const [uiConfig, setUiConfig] = useState<FooterUiConfig>(DEFAULT_FOOTER_UI);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    adminApi
      .getFooter()
      .then((res) => {
        const data = ((res as { data?: FooterSetting })?.data || res || {}) as FooterSetting;
        setFooter(data);
        setSavedSnapshot(data);
        setUiConfig(resolveFooterUiConfig(data));
      })
      .catch(() => setMessage({ type: "error", text: "Failed to load footer settings." }))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = () => {
    setFooter(savedSnapshot);
    setUiConfig(resolveFooterUiConfig(savedSnapshot as FooterSetting));
    setMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload: Partial<FooterSetting> = {
        ...footer,
        ui_config: uiConfig,
      };
      const res = await adminApi.updateFooter(payload);
      const updated = ((res as { data?: FooterSetting })?.data || res) as FooterSetting;
      if (updated && typeof updated === "object") {
        setFooter(updated);
        setSavedSnapshot(updated);
        setUiConfig(resolveFooterUiConfig(updated));
      }
      setMessage({ type: "success", text: "Footer configuration saved and published!" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save footer.",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateLinkRow = (
    group: "nav_links" | "more_links",
    idx: number,
    patch: Partial<FooterLinkItem>
  ) => {
    const next = [...uiConfig[group]];
    next[idx] = { ...next[idx], ...patch };
    setUiConfig({ ...uiConfig, [group]: next });
  };

  const addLinkRow = (group: "nav_links" | "more_links") => {
    setUiConfig({
      ...uiConfig,
      [group]: [...uiConfig[group], { label: "New Link", href: "/#about", is_external: false }],
    });
  };

  const removeLinkRow = (group: "nav_links" | "more_links", idx: number) => {
    setUiConfig({
      ...uiConfig,
      [group]: uiConfig[group].filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
        <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
          <PanelBottom className="w-5 h-5 text-blue-600" />
          Footer Manager
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Customize the footer description, copyright statement, and public footer visibility.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md text-xs flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-rose-50 border border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-[11px] font-bold opacity-60">
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          Loading footer data...
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-2xs space-y-5 text-xs">
          <div>
            <label className="block font-semibold text-gray-800 mb-1">
              Footer Bio / Summary
            </label>
            <textarea
              rows={3}
              required
              value={footer.description || ""}
              onChange={(e) => setFooter({ ...footer, description: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-800 mb-1">
              Copyright Text
            </label>
            <input
              type="text"
              required
              value={footer.copyright_text || ""}
              onChange={(e) => setFooter({ ...footer, copyright_text: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          {/* Synced Contact & Social Information from Profile Management */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="font-semibold text-xs text-blue-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Synced Contact & Social Profiles (Controlled via Profile Management)</span>
              </div>
              <Link
                href="/admin/profile"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1"
              >
                Edit in Profile Management &rarr;
              </Link>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Footer Contact Email, GitHub Profile URL, and LinkedIn Profile URL are managed centrally from <strong className="text-gray-800">Profile Management</strong> to keep the public site completely consistent.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="bg-white p-3 rounded-lg border border-blue-200/70 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  Contact Email
                </div>
                <div className="text-xs font-semibold text-gray-900 truncate" title={footer.contact_email || "Not set"}>
                  {footer.contact_email || "Not configured"}
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-blue-200/70 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <GithubIcon className="w-3.5 h-3.5 text-slate-500" />
                  GitHub URL
                </div>
                <div className="text-xs font-semibold text-gray-900 truncate" title={footer.github_url || "Not set"}>
                  {footer.github_url || "Not configured"}
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-blue-200/70 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <LinkedinIcon className="w-3.5 h-3.5 text-slate-500" />
                  LinkedIn URL
                </div>
                <div className="text-xs font-semibold text-gray-900 truncate" title={footer.linkedin_url || "Not set"}>
                  {footer.linkedin_url || "Not configured"}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-4 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Navigation Column Heading
                </label>
                <input
                  type="text"
                  value={uiConfig.nav_heading}
                  onChange={(e) => setUiConfig({ ...uiConfig, nav_heading: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Secondary Column Heading
                </label>
                <input
                  type="text"
                  value={uiConfig.more_heading}
                  onChange={(e) => setUiConfig({ ...uiConfig, more_heading: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Built-With Attribution Line
                </label>
                <input
                  type="text"
                  value={uiConfig.built_with_text}
                  onChange={(e) => setUiConfig({ ...uiConfig, built_with_text: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Admin Access Link Label
                </label>
                <input
                  type="text"
                  value={uiConfig.admin_link_label}
                  onChange={(e) => setUiConfig({ ...uiConfig, admin_link_label: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            {/* Footer Link Groups */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["nav_links", "more_links"] as const).map((group) => (
                <div key={group} className="p-4 rounded-xl border border-gray-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">
                      {group === "nav_links" ? uiConfig.nav_heading : uiConfig.more_heading} Links
                    </span>
                    <button
                      type="button"
                      onClick={() => addLinkRow(group)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Add Link
                    </button>
                  </div>
                  {uiConfig[group].map((link, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) => updateLinkRow(group, idx, { label: e.target.value })}
                        placeholder="Label"
                        className="w-1/3 px-2 py-1.5 rounded border border-gray-300 bg-white text-xs"
                      />
                      <input
                        type="text"
                        value={link.href}
                        onChange={(e) => updateLinkRow(group, idx, { href: e.target.value })}
                        placeholder="/#section or https://..."
                        className="flex-1 px-2 py-1.5 rounded border border-gray-300 bg-white font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeLinkRow(group, idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        title="Remove link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={footer.is_visible ?? true}
                  onChange={(e) => setFooter({ ...footer, is_visible: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                />
                <span className="text-xs font-semibold text-gray-800">
                  Display Footer on Public Website
                </span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={uiConfig.show_admin_link ?? true}
                  onChange={(e) => setUiConfig({ ...uiConfig, show_admin_link: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                />
                <span className="text-xs font-semibold text-gray-800">
                  Show Footer Admin Link
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-md border border-gray-300 text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving Footer...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save &amp; Publish Footer
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
