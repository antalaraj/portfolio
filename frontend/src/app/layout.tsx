import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalyticsTracker } from "@/components/public/AnalyticsTracker";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { publicApi } from "@/services/publicApi";
import "./globals.css";

const DEFAULT_ROOT_METADATA: Metadata = {
  title: "Raj Antala | AI Engineer, Generative AI & Machine Learning",
  description:
    "Personal portfolio of Raj Antala — AI Engineer specializing in Generative AI, Agentic AI, LLM systems, RAG pipelines, Computer Vision, and Machine Learning engineering.",
  keywords: [
    "Raj Antala",
    "Antala Raj",
    "AI Engineer",
    "Generative AI",
    "Agentic AI",
    "Machine Learning",
    "LangChain",
    "LangGraph",
    "RAG",
    "Python",
    "OpenSpectrum AI",
    "AIDTM",
  ],
  authors: [{ name: "Raj Antala" }],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Raj Antala | AI Engineer & Machine Learning Portfolio",
    description:
      "Building Intelligent Systems. Engineering What's Next. Generative AI, Agentic AI, and Machine Learning projects by Raj Antala.",
    type: "website",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await publicApi.getSEO("global");
    if (seo && seo.title) {
      return {
        ...DEFAULT_ROOT_METADATA,
        title: seo.title,
        description: seo.meta_description || DEFAULT_ROOT_METADATA.description,
        keywords: seo.keywords
          ? seo.keywords.split(",").map((k) => k.trim()).filter(Boolean)
          : DEFAULT_ROOT_METADATA.keywords,
        alternates: seo.canonical_url ? { canonical: seo.canonical_url } : undefined,
        robots: seo.robots_directive || undefined,
        openGraph: {
          title: seo.og_title || seo.title,
          description: seo.og_description || seo.meta_description,
          images: seo.og_image_url ? [seo.og_image_url] : undefined,
          type: "website",
        },
      };
    }
  } catch {
    // Fallback safely if SEO endpoint is unreachable
  }
  return DEFAULT_ROOT_METADATA;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white text-gray-900 selection:bg-blue-100 selection:text-blue-900"
      >
        <SmoothScroll />
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        {children}
        <ScrollToTop />
      </body>
    </html>
  );
}
