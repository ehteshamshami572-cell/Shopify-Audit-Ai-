"use client";

import React from "react";
import { Sparkles, BarChart2, CheckSquare, Layers, FileText, ArrowLeft, Sun, Moon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  storeUrl: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onBack: () => void;
  onDownloadPdf: () => void;
  isDownloadingPdf: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

export function Sidebar({
  storeUrl,
  activeTab,
  setActiveTab,
  onBack,
  onDownloadPdf,
  isDownloadingPdf,
  theme,
  toggleTheme,
}: SidebarProps) {
  const menuItems = [
    { id: "overview", label: "Overview", icon: BarChart2 },
    { id: "reports", label: "Recommendations", icon: CheckSquare },
    { id: "pages", label: "Discovered Pages", icon: Layers },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark flex flex-col justify-between p-6">
      <div className="space-y-8">
        {/* Back navigation */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-bold text-muted-light dark:text-muted-dark hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Audit New Store</span>
        </button>

        {/* Branding & audited domain */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-primary to-primary-cyan flex items-center justify-center">
              <Sparkles size={12} className="text-white" />
            </div>
            <span className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight">
              Audit Dashboard
            </span>
          </div>
          <p className="text-[11px] font-bold text-primary truncate max-w-full" title={storeUrl}>
            {storeUrl.replace(/^https?:\/\//i, "")}
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all",
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/10"
                    : "text-muted-light dark:text-muted-dark hover:bg-slate-100 dark:hover:bg-border-dark hover:text-slate-900 dark:hover:text-white"
                )}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer controls inside sidebar */}
      <div className="mt-8 pt-6 border-t border-border-light dark:border-border-dark space-y-3.5">
        {/* PDF Download Trigger */}
        <button
          onClick={onDownloadPdf}
          disabled={isDownloadingPdf}
          className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black hover:opacity-90 disabled:opacity-50 text-xs font-extrabold flex items-center justify-center gap-2 transition-all shadow-md"
        >
          {isDownloadingPdf ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <FileText size={14} />
          )}
          <span>{isDownloadingPdf ? "Generating..." : "Download PDF"}</span>
        </button>

        {/* Theme Toggle & info */}
        <div className="flex items-center justify-between text-[11px] text-muted-light dark:text-muted-dark">
          <span className="font-medium">Theme: {theme.toUpperCase()}</span>
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-border-dark text-slate-800 dark:text-slate-200 transition-colors"
            title="Toggle theme mode"
          >
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
