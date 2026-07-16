"use client";

import React from "react";
import { PageData } from "@/core/types/audit";
import { Link2, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

interface PagesTableProps {
  pages: PageData[];
}

export function PagesTable({ pages }: PagesTableProps) {
  const getSpeedBadge = (ms: number) => {
    if (ms < 500) return "text-emerald-500 bg-emerald-500/10";
    if (ms < 1000) return "text-amber-500 bg-amber-500/10";
    return "text-rose-500 bg-rose-500/10";
  };

  const getPageTypeBadge = (type: string) => {
    switch (type) {
      case "homepage":
        return "bg-violet-500/10 text-violet-500 border-violet-500/20";
      case "product":
        return "bg-cyan-500/10 text-cyan-500 border-cyan-500/20";
      case "collection":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      default:
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  return (
    <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark space-y-4">
      <div className="flex items-center gap-2.5 pb-2 border-b border-border-light dark:border-border-dark/60">
        <Layers size={18} className="text-primary" />
        <h4 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
          Crawled Pages Analysis
        </h4>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border-light dark:border-border-dark text-muted-light dark:text-muted-dark font-bold uppercase tracking-wider">
              <th className="py-3 px-4">Relative Path</th>
              <th className="py-3 px-4">Template Type</th>
              <th className="py-3 px-4">HTML Size</th>
              <th className="py-3 px-4 text-right">Page Load Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light dark:divide-border-dark/40 font-medium">
            {pages.map((page, idx) => {
              const urlPath = page.url.replace(/^https?:\/\/[^/]+/, "") || "/";
              return (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-border-dark/20 transition-colors">
                  <td className="py-3.5 px-4 text-slate-900 dark:text-white font-mono flex items-center gap-2">
                    <Link2 size={12} className="text-muted-light" />
                    <span className="truncate max-w-[200px] sm:max-w-md" title={page.url}>
                      {urlPath}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={cn("px-2 py-0.5 border rounded-full text-[10px] uppercase font-bold", getPageTypeBadge(page.pageType))}>
                      {page.pageType}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-muted-light dark:text-muted-dark">
                    {Math.round(page.pageSizeBytes / 1024)} KB
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className={cn("px-2.5 py-0.5 rounded font-bold", getSpeedBadge(page.loadTimeMs))}>
                      {page.loadTimeMs} ms
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
