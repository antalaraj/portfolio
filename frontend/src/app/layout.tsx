import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalyticsTracker } from "@/components/public/AnalyticsTracker";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import "./globals.css";

export const metadata: Metadata = {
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
