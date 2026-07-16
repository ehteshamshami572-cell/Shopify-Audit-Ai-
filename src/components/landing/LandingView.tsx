"use client";

import React, { useState } from "react";
import { Sparkles, ArrowRight, Zap, Target, Search, Shield, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface LandingViewProps {
  onStartAudit: (url: string) => void;
}

export function LandingView({ onStartAudit }: LandingViewProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url) {
      setError("Please enter your store URL");
      return;
    }

    // Basic URL check
    const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    if (!pattern.test(url)) {
      setError("Please enter a valid website URL");
      return;
    }

    onStartAudit(url);
  };

  const features = [
    {
      title: "Core Performance Audit",
      desc: "Identify render-blocking stylesheets, complex HTML DOM weights, and custom font assets.",
      icon: Zap,
    },
    {
      title: "Conversion (CRO) Tuning",
      desc: "Locate gaps in variant pickers, shipping policies, quick add elements, and trust factors.",
      icon: Target,
    },
    {
      title: "SEO Optimization",
      desc: "Scan descriptions, H1 header nodes, XML schemas, and missing alternate description tags.",
      icon: Search,
    },
    {
      title: "Accessibility Standards",
      desc: "Assert Aria-label elements, keyboard focuses, and structural contrast layouts.",
      icon: Shield,
    },
  ];

  const faqs = [
    {
      q: "Do I need admin access to run an audit?",
      a: "No. Shopify Audit AI runs entirely on public store URLs using browser simulation. You don't need any password, OAuth token, or admin permissions.",
    },
    {
      q: "How long does a storefront audit take?",
      a: "It takes about 10 to 15 seconds. The system crawls your homepage, fetches resources, runs the rule engine, and compiles your dashboard report immediately.",
    },
    {
      q: "What guidelines does the scorer follow?",
      a: "Our weighted formulas score items against industry standards, including PageSpeed benchmarks, WCAG 2.1 Accessibility guidelines, and Shopify Dawn structural best practices.",
    },
  ];

  return (
    <div className="min-h-screen bg-background-dark text-foreground-dark flex flex-col selection:bg-primary/30 selection:text-white">
      {/* Navigation Header */}
      <header className="border-b border-border-dark bg-background-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-primary-cyan flex items-center justify-center shadow-lg shadow-primary/20">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="font-extrabold tracking-tight text-white text-lg">
              Shopify Audit AI
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-muted-dark hover:text-white cursor-pointer transition-colors">
              Pricing
            </span>
            <span className="text-xs font-bold text-muted-dark hover:text-white cursor-pointer transition-colors">
              Docs
            </span>
            <button className="px-4 py-1.5 rounded-lg bg-white text-black hover:bg-slate-200 text-xs font-extrabold transition-all shadow-md">
              Start Free
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 md:py-32 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary-cyan/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-extrabold tracking-wide uppercase">
            <Sparkles size={12} />
            <span>AI-Powered Storefront Auditing</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Analyze Your Shopify Store <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary-cyan to-primary-emerald">
              In Minutes
            </span>
          </h1>

          <p className="text-sm md:text-lg text-muted-dark max-w-xl mx-auto leading-relaxed">
            Discover performance bottlenecks, CRO opportunities, SEO issues, and accessibility problems using real-time automated browser auditing.
          </p>

          {/* Large URL Input */}
          <form onSubmit={handleSubmit} className="max-w-xl mx-auto mt-10">
            <div className="p-1.5 rounded-2xl border border-border-dark bg-black/60 backdrop-blur-md flex flex-col sm:flex-row items-stretch gap-2 shadow-2xl">
              <div className="flex-1 flex items-center gap-2 px-3 min-h-[48px]">
                <Search size={18} className="text-muted-dark" />
                <input
                  type="text"
                  placeholder="enter-store-url.myshopify.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="bg-transparent border-none text-white placeholder-slate-500 outline-none text-sm w-full font-medium"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.01]"
              >
                <span>Analyze Store</span>
                <ArrowRight size={14} />
              </button>
            </div>
            {error && (
              <p className="text-xs text-primary-rose font-bold text-left mt-2 flex items-center gap-1.5 px-2">
                <AlertTriangle size={12} />
                <span>{error}</span>
              </p>
            )}
          </form>

          {/* Simple Trust Banner */}
          <div className="flex items-center justify-center gap-6 pt-10 text-[10px] uppercase tracking-widest font-extrabold text-slate-500">
            <span>No Admin Access Needed</span>
            <span>•</span>
            <span>PDF Export Enabled</span>
            <span>•</span>
            <span>100% Secure</span>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="py-24 border-t border-border-dark bg-black/30 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Complete Storefront Diagnosis
            </h2>
            <p className="text-xs md:text-sm text-muted-dark">
              Our analyzer inspects 10 separate resource layers to return clear, non-technical details and direct developer instructions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl border border-border-dark bg-card-dark transition-all duration-300 hover:border-primary/40 hover:-translate-y-1 group"
                >
                  <div className="p-3 rounded-xl bg-primary/10 text-primary w-fit mb-4 group-hover:scale-110 transition-transform">
                    <Icon size={18} />
                  </div>
                  <h4 className="font-bold text-sm text-white mb-2">{feat.title}</h4>
                  <p className="text-xs leading-relaxed text-muted-dark">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 border-t border-border-dark bg-background-dark">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                How Shopify Audit AI <br />Inspects Your Store
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="h-6 w-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    1
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-white">Target Crawl</h5>
                    <p className="text-xs text-muted-dark mt-1">
                      Our system simulates a visitor browser and pulls down critical markup, styles, scripts, and media resources.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="h-6 w-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    2
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-white">Analyzers Evaluation</h5>
                    <p className="text-xs text-muted-dark mt-1">
                      We pass the captured DOM to 10 independent evaluation routines checking sizes, tags, layouts, and app plugins.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="h-6 w-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    3
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-white">Deductions and Scoring</h5>
                    <p className="text-xs text-muted-dark mt-1">
                      The rule engine matches issues, reduces points accordingly, compiles recommendations, and exports a styled PDF report.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonials or static FAQ */}
            <div className="p-6 rounded-2xl border border-border-dark bg-card-dark space-y-6">
              <h4 className="font-bold text-sm text-white border-b border-border-dark pb-3">
                Frequently Asked Questions
              </h4>
              <div className="space-y-4 divide-y divide-border-dark">
                {faqs.map((faq, i) => (
                  <div key={i} className={cn("pt-4 first:pt-0")}>
                    <h5 className="font-bold text-xs text-white">{faq.q}</h5>
                    <p className="text-xs text-muted-dark mt-1.5 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-dark py-8 bg-black/40 text-center text-xs text-muted-dark mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} Shopify Audit AI. All rights reserved.</span>
          <div className="flex gap-4">
            <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Contact Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
