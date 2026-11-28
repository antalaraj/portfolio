import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return ""
  try {
    const d = new Date(dateString)
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" })
  } catch {
    return dateString
  }
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return "";
  // Convert local backend or Render backend URLs to same-origin /media/ path
  let resolved = url.replace(/^https?:\/\/(127\.0\.0\.1|localhost|([a-zA-Z0-9_-]+\.)?onrender\.com)(:\d+)?(\/media\/.*)$/, "$4");

  // Upgrade Cloudinary image URLs to maximum quality delivery if not already transformed
  if (resolved.includes("res.cloudinary.com") && resolved.includes("/image/upload/") && !resolved.includes("q_auto")) {
    resolved = resolved.replace("/image/upload/", "/image/upload/q_auto:best,f_auto/");
  }

  return resolved;
}
