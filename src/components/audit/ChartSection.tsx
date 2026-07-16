"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { AuditReport } from "@/core/types/audit";

interface ChartSectionProps {
  report: AuditReport;
}

export function ChartSection({ report }: ChartSectionProps) {
  const { scores, issues, rawAnalysis } = report;

  // 1. Prepare Category Scores Data
  const scoresData = [
    { name: "Perf", score: scores.performance, fill: "#8B5CF6" },
    { name: "CRO", score: scores.cro, fill: "#06B6D4" },
    { name: "SEO", score: scores.seo, fill: "#10B981" },
    { name: "A11y", score: scores.accessibility, fill: "#F59E0B" },
    { name: "Shopify", score: scores.shopify, fill: "#F43F5E" },
  ];

  // 2. Prepare Severity Distribution
  const highCount = issues.filter((i) => i.severity === "high").length;
  const medCount = issues.filter((i) => i.severity === "medium").length;
  const lowCount = issues.filter((i) => i.severity === "low").length;

  const severityData = [
    { name: "High Priority", value: highCount, color: "#F43F5E" },
    { name: "Medium Priority", value: medCount, color: "#F59E0B" },
    { name: "Low Priority", value: lowCount, color: "#06B6D4" },
  ].filter((item) => item.value > 0);

  // 3. Prepare Payload Size Breakdown (KB)
  const htmlSize = Buffer.byteLength(report.rawAnalysis.seoAnalysis.title || "", "utf8") + 50000; // estimated HTML base
  const jsSize = rawAnalysis.jsAnalysis.totalSize;
  const cssSize = rawAnalysis.cssAnalysis.totalSize;
  const imageSize = rawAnalysis.imageAnalysis.images.length * 75000; // estimated default image payload
  const fontSize = rawAnalysis.fontAnalysis.totalFonts * 30000; // estimated font sizes

  const payloadData = [
    { name: "HTML", size: Math.round(htmlSize / 1024), fill: "#10B981" },
    { name: "JS", size: Math.round(jsSize / 1024), fill: "#8B5CF6" },
    { name: "CSS", size: Math.round(cssSize / 1024), fill: "#06B6D4" },
    { name: "Fonts", size: Math.round(fontSize / 1024), fill: "#F59E0B" },
    { name: "Images", size: Math.round(imageSize / 1024), fill: "#F43F5E" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Category Scores Chart */}
      <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark">
        <h4 className="font-bold text-sm text-slate-950 dark:text-white mb-6 uppercase tracking-wider">
          Category Scores
        </h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoresData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0D0D12", border: "1px solid #1E293B", borderRadius: "8px" }}
                labelStyle={{ color: "#FFF" }}
                itemStyle={{ color: "#8B5CF6" }}
              />
              <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Severity Distribution Pie */}
      <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark">
        <h4 className="font-bold text-sm text-slate-950 dark:text-white mb-6 uppercase tracking-wider">
          Issues By Severity
        </h4>
        <div className="h-64 flex flex-col justify-center">
          {severityData.length === 0 ? (
            <div className="text-center text-xs text-muted-light dark:text-muted-dark">
              No active issues to display!
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0D0D12", border: "1px solid #1E293B", borderRadius: "8px" }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" fontSize={12} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Payload Weights */}
      <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark">
        <h4 className="font-bold text-sm text-slate-950 dark:text-white mb-6 uppercase tracking-wider">
          Asset Weight (KB)
        </h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={payloadData} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0D0D12", border: "1px solid #1E293B", borderRadius: "8px" }}
                labelStyle={{ color: "#FFF" }}
              />
              <Bar dataKey="size" radius={[0, 4, 4, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
