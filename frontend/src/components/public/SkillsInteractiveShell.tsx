"use client";

import { useState, ReactNode } from "react";
import { StaggerReveal } from "@/components/motion/MotionPrimitives";

export interface SkillDomainSlot {
  id: string;
  slug: string;
  name: string;
  node: ReactNode;
}

interface SkillsInteractiveShellProps {
  domains: SkillDomainSlot[];
  allDomainsLabel?: string;
}

export function SkillsInteractiveShell({
  domains,
  allDomainsLabel = "All Domains",
}: SkillsInteractiveShellProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [hasSwitched, setHasSwitched] = useState(false);

  const selectCategory = (slug: string) => {
    if (slug !== selectedSlug) {
      setHasSwitched(true);
      setSelectedSlug(slug);
    }
  };

  const visible =
    selectedSlug === "all" ? domains : domains.filter((d) => d.slug === selectedSlug);

  return (
    <>
      {domains.length > 1 && (
        <div className="mb-10 flex gap-2 pb-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          <button
            type="button"
            suppressHydrationWarning
            aria-pressed={selectedSlug === "all"}
            onClick={() => selectCategory("all")}
            className={`px-4 py-2 text-xs font-semibold rounded-full shrink-0 transition-all duration-200 active:scale-[0.97] ${
              selectedSlug === "all"
                ? "bg-gray-950 text-white shadow-sm ring-1 ring-gray-950/10 scale-[1.02]"
                : "bg-[#F5F5F7] text-slate-700 hover:bg-gray-200/80 hover:text-gray-950 border border-gray-200/80"
            }`}
          >
            {allDomainsLabel}
          </button>
          {domains.map((cat) => (
            <button
              key={cat.id}
              type="button"
              suppressHydrationWarning
              aria-pressed={selectedSlug === cat.slug}
              onClick={() => selectCategory(cat.slug)}
              className={`px-4 py-2 text-xs font-semibold rounded-full shrink-0 transition-all duration-200 active:scale-[0.97] ${
                selectedSlug === cat.slug
                  ? "bg-gray-950 text-white shadow-sm ring-1 ring-gray-950/10 scale-[1.02]"
                  : "bg-[#F5F5F7] text-slate-700 hover:bg-gray-200/80 hover:text-gray-950 border border-gray-200/80"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      <div key={selectedSlug} className={hasSwitched ? "project-stage-in" : undefined}>
        <StaggerReveal className="border-t border-gray-200 divide-y divide-gray-200">
          {visible.map((d) => d.node)}
        </StaggerReveal>
      </div>
    </>
  );
}
