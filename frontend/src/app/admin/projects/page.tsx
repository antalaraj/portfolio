"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FolderGit2,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  Tag,
  Star,
  Eye,
  EyeOff,
  Upload,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { adminApi } from "@/services/adminApi";
import { getProjectCaseSpec } from "@/lib/projectData";
import { Project, ProjectCaseStudyData, ProjectGalleryImage, TechTag } from "@/types";

type StatusFilter = "all" | "published" | "draft" | "archived" | "featured";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [techTags, setTechTags] = useState<TechTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // Tech Tag modals
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagCategory, setNewTagCategory] = useState("AI/ML");
  const [savingTag, setSavingTag] = useState(false);
  const [editingTag, setEditingTag] = useState<TechTag | null>(null);

  // Gallery upload state (for existing saved projects)
  const [galleryUrl, setGalleryUrl] = useState("");
  const [galleryCaption, setGalleryCaption] = useState("");
  const [savingGallery, setSavingGallery] = useState(false);
  const [uploadingGalleryFile, setUploadingGalleryFile] = useState(false);

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [projRes, tagRes] = await Promise.all([
        adminApi.getProjects(),
        adminApi.getTechTags().catch(() => [] as TechTag[]),
      ]);
      const items = (projRes as any)?.results || (projRes as any)?.data || (Array.isArray(projRes) ? projRes : []);
      const tags = (tagRes as any)?.results || (tagRes as any)?.data || (Array.isArray(tagRes) ? tagRes : []);
      setProjects(Array.isArray(items) ? items.filter(Boolean) : []);
      setTechTags(Array.isArray(tags) ? tags.filter(Boolean) : []);
    } catch {
      setMessage({ type: "error", text: "Failed to fetch projects." });
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openEditModal = async (proj: Project) => {
    setIsNew(false);
    setSelectedTagIds((proj.technologies || []).map((t) => t.id));
    const initialSpec = getProjectCaseSpec(proj);
    setEditingProject({
      ...proj,
      case_study_data: proj.case_study_data && Object.keys(proj.case_study_data).length > 0
        ? proj.case_study_data
        : {
            category: initialSpec.category,
            domain_slug: initialSpec.domainSlug,
            stripe: initialSpec.stripe,
            problem: initialSpec.problem,
            solution: initialSpec.solution,
            architecture_summary: initialSpec.architectureSummary,
            contribution: initialSpec.contribution,
            outcomes: initialSpec.outcomes,
            nodes: initialSpec.nodes,
          },
    });
    try {
      const detailRes = await adminApi.getProject(proj.id);
      const fullProj: Project = (detailRes as any)?.data || (detailRes as any);
      if (fullProj && fullProj.id) {
        const resolvedSpec = getProjectCaseSpec(fullProj);
        setEditingProject({
          ...fullProj,
          case_study_data:
            fullProj.case_study_data && Object.keys(fullProj.case_study_data).length > 0
              ? fullProj.case_study_data
              : {
                  category: resolvedSpec.category,
                  domain_slug: resolvedSpec.domainSlug,
                  stripe: resolvedSpec.stripe,
                  problem: resolvedSpec.problem,
                  solution: resolvedSpec.solution,
                  architecture_summary: resolvedSpec.architectureSummary,
                  contribution: resolvedSpec.contribution,
                  outcomes: resolvedSpec.outcomes,
                  nodes: resolvedSpec.nodes,
                },
        });
        setSelectedTagIds((fullProj.technologies || []).map((t) => t.id));
      }
    } catch {
      // Keep list record if detail fetch fails
    }
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    setUploadingThumb(true);
    try {
      const res = await adminApi.uploadMedia(file, `${editingProject.title || "Project"} Thumbnail`);
      const url = (res as any)?.data?.file_url || (res as any)?.file_url;
      if (!url) throw new Error("No URL returned from upload.");
      setEditingProject({ ...editingProject, thumbnail_url: url });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to upload thumbnail." });
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    if (!editingProject.title?.trim() || !editingProject.slug?.trim() || !editingProject.short_description?.trim()) {
      setMessage({ type: "error", text: "Title, Slug, and Short Description are required." });
      return;
    }

    setSaving(true);
    setMessage(null);

    const payload: Partial<Project> = {
      title: editingProject.title.trim(),
      slug: editingProject.slug.trim().toLowerCase(),
      short_description: editingProject.short_description.trim(),
      full_description: editingProject.full_description || "",
      thumbnail_url: (editingProject.thumbnail_url || "").trim(),
      github_url: (editingProject.github_url || "").trim(),
      live_demo_url: (editingProject.live_demo_url || "").trim(),
      is_featured: Boolean(editingProject.is_featured),
      case_study_data: editingProject.case_study_data || {},
      display_order: Number(editingProject.display_order ?? 0),
      status: (editingProject.status as Project["status"]) || "published",
      technology_ids: selectedTagIds,
    };

    try {
      if (isNew) {
        const res = await adminApi.createProject(payload);
        const created = (res as any)?.data || res;
        if (created && typeof created === "object") {
          setProjects((prev) => [created, ...prev.filter(Boolean)]);
        }
        setMessage({ type: "success", text: `Project "${payload.title}" created successfully!` });
      } else {
        const res = await adminApi.updateProject(editingProject.id!, payload);
        const updated = (res as any)?.data || res;
        setProjects((prev) =>
          prev.filter(Boolean).map((p) => (p.id === editingProject.id ? updated : p))
        );
        setMessage({ type: "success", text: `Project "${payload.title}" updated successfully!` });
      }
      setEditingProject(null);
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to save project." });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleStatus = async (p: Project) => {
    const nextStatus = p.status === "published" ? "draft" : "published";
    try {
      const res = await adminApi.updateProject(p.id, { status: nextStatus });
      const updated = (res as any)?.data || res;
      setProjects((prev) => prev.map((item) => (item.id === p.id ? updated : item)));
      setMessage({
        type: "success",
        text: `"${p.title}" is now ${nextStatus}.`,
      });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to change project status." });
    }
  };

  const handleQuickToggleFeatured = async (p: Project) => {
    try {
      const res = await adminApi.updateProject(p.id, { is_featured: !p.is_featured });
      const updated = (res as any)?.data || res;
      setProjects((prev) => prev.map((item) => (item.id === p.id ? updated : item)));
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to toggle featured state." });
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await adminApi.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p?.id !== id));
      setMessage({ type: "success", text: `Deleted "${title}".` });
    } catch {
      setMessage({ type: "error", text: "Failed to delete project." });
    }
  };

  const handleCreateTag = async (selectAfter = true) => {
    if (!newTagName.trim()) return;
    setSavingTag(true);
    try {
      const res = await adminApi.createTechTag({
        name: newTagName.trim(),
        category: newTagCategory.trim() || "General",
      });
      const created: TechTag = (res as any)?.data || (res as any);
      if (created?.id) {
        setTechTags((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        if (selectAfter && editingProject) {
          setSelectedTagIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
        }
      }
      setNewTagName("");
      setMessage({ type: "success", text: `Added technology tag "${created.name}".` });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to create technology tag." });
    } finally {
      setSavingTag(false);
    }
  };

  const handleSaveTagEdit = async () => {
    if (!editingTag || !editingTag.name.trim()) return;
    try {
      const res = await adminApi.updateTechTag(editingTag.id, {
        name: editingTag.name.trim(),
        category: editingTag.category.trim() || "General",
      });
      const updated: TechTag = (res as any)?.data || (res as any);
      setTechTags((prev) => prev.map((t) => (t.id === editingTag.id ? updated : t)));
      setEditingTag(null);
      await fetchAll();
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to update tag." });
    }
  };

  const handleDeleteTag = async (tag: TechTag) => {
    if (!confirm(`Delete technology tag "${tag.name}" globally?`)) return;
    try {
      await adminApi.deleteTechTag(tag.id);
      setTechTags((prev) => prev.filter((t) => t.id !== tag.id));
      setSelectedTagIds((prev) => prev.filter((id) => id !== tag.id));
    } catch {
      setMessage({ type: "error", text: "Failed to delete tag." });
    }
  };

  const handleAddGalleryItem = async (urlOverride?: string) => {
    const imgUrl = (urlOverride || galleryUrl).trim();
    if (!editingProject?.id || !imgUrl) return;
    setSavingGallery(true);
    try {
      const created = await adminApi.createProjectGalleryImage({
        project: editingProject.id,
        image_url: imgUrl,
        caption: galleryCaption.trim(),
        display_order: (editingProject.gallery_images?.length || 0) + 1,
      });
      const nextGallery: ProjectGalleryImage[] = [
        ...(editingProject.gallery_images || []),
        created,
      ];
      setEditingProject({ ...editingProject, gallery_images: nextGallery });
      setGalleryUrl("");
      setGalleryCaption("");
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to attach gallery image." });
    } finally {
      setSavingGallery(false);
    }
  };

  const handleGalleryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject?.id) return;
    setUploadingGalleryFile(true);
    try {
      const res = await adminApi.uploadMedia(file, `${editingProject.title || "Project"} Gallery`);
      const url = (res as any)?.data?.file_url || (res as any)?.file_url;
      if (url) {
        await handleAddGalleryItem(url);
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Gallery upload failed." });
    } finally {
      setUploadingGalleryFile(false);
    }
  };

  const handleRemoveGalleryItem = async (imgId: string) => {
    if (!editingProject?.id) return;
    try {
      await adminApi.deleteProjectGalleryImage(imgId);
      setEditingProject({
        ...editingProject,
        gallery_images: (editingProject.gallery_images || []).filter((g) => g.id !== imgId),
      });
    } catch {
      setMessage({ type: "error", text: "Failed to remove gallery image." });
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const filteredProjects = projects
    .filter((p) => {
      if (statusFilter === "featured") return Boolean(p.is_featured);
      if (statusFilter !== "all") return p.status === statusFilter;
      return true;
    })
    .filter((p) => {
      const q = search.toLowerCase();
      return (
        (p?.title || "").toLowerCase().includes(q) ||
        (p?.slug || "").toLowerCase().includes(q) ||
        (p?.technologies || []).some((t) => t.name.toLowerCase().includes(q))
      );
    });

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-blue-600" />
            Project Management ({projects.length})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Create, edit, tag, reorder, and publish AI, ML, and software engineering projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTagModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-gray-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors shadow-2xs"
          >
            <Tag className="w-3.5 h-3.5 text-slate-500" />
            Tech Tags ({techTags.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setSelectedTagIds([]);
              setEditingProject({
                title: "",
                slug: "",
                short_description: "",
                full_description: "",
                thumbnail_url: "",
                github_url: "",
                live_demo_url: "",
                is_featured: false,
                status: "published",
                display_order: projects.length + 1,
                gallery_images: [],
              });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        </div>
      </div>

      {/* Notifications */}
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

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title, slug, or technology..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-lg border border-gray-200 bg-white shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {(["all", "published", "draft", "archived", "featured"] as StatusFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-full font-semibold capitalize whitespace-nowrap transition-colors ${
                statusFilter === tab
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-gray-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            Loading projects...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-gray-100 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Project &amp; Stack</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{p.title || "Untitled"}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">/{p.slug}</div>
                      {p.technologies && p.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {p.technologies.slice(0, 5).map((t) => (
                            <span
                              key={t.id}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              {t.name}
                            </span>
                          ))}
                          {p.technologies.length > 5 && (
                            <span className="text-[10px] text-slate-400">
                              +{p.technologies.length - 5}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleQuickToggleStatus(p)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium uppercase cursor-pointer transition-colors ${
                          p.status === "published"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                        }`}
                        title="Click to toggle Published / Draft"
                      >
                        {p.status === "published" ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3" />
                        )}
                        {p.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleQuickToggleFeatured(p)}
                        className={`p-1 rounded transition-colors ${
                          p.is_featured
                            ? "text-amber-500 hover:bg-amber-50"
                            : "text-slate-300 hover:text-amber-500 hover:bg-slate-100"
                        }`}
                        title={p.is_featured ? "Featured (click to unfeature)" : "Mark as Featured"}
                      >
                        <Star className={`w-4 h-4 ${p.is_featured ? "fill-amber-400" : ""}`} />
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{p.display_order ?? 0}</td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <Link
                        href={`/projects/${p.slug}`}
                        target="_blank"
                        className="inline-flex p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded"
                        title="View on Public Site"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded"
                        title="Edit Project"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.title)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit / Create Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-3xl w-full p-6 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900">
                {isNew ? "Create New Project" : `Edit Project: ${editingProject.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Project Title *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.title || ""}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = isNew
                        ? title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, "")
                        : editingProject.slug;
                      setEditingProject({ ...editingProject, title, slug });
                    }}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.slug || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">Short Description *</label>
                <input
                  type="text"
                  required
                  value={editingProject.short_description || ""}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, short_description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Full Description / Case Study (Markdown)
                </label>
                <textarea
                  rows={5}
                  value={editingProject.full_description || ""}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, full_description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs font-mono rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"
                />
              </div>

              {/* Technologies Multi-Select + Quick Create */}
              <div className="p-3.5 rounded-lg border border-gray-200 bg-slate-50/60 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="font-semibold text-gray-800">
                    Technologies ({selectedTagIds.length} selected)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      placeholder="Quick add tag..."
                      className="px-2.5 py-1 text-xs rounded border border-gray-300 bg-white focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      disabled={savingTag || !newTagName.trim()}
                      onClick={() => handleCreateTag(true)}
                      className="px-2.5 py-1 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
                    >
                      {savingTag ? "..." : "Add"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
                  {techTags.map((tag) => {
                    const active = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                          active
                            ? "bg-blue-600 text-white shadow-2xs"
                            : "bg-white border border-gray-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-gray-800">Thumbnail URL</label>
                    <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline">
                      <Upload className="w-3 h-3" />
                      {uploadingThumb ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingThumb}
                        onChange={handleThumbUpload}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={editingProject.thumbnail_url || ""}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, thumbnail_url: e.target.value })
                    }
                    placeholder="Optional (uses architecture stage if empty)"
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={editingProject.github_url || ""}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, github_url: e.target.value })
                    }
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-800 mb-1">Live Demo URL</label>
                  <input
                    type="url"
                    value={editingProject.live_demo_url || ""}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, live_demo_url: e.target.value })
                    }
                    placeholder="https://demo.example.com"
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Status</label>
                  <select
                    value={editingProject.status || "published"}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, status: e.target.value as any })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-800 mb-1">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProject.display_order ?? 1}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        display_order: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProject.is_featured || false}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, is_featured: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span className="text-xs font-semibold text-gray-700">
                    Feature in Homepage Showcase
                  </span>
                </label>
              </div>

              {/* Structured Case Study & Interactive Architecture Flow */}
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">
                    Case Study &amp; Architecture Stage Configuration
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Powers Homepage Showcase &amp; /projects/[slug]
                  </span>
                </div>

                {(() => {
                  const cs: ProjectCaseStudyData = editingProject.case_study_data || {};
                  const patchCs = (patch: Partial<ProjectCaseStudyData>) =>
                    setEditingProject({
                      ...editingProject,
                      case_study_data: { ...cs, ...patch },
                    });
                  const nodes = cs.nodes || [];
                  return (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-semibold text-gray-800 mb-1">
                            Category Badge
                          </label>
                          <input
                            type="text"
                            value={cs.category || ""}
                            onChange={(e) => patchCs({ category: e.target.value })}
                            placeholder="e.g. Tool-Enabled AI Assistant"
                            className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-gray-800 mb-1">
                            Archive Domain
                          </label>
                          <select
                            value={cs.domain_slug || "genai-agents"}
                            onChange={(e) =>
                              patchCs({
                                domain_slug: e.target.value as ProjectCaseStudyData["domain_slug"],
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                          >
                            <option value="genai-agents">Generative &amp; Agentic AI</option>
                            <option value="computer-vision">Computer Vision</option>
                            <option value="ml-data">ML &amp; Data Analytics</option>
                            <option value="fullstack">Full-Stack Software</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-gray-800 mb-1">
                            Accent Color (Hex)
                          </label>
                          <input
                            type="text"
                            value={cs.stripe || ""}
                            onChange={(e) => patchCs({ stripe: e.target.value })}
                            placeholder="#2563EB"
                            className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white font-mono text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-gray-800 mb-1">
                          Problem Statement
                        </label>
                        <textarea
                          rows={2}
                          value={cs.problem || ""}
                          onChange={(e) => patchCs({ problem: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-gray-800 mb-1">
                            Solution Architecture Summary
                          </label>
                          <textarea
                            rows={2}
                            value={cs.solution || ""}
                            onChange={(e) => patchCs({ solution: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-gray-800 mb-1">
                            Engineering Contribution
                          </label>
                          <textarea
                            rows={2}
                            value={cs.contribution || ""}
                            onChange={(e) => patchCs({ contribution: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-gray-800 mb-1">
                          Implementation Notes / Outcomes (one per line)
                        </label>
                        <textarea
                          rows={2}
                          value={(cs.outcomes || []).join("\n")}
                          onChange={(e) =>
                            patchCs({
                              outcomes: e.target.value.split("\n"),
                            })
                          }
                          placeholder="One verified note or milestone per line"
                          className="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                        />
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between">
                          <label className="font-semibold text-gray-800">
                            Interactive Architecture Nodes ({nodes.length})
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              patchCs({
                                nodes: [
                                  ...nodes,
                                  {
                                    id: `stage-${nodes.length + 1}`,
                                    layer: `0${nodes.length + 1} · Stage`,
                                    title: "Pipeline Stage",
                                    detail: "",
                                    tags: [],
                                  },
                                ],
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                          >
                            <Plus className="w-3 h-3" /> Add Stage
                          </button>
                        </div>

                        {nodes.map((node, nIdx) => (
                          <div
                            key={`${node.id}-${nIdx}`}
                            className="p-2.5 rounded-lg border border-gray-200 bg-white space-y-2"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={node.layer}
                                onChange={(e) => {
                                  const next = [...nodes];
                                  next[nIdx] = { ...node, layer: e.target.value };
                                  patchCs({ nodes: next });
                                }}
                                placeholder="01 · Client UI"
                                className="px-2 py-1 rounded border border-gray-300 text-xs font-mono"
                              />
                              <input
                                type="text"
                                value={node.title}
                                onChange={(e) => {
                                  const next = [...nodes];
                                  next[nIdx] = { ...node, title: e.target.value };
                                  patchCs({ nodes: next });
                                }}
                                placeholder="Stage Title"
                                className="px-2 py-1 rounded border border-gray-300 text-xs font-semibold"
                              />
                              <div className="flex gap-1">
                                <input
                                  type="text"
                                  value={(node.tags || []).join(", ")}
                                  onChange={(e) => {
                                    const next = [...nodes];
                                    next[nIdx] = {
                                      ...node,
                                      tags: e.target.value
                                        .split(",")
                                        .map((t) => t.trim())
                                        .filter(Boolean),
                                    };
                                    patchCs({ nodes: next });
                                  }}
                                  placeholder="Tags (comma separated)"
                                  className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    patchCs({ nodes: nodes.filter((_, i) => i !== nIdx) })
                                  }
                                  className="p-1 text-slate-400 hover:text-rose-600"
                                  title="Remove stage"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <input
                              type="text"
                              value={node.detail}
                              onChange={(e) => {
                                const next = [...nodes];
                                next[nIdx] = { ...node, detail: e.target.value };
                                patchCs({ nodes: next });
                              }}
                              placeholder="Stage responsibility detail..."
                              className="w-full px-2 py-1 rounded border border-gray-300 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Project Gallery Screenshots (when editing existing project) */}
              {!isNew && editingProject.id && (
                <div className="p-3.5 rounded-lg border border-gray-200 bg-slate-50/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-800 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                      Case Study Screenshots ({editingProject.gallery_images?.length || 0})
                    </span>
                    <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-gray-200 text-xs font-semibold text-blue-600 hover:bg-blue-50">
                      <Upload className="w-3 h-3" />
                      {uploadingGalleryFile ? "Uploading..." : "Upload Screenshot"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingGalleryFile}
                        onChange={handleGalleryFileUpload}
                      />
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={galleryUrl}
                      onChange={(e) => setGalleryUrl(e.target.value)}
                      placeholder="Screenshot image URL..."
                      className="flex-1 px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                    />
                    <input
                      type="text"
                      value={galleryCaption}
                      onChange={(e) => setGalleryCaption(e.target.value)}
                      placeholder="Caption (optional)"
                      className="sm:w-44 px-2.5 py-1.5 rounded border border-gray-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingGallery || !galleryUrl.trim()}
                      onClick={() => handleAddGalleryItem()}
                      className="px-3 py-1.5 rounded bg-slate-800 text-white font-semibold hover:bg-slate-900 disabled:opacity-40"
                    >
                      Attach
                    </button>
                  </div>

                  {(editingProject.gallery_images?.length || 0) > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {editingProject.gallery_images!.map((img) => (
                        <div
                          key={img.id}
                          className="relative group rounded-lg overflow-hidden border border-gray-200 bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.image_url}
                            alt={img.caption || "Project screenshot"}
                            className="w-full h-24 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryItem(img.id)}
                            className="absolute top-1 right-1 p-1 rounded bg-white/90 text-rose-600 hover:bg-rose-50 shadow-xs"
                            title="Delete screenshot"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 rounded-md shadow-2xs disabled:opacity-50"
                >
                  {saving ? "Saving..." : isNew ? "Create Project" : "Update Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tech Tags Manager Modal */}
      {tagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-600" />
                Manage Technology Tags ({techTags.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setTagModalOpen(false);
                  setEditingTag(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Tag name (e.g. LangGraph)"
                className="flex-1 px-3 py-1.5 rounded border border-gray-300"
              />
              <input
                type="text"
                value={newTagCategory}
                onChange={(e) => setNewTagCategory(e.target.value)}
                placeholder="Category"
                className="w-32 px-3 py-1.5 rounded border border-gray-300"
              />
              <button
                type="button"
                disabled={savingTag || !newTagName.trim()}
                onClick={() => handleCreateTag(false)}
                className="px-3.5 py-1.5 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-40"
              >
                Add
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-lg">
              {techTags.map((tag) => (
                <div key={tag.id} className="p-2.5 flex items-center justify-between gap-2">
                  {editingTag?.id === tag.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editingTag.name}
                        onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                        className="flex-1 px-2 py-1 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={editingTag.category}
                        onChange={(e) => setEditingTag({ ...editingTag, category: e.target.value })}
                        className="w-28 px-2 py-1 rounded border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={handleSaveTagEdit}
                        className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <span className="font-semibold text-gray-900">{tag.name}</span>
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {tag.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingTag(tag)}
                          className="p-1 text-slate-500 hover:text-blue-600 rounded"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTag(tag)}
                          className="p-1 text-slate-500 hover:text-rose-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
