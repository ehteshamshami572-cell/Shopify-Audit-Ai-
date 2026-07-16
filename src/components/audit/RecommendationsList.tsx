"use client";

import React, { useState } from "react";
import { AuditRecommendation } from "@/core/types/rules";
import { ChevronDown, ChevronUp, CheckCircle, Wrench, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";

interface RecommendationsListProps {
  recommendations: AuditRecommendation[];
}

export function RecommendationsList({ recommendations }: RecommendationsListProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeSeverity, setActiveSeverity] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = [
    { id: "all", label: "All Areas" },
    { id: "performance", label: "Performance" },
    { id: "cro", label: "CRO" },
    { id: "seo", label: "SEO" },
    { id: "accessibility", label: "Accessibility" },
    { id: "shopify", label: "Shopify Best Practices" },
  ];

  const severities = [
    { id: "all", label: "All Severities" },
    { id: "high", label: "High" },
    { id: "medium", label: "Medium" },
    { id: "low", label: "Low" },
  ];

  const filteredRecs = recommendations.filter((rec) => {
    const matchesCat = activeCategory === "all" || rec.category === activeCategory;
    const matchesSev = activeSeverity === "all" || rec.severity === activeSeverity;
    return matchesCat && matchesSev;
  });

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "high":
        return "text-primary-rose bg-primary-rose/10 border-primary-rose/20";
      case "medium":
        return "text-primary-amber bg-primary-amber/10 border-primary-amber/20";
      default:
        return "text-primary-cyan bg-primary-cyan/10 border-primary-cyan/20";
    }
  };

  const getDifficultyStyle = (diff: string) => {
    switch (diff) {
      case "easy":
        return "text-emerald-500 bg-emerald-500/10";
      case "medium":
        return "text-amber-500 bg-amber-500/10";
      default:
        return "text-rose-500 bg-rose-500/10";
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-border-light dark:border-border-dark bg-slate-50 dark:bg-card-dark/40">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                activeCategory === cat.id
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "text-muted-light dark:text-muted-dark hover:text-slate-900 dark:hover:text-white"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Severity filter */}
        <div className="flex items-center gap-1.5">
          {severities.map((sev) => (
            <button
              key={sev.id}
              onClick={() => setActiveSeverity(sev.id)}
              className={cn(
                "px-2.5 py-1 rounded-md text-[10px] uppercase font-extrabold tracking-wider border transition-all",
                activeSeverity === sev.id
                  ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900"
                  : "border-border-light dark:border-border-dark text-muted-light dark:text-muted-dark hover:border-slate-400"
              )}
            >
              {sev.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendation Cards List */}
      <div className="space-y-3">
        {filteredRecs.length === 0 ? (
          <div className="text-center p-12 border border-dashed border-border-light dark:border-border-dark rounded-2xl">
            <CheckCircle size={32} className="mx-auto text-primary-emerald mb-3" />
            <h5 className="font-bold text-slate-900 dark:text-white">All checks passed!</h5>
            <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
              No recommendations matched the selected filters.
            </p>
          </div>
        ) : (
          filteredRecs.map((rec) => {
            const isExpanded = expandedId === rec.id;
            return (
              <div
                key={rec.id}
                className={cn(
                  "rounded-2xl border transition-all duration-300 bg-card-light dark:bg-card-dark overflow-hidden",
                  isExpanded
                    ? "border-primary/50 ring-1 ring-primary/20 shadow-xl"
                    : "border-border-light dark:border-border-dark hover:border-slate-400 dark:hover:border-border-dark/80"
                )}
              >
                {/* Header Row */}
                <div
                  onClick={() => toggleExpand(rec.id)}
                  className="flex items-center justify-between p-5 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[9px] uppercase font-extrabold tracking-wider border",
                        getSeverityStyle(rec.severity)
                      )}
                    >
                      {rec.severity}
                    </span>
                    <h5 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
                      {rec.title}
                    </h5>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline-block text-[10px] font-bold text-primary px-2.5 py-1 rounded-full bg-primary/10">
                      {rec.estimatedGain}
                    </span>
                    {isExpanded ? (
                      <ChevronUp size={16} className="text-muted-light" />
                    ) : (
                      <ChevronDown size={16} className="text-muted-light" />
                    )}
                  </div>
                </div>

                {/* Collapsible content */}
                {isExpanded && (
                  <div className="p-5 pt-0 border-t border-border-light dark:border-border-dark/60 bg-slate-50/50 dark:bg-black/20 space-y-6">
                    {/* Attributes Grid */}
                    <div className="grid grid-cols-3 gap-4 p-4 mt-4 rounded-xl border border-border-light dark:border-border-dark/40 bg-white dark:bg-card-dark">
                      <div className="text-center border-r border-border-light dark:border-border-dark/40">
                        <span className="block text-[10px] uppercase font-bold text-muted-light dark:text-muted-dark">
                          Impact
                        </span>
                        <span className="block text-xs font-extrabold text-primary-cyan uppercase mt-1">
                          {rec.impact}
                        </span>
                      </div>
                      <div className="text-center border-r border-border-light dark:border-border-dark/40">
                        <span className="block text-[10px] uppercase font-bold text-muted-light dark:text-muted-dark">
                          Difficulty
                        </span>
                        <span
                          className={cn(
                            "inline-block text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full mt-1",
                            getDifficultyStyle(rec.difficulty)
                          )}
                        >
                          {rec.difficulty}
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="block text-[10px] uppercase font-bold text-muted-light dark:text-muted-dark">
                          Gain
                        </span>
                        <span className="block text-xs font-extrabold text-primary-emerald mt-1">
                          {rec.estimatedGain}
                        </span>
                      </div>
                    </div>

                    {/* Explanations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Merchant view */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                          <ShoppingCart size={14} className="text-primary" />
                          <span>Merchant Action (Sales Impact)</span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-light dark:text-muted-dark">
                          {rec.merchantDescription}
                        </p>
                      </div>

                      {/* Developer view */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                          <Wrench size={14} className="text-primary-cyan" />
                          <span>Developer Directive (Liquid / Theme Fix)</span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-light dark:text-muted-dark font-mono bg-white dark:bg-card-dark p-3 rounded-lg border border-border-light dark:border-border-dark/60">
                          {rec.developerDescription}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
