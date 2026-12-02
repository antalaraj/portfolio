"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { adminApi } from "@/services/adminApi";
import { SEOMetadata } from "@/types";

export default function AdminSEOPage() {
  const [seoList, setSeoList] = useState<SEOMetadata[]>([]);
  const [selectedSeo, setSelectedSeo] = useState<SEOMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingScope, setCreatingScope] = useState(false);
  const [newScope, setNewScope] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchSEO = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSEOMetadata();
      const records = (res as any)?.results || (res as any)?.data || (Array.isArray(res) ? res : []);
      const items: SEOMetadata[] = Array.isArray(records) ? records.filter(Boolean) : [];
      setSeoList(items);
      if (items.length > 0 && !selectedSeo) setSelectedSeo(items[0]);
    } catch {
      setMessage({ type: "error", text: "Failed to load SEO metadata." });
      setSeoList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSEO();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeo || !selectedSeo.id) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await adminApi.updateSEOMetadata(selectedSeo.id, selectedSeo);
      const updated = ((res as any)?.data || res) as SEOMetadata;
      setSeoList((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedSeo(updated);
      setMessage({ type: "success", text: `SEO settings for "${updated.page_identifier}" saved!` });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to save SEO metadata." });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateScope = async () => {
    const cleanScope = newScope.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!cleanScope) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await adminApi.createSEOMetadata({
        page_identifier: cleanScope,
        title: `Raj Antala | ${cleanScope.charAt(0).toUpperCase() + cleanScope.slice(1)}`,
        meta_description:
          "Portfolio of Raj Antala — AI Engineer specializing in Generative AI, Agentic AI, and Machine Learning.",
        keywords: "Raj Antala, AI Engineer, Generative AI, Machine Learning",
        og_title: "",
        og_description: "",
        og_image_url: "",
        canonical_url: "",
        robots_directive: "index, follow",
      });
      const created = ((res as any)?.data || res) as SEOMetadata;
      setSeoList((prev) => [...prev, created]);
      setSelectedSeo(created);
      setNewScope("");
      setCreatingScope(false);
      setMessage({ type: "success", text: `Created SEO scope "${cleanScope}".` });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to create SEO entry." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteScope = async (entry: SEOMetadata) => {
    if (!entry.id || entry.page_identifier === "global") return;
    if (!confirm(`Delete SEO scope "${entry.page_identifier}"?`)) return;
    try {
      await adminApi.deleteSEOMetadata(entry.id);
      const next = seoList.filter((item) => item.id !== entry.id);
      setSeoList(next);
      setSelectedSeo(next[0] || null);
      setMessage({ type: "success", text: `Deleted SEO scope "${entry.page_identifier}".` });
    } catch {
      setMessage({ type: "error", text: "Failed to delete SEO scope." });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            SEO &amp; Meta Tags Manager
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure search engine optimization titles, OpenGraph social preview cards, canonical URLs, and indexing directives.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreatingScope((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
        >
          <Plus className="w-3.5 h-3.5" />
          New Page Scope
        </button>
      </div>

      {creatingScope && (
        <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs">
          <input
            type="text"
            value={newScope}
            onChange={(e) => setNewScope(e.target.value)}
            placeholder="Page identifier (e.g. home, projects, resume)"
            className="flex-1 px-3 py-2 rounded border border-gray-300 font-mono"
          />
          <button
            type="button"
            onClick={handleCreateScope}
            disabled={saving || !newScope.trim()}
            className="px-4 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-40"
          >
            Create SEO Entry
          </button>
        </div>
      )}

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

      {/* Quick Preset Scopes for All Public Routes */}
      {!loading && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-semibold text-slate-500">Quick add route scope:</span>
          {(["global", "home", "projects", "resume"] as const)
            .filter((scope) => !seoList.some((item) => item.page_identifier === scope))
            .map((scope) => (
              <button
                key={scope}
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  setMessage(null);
                  try {
                    const res = await adminApi.createSEOMetadata({
                      page_identifier: scope,
                      title: `Raj Antala | ${scope.charAt(0).toUpperCase() + scope.slice(1)}`,
                      meta_description:
                        "Portfolio of Raj Antala — AI Engineer specializing in Generative AI, Agentic AI, and Machine Learning.",
                      keywords: "Raj Antala, AI Engineer, Generative AI, Agentic AI, Machine Learning",
                      og_title: "",
                      og_description: "",
                      og_image_url: "",
                      canonical_url: "",
                      robots_directive: "index, follow",
                    });
                    const created = ((res as { data?: SEOMetadata })?.data || res) as SEOMetadata;
                    setSeoList((prev) => [...prev, created]);
                    setSelectedSeo(created);
                    setMessage({ type: "success", text: `Created SEO scope "${scope}".` });
                  } catch (err) {
                    setMessage({
                      type: "error",
                      text: err instanceof Error ? err.message : "Failed to create SEO entry.",
                    });
                  } finally {
                    setSaving(false);
                  }
                }}
                className="px-2.5 py-1 rounded-full border border-blue-200 bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100"
              >
                + {scope}
              </button>
            ))}
        </div>
      )}

      {/* Scope Tabs */}
      {seoList.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {seoList.map((item) => (
            <button
              key={item.id || item.page_identifier}
              type="button"
              onClick={() => setSelectedSeo(item)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold font-mono uppercase transition-colors ${
                selectedSeo?.id === item.id
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "bg-white border border-gray-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.page_identifier}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          Loading SEO configurations...
        </div>
      ) : selectedSeo ? (
        <form
          onSubmit={handleSave}
          className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-2xs space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="block font-semibold text-gray-800 mb-1">Page Scope</label>
              <input
                type="text"
                disabled
                value={selectedSeo.page_identifier.toUpperCase()}
                className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 bg-slate-50 font-mono text-slate-600"
              />
            </div>
            {selectedSeo.page_identifier !== "global" && (
              <button
                type="button"
                onClick={() => handleDeleteScope(selectedSeo)}
                className="ml-3 mt-5 p-2 rounded border border-gray-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                title="Delete scope"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div>
            <label className="block font-semibold text-gray-800 mb-1">Meta Title Tag *</label>
            <input
              type="text"
              required
              value={selectedSeo.title || ""}
              onChange={(e) => setSelectedSeo({ ...selectedSeo, title: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-800 mb-1">Meta Description *</label>
            <textarea
              rows={3}
              required
              value={selectedSeo.meta_description || ""}
              onChange={(e) =>
                setSelectedSeo({ ...selectedSeo, meta_description: e.target.value })
              }
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-800 mb-1">
              Keywords (Comma separated)
            </label>
            <input
              type="text"
              value={selectedSeo.keywords || ""}
              onChange={(e) => setSelectedSeo({ ...selectedSeo, keywords: e.target.value })}
              placeholder="AI Engineer, Data Scientist, Machine Learning..."
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-800 mb-1">OpenGraph Title</label>
              <input
                type="text"
                value={selectedSeo.og_title || ""}
                onChange={(e) => setSelectedSeo({ ...selectedSeo, og_title: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-800 mb-1">
                OpenGraph Image URL
              </label>
              <input
                type="url"
                value={selectedSeo.og_image_url || ""}
                onChange={(e) => setSelectedSeo({ ...selectedSeo, og_image_url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-800 mb-1">
              OpenGraph Description
            </label>
            <input
              type="text"
              value={selectedSeo.og_description || ""}
              onChange={(e) => setSelectedSeo({ ...selectedSeo, og_description: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-800 mb-1">Canonical URL</label>
              <input
                type="url"
                value={selectedSeo.canonical_url || ""}
                onChange={(e) => setSelectedSeo({ ...selectedSeo, canonical_url: e.target.value })}
                placeholder="https://rajantala.vercel.app/"
                className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-800 mb-1">Robots Directive</label>
              <select
                value={selectedSeo.robots_directive || "index, follow"}
                onChange={(e) =>
                  setSelectedSeo({ ...selectedSeo, robots_directive: e.target.value })
                }
                className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving SEO...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save SEO Settings
                </>
              )}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
