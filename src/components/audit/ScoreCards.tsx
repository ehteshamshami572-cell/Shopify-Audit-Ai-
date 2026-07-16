"use client";

import React from "react";
import { ProgressRing } from "../ui/ProgressRing";
import { Zap, ShieldAlert, Sparkles, Accessibility, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScoreCardsProps {
  scores: {
    performance: number;
    seo: number;
    accessibility: number;
    cro: number;
    shopify: number;
  };
}

export function ScoreCards({ scores }: ScoreCardsProps) {
  const cards = [
    {
      title: "Performance",
      score: scores.performance,
      desc: "Speed index, asset sizes, and thread blocks.",
      icon: Zap,
      color: "text-violet-500 bg-violet-500/10",
    },
    {
      title: "Conversion (CRO)",
      score: scores.cro,
      desc: "Sales triggers, CTAs, newsletter forms.",
      icon: Sparkles,
      color: "text-cyan-500 bg-cyan-500/10",
    },
    {
      title: "Search Engine (SEO)",
      score: scores.seo,
      desc: "Tags, schemas, header tags, search index.",
      icon: Eye,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      title: "Accessibility",
      score: scores.accessibility,
      desc: "Alt attributes, labels, ARIA controls.",
      icon: Accessibility,
      color: "text-amber-500 bg-amber-500/10",
    },
    {
      title: "Shopify Best Practices",
      score: scores.shopify,
      desc: "Theme containers, apps integration, grids.",
      icon: ShieldAlert,
      color: "text-rose-500 bg-rose-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="flex flex-col items-center justify-between p-6 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark transition-all duration-300 hover:scale-[1.02] hover:border-primary/30"
          >
            <div className="flex items-center justify-between w-full mb-4">
              <div className={cn("p-2 rounded-xl", card.color)}>
                <Icon size={18} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-light dark:text-muted-dark bg-slate-100 dark:bg-border-dark px-2.5 py-1 rounded-full">
                Metric
              </span>
            </div>

            <ProgressRing score={card.score} size={88} strokeWidth={8} className="my-2" />

            <div className="text-center mt-4">
              <h4 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
                {card.title}
              </h4>
              <p className="text-[11px] text-muted-light dark:text-muted-dark mt-1 leading-relaxed">
                {card.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
