"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { LandingView } from "@/components/landing/LandingView";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { ScoreCards } from "@/components/audit/ScoreCards";
import { ChartSection } from "@/components/audit/ChartSection";
import { RecommendationsList } from "@/components/audit/RecommendationsList";
import { PagesTable } from "@/components/audit/PagesTable";
import { AuditReport } from "@/core/types/audit";
import { Loader2, Sparkles, CheckCircle2, AlertCircle, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewState = "landing" | "loading" | "dashboard";

export default function MainPage() {
  const { theme, toggleTheme, isDark } = useTheme();
  const [viewState, setViewState] = useState<ViewState>("landing");
  const [storeUrl, setStoreUrl] = useState("");
  const [report, setReport] = useState<AuditReport | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Loading phase steps
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingSteps = [
    "Establishing browser socket connection to Shopify storefront...",
    "Scanning templates and extracting DOM nodes...",
    "Running independent analyzers for scripts, images, and fonts...",
    "Evaluating compliance rules and calculating final scoring weights...",
  ];

  // PDF download progress
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Error state
  const [auditError, setAuditError] = useState("");

  // Loading animation loops
  useEffect(() => {
    if (viewState !== "loading") return;

    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [viewState]);

  // Start the audit job
  const handleStartAudit = async (targetUrl: string) => {
    setStoreUrl(targetUrl);
    setViewState("loading");
    setLoadingStep(0);
    setAuditError("");

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server returned error (${res.status})`);
      }

      const completedReport: AuditReport = await res.json();
      setReport(completedReport);
      setViewState("dashboard");
      setActiveTab("overview");
    } catch (err: any) {
      console.error(err);
      setAuditError(err?.message || "Storefront audit connection failed. Please check the URL.");
      setViewState("landing");
    }
  };

  // Download PDF
  const handleDownloadPdf = async () => {
    if (!report) return;
    setIsDownloadingPdf(true);

    try {
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });

      if (!res.ok) throw new Error("Failed to compile PDF report.");

      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", `shopify-audit-${report.storeUrl.replace(/^https?:\/\//i, "").replace(/\//g, "-")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("PDF download error:", err);
      alert("Failed to download PDF report. Please try again.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const getOverallScoreColor = (score: number) => {
    if (score >= 80) return "text-primary-emerald bg-primary-emerald/10 border-primary-emerald/20";
    if (score >= 50) return "text-primary-amber bg-primary-amber/10 border-primary-amber/20";
    return "text-primary-rose bg-primary-rose/10 border-primary-rose/20";
  };

  // RENDER LANDING VIEW
  if (viewState === "landing") {
    return (
      <div className={cn(isDark ? "dark" : "light")}>
        <LandingView onStartAudit={handleStartAudit} />
        {auditError && (
          <div className="fixed bottom-6 right-6 p-4 rounded-xl border border-primary-rose/20 bg-primary-rose/10 backdrop-blur-md text-primary-rose max-w-sm flex items-start gap-3 z-50 animate-bounce">
            <AlertCircle className="shrink-0 mt-0.5" size={16} />
            <div>
              <h5 className="font-bold text-xs">Audit Connection Failed</h5>
              <p className="text-[11px] font-medium leading-relaxed mt-0.5">{auditError}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // RENDER LOADING VIEW
  if (viewState === "loading") {
    return (
      <div className={cn("min-h-screen flex flex-col items-center justify-center bg-[#050507] text-white p-6 relative overflow-hidden", isDark ? "dark" : "light")}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] bg-primary-cyan/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-md w-full text-center space-y-8 relative z-10">
          {/* Main spinner */}
          <div className="relative h-20 w-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-[3px] border-primary/20" />
            <div className="absolute inset-0 rounded-full border-[3px] border-t-primary border-r-primary-cyan animate-spin" />
            <div className="absolute inset-2 bg-[#050507] rounded-full flex items-center justify-center">
              <Sparkles size={20} className="text-primary animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-extrabold text-lg tracking-tight text-white truncate max-w-full">
              Auditing {storeUrl.replace(/^https?:\/\//i, "")}...
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Please wait. Do not close this browser window.</p>
          </div>

          {/* Steps checklist */}
          <div className="p-5 rounded-2xl border border-border-dark bg-card-dark text-left space-y-3">
            {loadingSteps.map((step, idx) => {
              const isDone = loadingStep > idx;
              const isCurrent = loadingStep === idx;
              return (
                <div
                  key={idx}
                  className={cn(
                    "flex items-start gap-3 transition-opacity duration-300 text-xs",
                    isDone ? "opacity-100 font-bold" : isCurrent ? "opacity-100 font-bold" : "opacity-40"
                  )}
                >
                  {isDone ? (
                    <CheckCircle2 size={15} className="text-primary-emerald mt-0.5 shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 size={15} className="text-primary animate-spin mt-0.5 shrink-0" />
                  ) : (
                    <div className="h-3.5 w-3.5 rounded-full border border-slate-600 mt-1 shrink-0" />
                  )}
                  <span className={cn(isCurrent ? "text-primary-cyan" : isDone ? "text-slate-300" : "text-slate-500")}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // RENDER COMPLETED DASHBOARD VIEW
  if (viewState === "dashboard" && report) {
    // Extract top issues (High severity)
    const highIssues = report.issues.filter((i) => i.severity === "high");

    return (
      <div className={cn("min-h-screen flex flex-col lg:flex-row bg-background-light dark:bg-background-dark text-foreground-light dark:text-foreground-dark transition-colors duration-300", isDark ? "dark" : "light")}>
        {/* Responsive Sidebar */}
        <Sidebar
          storeUrl={report.storeUrl}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onBack={() => setViewState("landing")}
          onDownloadPdf={handleDownloadPdf}
          isDownloadingPdf={isDownloadingPdf}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        {/* Main Dashboard Panel */}
        <main className="flex-1 p-6 lg:p-10 space-y-8 overflow-y-auto max-h-screen">
          {/* Header section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border-light dark:border-border-dark/60">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary">
                Storefront Report
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
                {report.storeUrl.replace(/^https?:\/\//i, "")}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-muted-light dark:text-muted-dark">
                Audit Status:
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 font-extrabold text-[10px] uppercase border border-emerald-500/20">
                Completed
              </span>
            </div>
          </div>

          {/* Overview Tab Content */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-fadeIn">
              {/* Score summary block */}
              <div className="p-6 md:p-8 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                {/* Score badge details */}
                <div className="space-y-4 max-w-lg text-center md:text-left">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] font-extrabold uppercase">
                    <Sparkles size={11} />
                    <span>Calculated Score card</span>
                  </span>
                  <h3 className="text-xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Your Store Overall Health
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-light dark:text-muted-dark">
                    Our scanner calculated this score by cross-referencing audit issues with standard weights. We recommend resolving High Priority issues first to boost conversions immediately.
                  </p>
                </div>

                {/* Circular Score ring */}
                <div className="flex flex-col items-center gap-2">
                  <div className={cn("p-6 rounded-3xl border flex items-center justify-center", getOverallScoreColor(report.scores.overall))}>
                    <div className="text-center">
                      <span className="block text-4xl md:text-5xl font-black tracking-tighter">
                        {report.scores.overall}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wider font-extrabold opacity-80 mt-1">
                        Overall Score
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid cards for categories */}
              <ScoreCards scores={report.scores} />

              {/* Recharts Analytics Section */}
              <ChartSection report={report} />

              {/* High severity priority alerts */}
              <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark space-y-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="text-primary-rose" size={18} />
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                    High Priority Fixes Required ({highIssues.length})
                  </h4>
                </div>

                {highIssues.length === 0 ? (
                  <p className="text-xs text-primary-emerald font-bold">
                    No critical issues detected! Your storefront conforms to best practice guidelines.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {highIssues.map((issue) => (
                      <div
                        key={issue.id}
                        onClick={() => setActiveTab("reports")}
                        className="p-4 rounded-xl border border-primary-rose/20 bg-primary-rose/5 hover:border-primary-rose/40 cursor-pointer transition-all duration-200"
                      >
                        <h5 className="font-bold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary-rose shrink-0" />
                          <span>{issue.title}</span>
                        </h5>
                        <p className="text-[11px] text-muted-light dark:text-muted-dark mt-1 leading-relaxed">
                          {issue.description}
                        </p>
                        <div className="flex items-center gap-1 text-[10px] text-primary font-bold mt-3">
                          <span>Review recommendation</span>
                          <ArrowUpRight size={10} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recommendations / Reports Tab */}
          {activeTab === "reports" && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recommendations Feed</h3>
                <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
                  Read structural guidelines to optimize your storefront conversion funnel.
                </p>
              </div>
              <RecommendationsList recommendations={report.recommendations} />
            </div>
          )}

          {/* Discovered Pages Tab */}
          {activeTab === "pages" && (
            <div className="animate-fadeIn">
              <PagesTable pages={report.pages} />
            </div>
          )}
        </main>
      </div>
    );
  }

  return null;
}
