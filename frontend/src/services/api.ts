export const getApiBaseUrl = () => {
  if (typeof window !== "undefined") {
    // In browser: always use the same-origin Next.js proxy (/api/v1) for seamless cookies, CSRF, and no CORS issues
    return "/api/v1";
  }
  // On server (SSR): use internal direct address
  const internal = process.env.INTERNAL_API_URL || "http://127.0.0.1:8000";
  return `${internal.replace(/\/$/, "")}/api/v1`;
};

export function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

function formatErrorMessage(data: any, fallbackStatus: number): string {
  const details = data?.error?.details;
  if (details && typeof details === "object" && !Array.isArray(details)) {
    const entries = Object.entries(details)
      .map(([key, val]) => {
        const text = Array.isArray(val) ? val.join(", ") : String(val);
        return key === "non_field_errors" || key === "detail" ? text : `${key}: ${text}`;
      })
      .filter(Boolean);
    if (entries.length > 0) {
      return entries.join(" | ");
    }
  }
  return data?.error?.message || data?.detail || data?.message || `HTTP Error ${fallbackStatus}`;
}

export async function fetchApi<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...restOptions } = options;
  const baseUrl = getApiBaseUrl();

  let url = endpoint.startsWith("http")
    ? endpoint
    : `${baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined) {
        searchParams.append(key, String(val));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  // Extract CSRF token from browser cookie if present
  const csrfToken = getCsrfToken();
  if (csrfToken) {
    defaultHeaders["X-CSRFToken"] = csrfToken;
  }

  const res = await fetch(url, {
    headers: {
      ...defaultHeaders,
      ...(headers as Record<string, string>),
    },
    credentials: "include",
    ...restOptions,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (
      typeof window !== "undefined" &&
      (res.status === 401 || (res.status === 403 && endpoint.includes("/auth/me")))
    ) {
      if (
        (endpoint.includes("/admin/") || endpoint.includes("/auth/me")) &&
        !window.location.pathname.startsWith("/admin/login") &&
        window.location.pathname.startsWith("/admin")
      ) {
        window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
      }
    }

    const errorMsg = formatErrorMessage(data, res.status);
    const err = new Error(errorMsg);
    (err as any).status = res.status;
    (err as any).details = detailsOrData(data);
    throw err;
  }

  return data as T;
}

function detailsOrData(data: any) {
  return data?.error?.details || data;
}
