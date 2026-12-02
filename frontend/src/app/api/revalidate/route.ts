import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";

function secretsMatch(provided: string | null | undefined, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const PUBLIC_CACHE_TAGS = [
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
];

const PUBLIC_PATHS = ["/", "/projects", "/resume"];

async function verifyAdminSession(request: NextRequest): Promise<boolean> {
  const cookieHeader = request.headers.get("cookie") || "";
  if (!cookieHeader.includes("sessionid=")) {
    return false;
  }

  const backendBase = (process.env.INTERNAL_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  try {
    const res = await fetch(`${backendBase}/api/v1/auth/me/`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const payload = await res.json().catch(() => null);
    const user = payload?.data?.user;
    return Boolean(user && (user.is_staff || user.is_superuser));
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const secret =
    request.headers.get("x-revalidation-secret") || request.nextUrl.searchParams.get("secret");
  const expectedSecret = process.env.REVALIDATION_SECRET_TOKEN;
  const hasValidSecret = secretsMatch(secret, expectedSecret);
  const hasAdminSession = hasValidSecret ? false : await verifyAdminSession(request);

  if (!hasValidSecret && !hasAdminSession) {
    return NextResponse.json(
      { success: false, message: "Administrator authentication required." },
      { status: 401 }
    );
  }

  const queryTag = request.nextUrl.searchParams.get("tag");
  const queryPath = request.nextUrl.searchParams.get("path");
  let body: { tags?: string[]; paths?: string[] } = {};
  try {
    body = await request.json();
  } catch {
    // Optional JSON body
  }

  const tagsToRevalidate = queryTag
    ? [queryTag]
    : Array.isArray(body.tags) && body.tags.length > 0
      ? body.tags
      : PUBLIC_CACHE_TAGS;

  const pathsToRevalidate = queryPath
    ? [queryPath]
    : Array.isArray(body.paths) && body.paths.length > 0
      ? body.paths
      : PUBLIC_PATHS;

  for (const tag of tagsToRevalidate) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of pathsToRevalidate) {
    revalidatePath(path);
  }
  if (tagsToRevalidate.includes("projects")) {
    revalidatePath("/projects/[slug]", "page");
  }

  return NextResponse.json({
    success: true,
    revalidatedTags: tagsToRevalidate,
    revalidatedPaths: pathsToRevalidate,
    now: Date.now(),
  });
}
