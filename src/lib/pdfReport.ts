import jsPDF from "jspdf";
import type { VerificationReport } from "@/types";
import { SOURCE_TIER_META } from "./models";

/**
 * Generates a branded, multi-section PDF Verification Report client-side.
 * Includes clear Sample Data notice whenever report.dataMode !== "live".
 */
export function downloadVerificationPdf(report: VerificationReport): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed = 48) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(36);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(37, 99, 235);
    doc.text(title.toUpperCase(), margin, y);
    y += 6;
    doc.setDrawColor(219, 234, 254);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addWrappedText = (
    text: string,
    fontSize = 10,
    color: [number, number, number] = [30, 41, 59],
    fontStyle: "normal" | "bold" = "normal",
    indent = 0
  ) => {
    doc.setFont("helvetica", fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    const lineHeight = fontSize * 1.45;
    for (const line of lines) {
      ensureSpace(lineHeight + 4);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }
  };

  // --- Header Banner ---
  doc.setFillColor(11, 15, 25);
  doc.rect(0, 0, pageWidth, 96, "F");
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 96, pageWidth, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.setTextColor(255, 255, 255);
  doc.text("TATHYA CHECK", margin, 40);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text("AI Answer Verification Report  •  AI Gives Answers. Tathya Check Gives Confidence.", margin, 58);

  doc.setFontSize(8.5);
  doc.setTextColor(96, 165, 250);
  doc.text(
    `Report ID: ${report.id}   |   Verified: ${new Date(report.verifiedAt).toLocaleString()}   |   Mode: ${report.dataMode.toUpperCase()}`,
    margin,
    78
  );

  // Score pill on top-right
  const scoreColor: [number, number, number] =
    report.reliabilityScore >= 75
      ? [16, 185, 129]
      : report.reliabilityScore >= 45
      ? [245, 158, 11]
      : [239, 68, 68];

  doc.setFillColor(...scoreColor);
  doc.roundedRect(pageWidth - margin - 92, 22, 92, 54, 8, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text(`${report.reliabilityScore}%`, pageWidth - margin - 46, 51, { align: "center" });
  doc.setFontSize(7.5);
  doc.text("RELIABILITY", pageWidth - margin - 46, 65, { align: "center" });

  y = 122;

  // --- Sample Mode Warning Notice ---
  if (report.dataMode !== "live") {
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(245, 158, 11);
    const noticeLines = doc.splitTextToSize(
      `NOTICE: ${report.dataModeNotice}`,
      contentWidth - 20
    ) as string[];
    const boxHeight = noticeLines.length * 13 + 16;
    doc.roundedRect(margin, y, contentWidth, boxHeight, 5, 5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(146, 64, 14);
    doc.text(noticeLines, margin + 10, y + 17);
    y += boxHeight + 18;
  }

  // --- Summary Strip ---
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, contentWidth, 42, 6, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`AI Model: ${report.modelName}`, margin + 14, y + 18);
  doc.text(`Verdict: ${report.verdictLabel}`, margin + 190, y + 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Supported: ${report.breakdown.supportedCount}   •   Contradicted: ${report.breakdown.contradictedCount}   •   Unverified: ${report.breakdown.unverifiedCount}   •   Sources: ${report.sources.length}`,
    margin + 14,
    y + 33
  );
  y += 62;

  // --- Original Question ---
  addSectionTitle("Original Question");
  addWrappedText(report.question, 10.5, [15, 23, 42], "bold");
  y += 14;

  // --- Original AI Answer ---
  addSectionTitle(`AI-Generated Answer (${report.modelName})`);
  addWrappedText(report.aiAnswer, 9.5, [51, 65, 85]);
  y += 14;

  // --- Final Verification Conclusion ---
  addSectionTitle("Final Verification Conclusion");
  addWrappedText(report.conclusion, 10, [15, 23, 42]);
  y += 16;

  // --- Claim Breakdown ---
  const groups: Array<{
    key: "supported" | "contradicted" | "unverified";
    title: string;
    color: [number, number, number];
  }> = [
    { key: "supported", title: "Supported Claims", color: [5, 150, 105] },
    { key: "contradicted", title: "Contradicted Claims", color: [220, 38, 38] },
    { key: "unverified", title: "Unverified Claims", color: [217, 119, 6] },
  ];

  for (const group of groups) {
    const items = report.claims.filter((c) => c.category === group.key);
    addSectionTitle(`${group.title} (${items.length})`);
    if (items.length === 0) {
      addWrappedText("None identified in this category.", 9.5, [100, 116, 139]);
      y += 10;
      continue;
    }

    for (const [idx, claim] of items.entries()) {
      ensureSpace(46);
      addWrappedText(`${idx + 1}. ${claim.text}`, 9.5, [15, 23, 42], "bold");
      addWrappedText(
        `Confidence: ${claim.confidence}%  —  ${claim.reasoning}`,
        8.5,
        group.color,
        "normal",
        12
      );
      if (claim.contradictionNote) {
        addWrappedText(`Conflict Note: ${claim.contradictionNote}`, 8.5, [185, 28, 28], "normal", 12);
      }
      y += 8;
    }
    y += 6;
  }

  // --- Trusted Sources ---
  addSectionTitle(`Trusted Source References (${report.sources.length})`);
  if (report.sources.length === 0) {
    addWrappedText(
      "No external sources were retrieved (live search API not configured). No fabricated URLs were generated.",
      9.5,
      [100, 116, 139]
    );
  } else {
    for (const [idx, src] of report.sources.entries()) {
      ensureSpace(58);
      const tierLabel = SOURCE_TIER_META[src.tier].label;
      addWrappedText(
        `${idx + 1}. ${src.name}  [${tierLabel}]${src.publishedDate ? `  •  ${src.publishedDate}` : ""}`,
        9.5,
        [15, 23, 42],
        "bold"
      );
      addWrappedText(src.url, 8.5, [37, 99, 235], "normal", 12);
      addWrappedText(src.excerpt, 8.5, [71, 85, 105], "normal", 12);
      y += 9;
    }
  }

  // --- Footer on every page ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Tathya Check – AI Answer Verification Platform  •  Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 20,
      { align: "center" }
    );
  }

  const safeSlug = report.question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 36);
  doc.save(`tathya-check-report-${safeSlug || report.id}.pdf`);
}
