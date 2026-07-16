import { NextRequest, NextResponse } from "next/server";
import { PdfGenerator } from "@/services/pdf/PdfGenerator";
import { AuditReport } from "@/core/types/audit";

export async function POST(req: NextRequest) {
  try {
    const report: AuditReport = await req.json();

    if (!report || !report.storeUrl) {
      return NextResponse.json({ error: "Invalid audit report data" }, { status: 400 });
    }

    const pdfBuffer = await PdfGenerator.generate(report);

    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", `attachment; filename="shopify-audit-${report.storeUrl.replace(/^https?:\/\//, "").replace(/\//g, "-")}.pdf"`);

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error("PDF generation handler error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate PDF report" },
      { status: 500 }
    );
  }
}
