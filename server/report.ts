import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import { z } from "zod";
import type { CareerPath, Roadmap } from "../shared/career";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 44;
const CONTENT_W = PAGE_W - M * 2;
const BOTTOM = PAGE_H - 56;

const C = {
  ink: "#1D1A3C",
  muted: "#6A6690",
  indigo: "#5B5BD6",
  deep: "#3E3AAE",
  lavender: "#A78BFA",
  border: "#E5E1F7",
  soft: "#F7F6FF",
  mint: "#1F8A6B",
  mintSoft: "#E9F8F2",
  amber: "#B07B18",
  amberSoft: "#FFF8EA",
};

// ---------------------------------------------------------------------------
// Input contract
// ---------------------------------------------------------------------------

const milestoneSchema = z.object({
  id: z.string().max(120),
  title: z.string().max(300),
  detail: z.string().max(800),
  type: z.string().max(40),
  duration: z.string().max(80),
  resource: z.string().max(200),
});

const reportSchema = z.object({
  name: z.string().max(60).default(""),
  path: z.object({
    title: z.string().max(160),
    tagline: z.string().max(400),
    category: z.string().max(80),
    isEmerging: z.boolean(),
    fitScore: z.number(),
    why: z.string().max(2000),
    whyPoints: z
      .array(z.object({ answer: z.string().max(400), link: z.string().max(800) }))
      .max(6),
    stream: z.object({
      name: z.string().max(160),
      subjects: z.string().max(500),
      note: z.string().max(600),
    }),
    skills: z.array(z.string().max(160)).max(12),
    salary: z.string().max(300),
    growth: z.string().max(800),
    dayInLife: z.string().max(800),
  }),
  roadmap: z.object({
    pathTitle: z.string().max(160),
    overview: z.string().max(2000),
    phases: z
      .array(
        z.object({
          id: z.string().max(120),
          title: z.string().max(160),
          timeframe: z.string().max(120),
          horizon: z.enum(["short", "long"]),
          summary: z.string().max(800),
          milestones: z.array(milestoneSchema).max(12),
        })
      )
      .min(1)
      .max(8),
    alternatives: z
      .array(
        z.object({
          title: z.string().max(160),
          why: z.string().max(800),
          stream: z.string().max(300),
        })
      )
      .max(6),
    encouragement: z.string().max(600),
  }),
  completed: z.array(z.string().max(200)).max(500),
});

export type ReportInput = z.infer<typeof reportSchema>;
type ReportMilestone = ReportInput["roadmap"]["phases"][number]["milestones"][number];

export const reportPayloadSchema = reportSchema;

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

function resolveFont(name: string): string | null {
  const candidates = [
    path.join(process.cwd(), "server", "assets", "fonts", name),
    path.join(process.cwd(), "assets", "fonts", name),
    path.join(import.meta.dirname, "..", "server", "assets", "fonts", name),
    path.join(import.meta.dirname, "..", "assets", "fonts", name),
    path.join("/usr/share/fonts/truetype/noto", name),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch {
      // keep looking
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------

function drawStar(
  doc: PDFKit.PDFDocument,
  cx: number,
  cy: number,
  R: number,
  r: number
) {
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? R : r;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) doc.moveTo(x, y);
    else doc.lineTo(x, y);
  }
  doc.closePath().fill();
}

function drawCheck(doc: PDFKit.PDFDocument, x: number, y: number, size: number) {
  doc
    .moveTo(x + size * 0.22, y + size * 0.52)
    .lineTo(x + size * 0.42, y + size * 0.72)
    .lineTo(x + size * 0.8, y + size * 0.28)
    .lineWidth(1.6)
    .lineCap("round")
    .lineJoin("round")
    .strokeColor("#FFFFFF")
    .stroke();
}

function pill(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  label: string,
  bg: string,
  fg: string,
  font: string
) {
  doc.font(font).fontSize(7.5);
  const w = doc.widthOfString(label.toUpperCase()) + 16;
  doc.roundedRect(x, y, w, 17, 8.5).fill(bg);
  doc.fillColor(fg).text(label.toUpperCase(), x + 8, y + 5, { lineBreak: false });
  return w;
}

function slug(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "student"
  );
}

export function reportFilename(input: ReportInput) {
  return `CareerOS-Roadmap-${slug(input.name || input.path.title)}.pdf`;
}

// ---------------------------------------------------------------------------
// Report builder
// ---------------------------------------------------------------------------

class Report {
  doc: PDFKit.PDFDocument;
  y = 0;
  private bodyFont = "body";
  private boldFont = "bold";
  private hasUnicodeFont = false;

  constructor(private input: ReportInput) {
    this.doc = new PDFDocument({
      size: "A4",
      margins: { top: 0, bottom: 0, left: 0, right: 0 },
      bufferPages: true,
      info: {
        Title: `CareerOS Roadmap — ${input.path.title}`,
        Author: "CareerOS",
        Subject: "Personal career roadmap after Class 10",
      },
    });

    const regular = resolveFont("NotoSans-Regular.ttf");
    const bold = resolveFont("NotoSans-Bold.ttf");
    if (regular && bold) {
      this.doc.registerFont("body", regular);
      this.doc.registerFont("bold", bold);
      this.hasUnicodeFont = true;
    } else {
      this.doc.registerFont("body", "Helvetica");
      this.doc.registerFont("bold", "Helvetica-Bold");
    }
  }

  private clean(value: string): string {
    return this.hasUnicodeFont ? value : value.replace(/₹/g, "Rs ");
  }

  private h(text: string, font: string, size: number, width = CONTENT_W, gap = 2) {
    return this.doc
      .font(font)
      .fontSize(size)
      .heightOfString(this.clean(text), { width, lineGap: gap });
  }

  private ensure(height: number) {
    if (this.y + height > BOTTOM) this.newPage();
  }

  newPage() {
    this.doc.addPage();
    this.y = 58;
    this.doc
      .fillColor(C.muted)
      .font(this.boldFont)
      .fontSize(7.5)
      .text("CAREEROS · PERSONAL ROADMAP", M, 26, { characterSpacing: 1.2 });
    this.doc
      .fillColor(C.ink)
      .font(this.boldFont)
      .fontSize(9)
      .text(this.clean(this.input.path.title), M, 38, { width: CONTENT_W - 140 });
    this.doc
      .moveTo(M, 52)
      .lineTo(PAGE_W - M, 52)
      .lineWidth(0.8)
      .strokeColor(C.border)
      .stroke();
  }

  // -- cover ---------------------------------------------------------------
  cover() {
    const gradient = this.doc.linearGradient(0, 0, PAGE_W, 180);
    gradient.stop(0, C.deep).stop(0.6, C.indigo).stop(1, "#8B7CF6");
    this.doc.rect(0, 0, PAGE_W, 176).fill(gradient);

    this.doc.fillColor("#FFFFFF").opacity(0.95);
    drawStar(this.doc, 54, 44, 9, 2.6);
    this.doc.opacity(1);

    this.doc
      .fillColor("#FFFFFF")
      .font(this.boldFont)
      .fontSize(11)
      .text("CAREEROS", 70, 37, { characterSpacing: 2.4 });

    this.doc.font(this.boldFont).fontSize(27).text("Your career roadmap", M, 66, {
      width: CONTENT_W - 150,
    });
    this.doc
      .font(this.bodyFont)
      .fontSize(11)
      .opacity(0.9)
      .text(
        `Prepared for ${this.clean(this.input.name || "you")} · just after Class 10`,
        M,
        106,
        { width: CONTENT_W - 150 }
      )
      .opacity(1);

    const generated = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    this.doc
      .font(this.bodyFont)
      .fontSize(9)
      .opacity(0.8)
      .text(generated, PAGE_W - M - 180, 70, { width: 180, align: "right" })
      .opacity(1);
    this.doc
      .font(this.boldFont)
      .fontSize(8)
      .opacity(0.8)
      .text("GENERATED BY GEMINI", PAGE_W - M - 180, 88, { width: 180, align: "right" })
      .opacity(1);

    // path summary card overlapping the band
    const x = M;
    const w = CONTENT_W;
    const pad = 18;
    const titleH = this.h(this.input.path.title, this.boldFont, 18, w - pad * 2 - 120);
    const taglineH = this.h(this.input.path.tagline, this.bodyFont, 9.8, w - pad * 2);
    const cardH = pad + 22 + titleH + 4 + taglineH + pad;
    const top = 146;

    this.doc.roundedRect(x, top, w, cardH, 14).fillAndStroke("#FFFFFF", C.border);

    let py = top + pad;
    let px = x + pad;
    px += pill(this.doc, px, py, this.input.path.category || "Career path", "#ECE9FF", C.indigo, this.boldFont) + 6;
    if (this.input.path.isEmerging) {
      pill(this.doc, px, py, "Emerging field", "#F1ECFF", "#7A5AF8", this.boldFont);
    }
    const score = Math.round(this.input.path.fitScore);
    this.doc.font(this.boldFont).fontSize(20).fillColor(C.indigo);
    this.doc.text(`${score}%`, x + w - pad - 90, py - 6, { width: 90, align: "right" });
    this.doc.font(this.bodyFont).fontSize(7).fillColor(C.muted);
    this.doc.text("MATCH", x + w - pad - 90, py + 16, { width: 90, align: "right" });

    py += 26;
    this.doc.font(this.boldFont).fontSize(18).fillColor(C.ink);
    this.doc.text(this.clean(this.input.path.title), px, py, { width: w - pad * 2 - 110 });
    py += titleH + 4;
    this.doc.font(this.bodyFont).fontSize(9.8).fillColor(C.muted);
    this.doc.text(this.clean(this.input.path.tagline), px, py, { width: w - pad * 2 });

    this.y = top + cardH + 18;
  }

  // -- text panels ---------------------------------------------------------
  sectionTitle(title: string, hint?: string, minAfter = 60) {
    this.ensure(38 + minAfter);
    this.y += 4;
    this.doc.fillColor(C.indigo);
    drawStar(this.doc, M + 5, this.y + 7, 5, 1.5);
    this.doc
      .font(this.boldFont)
      .fontSize(13)
      .fillColor(C.ink)
      .text(this.clean(title), M + 16, this.y, { width: CONTENT_W - 16 });
    if (hint) {
      this.doc
        .font(this.bodyFont)
        .fontSize(8.5)
        .fillColor(C.muted)
        .text(this.clean(hint), M + 16, this.y + 19, { width: CONTENT_W - 16 });
      this.y += 34;
    } else {
      this.y += 24;
    }
  }

  paragraph(text: string, size = 9.6, color = C.ink) {
    const height = this.h(text, this.bodyFont, size, CONTENT_W, 2.6);
    this.ensure(height + 6);
    this.doc.font(this.bodyFont).fontSize(size).fillColor(color);
    this.doc.text(this.clean(text), M, this.y, { width: CONTENT_W, lineGap: 2.6 });
    this.y += height + 6;
  }

  whyPanel() {
    const pad = 14;
    const innerW = CONTENT_W - pad * 2 - 6;
    const whyH = this.h(this.input.path.why, this.bodyFont, 9.8, innerW, 2.8);
    const points = this.input.path.whyPoints.slice(0, 3).map(point => ({
      point,
      answerH: this.h(`You said “${point.answer}”`, this.boldFont, 8.6, innerW, 2),
      linkH: this.h(point.link, this.bodyFont, 8.8, innerW, 2),
    }));
    const pointsH = points.reduce((sum, item) => sum + item.answerH + 1 + item.linkH + 7, 0);
    const total = pad * 2 + whyH + (points.length ? 12 : 0) + pointsH;

    this.ensure(total);
    const top = this.y;
    this.doc.roundedRect(M, top, CONTENT_W, total, 12).fill(C.soft);
    this.doc.rect(M, top, 4, total).fill(C.lavender);

    let y = top + pad;
    this.doc.font(this.bodyFont).fontSize(9.8).fillColor(C.ink);
    this.doc.text(this.clean(this.input.path.why), M + pad + 6, y, { width: innerW, lineGap: 2.8 });
    y += whyH + 12;

    points.forEach(({ point, answerH, linkH }) => {
      this.doc.font(this.boldFont).fontSize(8.6).fillColor(C.indigo);
      this.doc.text(this.clean(`You said “${point.answer}”`), M + pad + 6, y, { width: innerW });
      y += answerH + 1;
      this.doc.font(this.bodyFont).fontSize(8.8).fillColor(C.muted);
      this.doc.text(this.clean(point.link), M + pad + 6, y, { width: innerW, lineGap: 2 });
      y += linkH + 7;
    });

    this.y = top + total + 14;
  }

  streamPanel() {
    const pad = 14;
    const innerW = CONTENT_W - pad * 2;
    const titleH = 12;
    const nameH = this.h(this.input.path.stream.name, this.boldFont, 13, innerW);
    const subjectsH = this.h(this.input.path.stream.subjects, this.bodyFont, 9.2, innerW, 2);
    const noteH = this.h(this.input.path.stream.note, this.bodyFont, 8.4, innerW, 2);
    const height = pad * 2 + titleH + nameH + 3 + subjectsH + 3 + noteH;

    this.ensure(height);
    const top = this.y;
    this.doc.roundedRect(M, top, CONTENT_W, height, 12).fillAndStroke("#FFFFFF", "#DCD6FF");
    let y = top + pad;
    this.doc
      .font(this.boldFont)
      .fontSize(7.5)
      .fillColor(C.indigo)
      .text("CHOOSE AFTER CLASS 10", M + pad, y, { characterSpacing: 1 });
    y += titleH;
    this.doc.font(this.boldFont).fontSize(13).fillColor(C.ink);
    this.doc.text(this.clean(this.input.path.stream.name), M + pad, y, { width: innerW });
    y += nameH + 3;
    this.doc.font(this.bodyFont).fontSize(9.2).fillColor(C.ink).opacity(0.85);
    this.doc.text(this.clean(this.input.path.stream.subjects), M + pad, y, { width: innerW, lineGap: 2 });
    y += subjectsH + 3;
    this.doc.font(this.bodyFont).fontSize(8.4).fillColor(C.muted).opacity(1);
    this.doc.text(this.clean(this.input.path.stream.note), M + pad, y, { width: innerW, lineGap: 2 });

    this.y = top + height + 14;
  }

  progressPanel(done: number, total: number) {
    const height = 66;
    this.ensure(height);
    const top = this.y;
    const percent = total ? Math.round((done / total) * 100) : 0;
    this.doc.roundedRect(M, top, CONTENT_W, height, 12).fill(C.ink);
    this.doc
      .font(this.boldFont)
      .fontSize(7.5)
      .fillColor("#FFFFFF")
      .opacity(0.7)
      .text("YOUR PROGRESS", M + 16, top + 13, { characterSpacing: 1 });
    this.doc
      .font(this.boldFont)
      .fontSize(15)
      .fillColor("#FFFFFF")
      .opacity(1)
      .text(`${done} of ${total} milestones done`, M + 16, top + 24);
    this.doc
      .font(this.boldFont)
      .fontSize(15)
      .fillColor("#FFFFFF")
      .text(`${percent}%`, PAGE_W - M - 80, top + 24, { width: 64, align: "right" });

    const barX = M + 16;
    const barW = CONTENT_W - 32;
    this.doc.roundedRect(barX, top + 48, barW, 6, 3).fill("#4A4794");
    if (percent > 0) {
      this.doc
        .roundedRect(barX, top + 48, Math.max(6, (barW * percent) / 100), 6, 3)
        .fill("#B9B2FF");
    }
    this.y = top + height + 14;
  }

  phase(phase: ReportInput["roadmap"]["phases"][number]) {
    this.ensure(70);
    this.y += 2;
    const top = this.y;
    this.doc.font(this.boldFont).fontSize(11.5).fillColor(C.ink);
    const titleH = this.h(phase.title, this.boldFont, 11.5, CONTENT_W - 160);
    this.doc.text(this.clean(phase.title), M, top, { width: CONTENT_W - 160 });
    this.doc
      .font(this.boldFont)
      .fontSize(7.5)
      .fillColor(C.muted)
      .text(phase.timeframe.toUpperCase(), PAGE_W - M - 160, top + 3, {
        width: 160,
        align: "right",
        characterSpacing: 0.8,
      });

    let y = top + titleH + 2;
    const summaryH = this.h(phase.summary, this.bodyFont, 8.8, CONTENT_W, 2);
    this.doc.font(this.bodyFont).fontSize(8.8).fillColor(C.muted);
    this.doc.text(this.clean(phase.summary), M, y, { width: CONTENT_W, lineGap: 2 });
    y += summaryH + 8;

    this.doc
      .moveTo(M, y)
      .lineTo(PAGE_W - M, y)
      .lineWidth(0.8)
      .strokeColor(C.border)
      .stroke();
    y += 4;
    this.y = y;

    phase.milestones.forEach(milestone => this.milestone(milestone));
    this.y += 8;
  }

  milestone(milestone: ReportMilestone) {
    const done = this.input.completed.includes(milestone.id);
    const textX = M + 26;
    const textW = CONTENT_W - 26;
    const titleH = this.h(milestone.title, this.boldFont, 10, textW);
    const detailH = this.h(milestone.detail, this.bodyFont, 8.8, textW, 2);
    const rowH = 12 + titleH + 2 + detailH + 14;

    this.ensure(rowH + 6);
    const top = this.y;

    const box = 11;
    const boxY = top + 2;
    if (done) {
      this.doc.roundedRect(M, boxY, box, box, 3).fill(C.mint);
      drawCheck(this.doc, M, boxY, box);
    } else {
      this.doc.roundedRect(M, boxY, box, box, 3).lineWidth(1.2).strokeColor("#C9C3E4").stroke();
    }

    this.doc
      .font(this.boldFont)
      .fontSize(10)
      .fillColor(done ? C.muted : C.ink)
      .text(this.clean(milestone.title), textX, top, { width: textW });
    let y = top + titleH + 2;
    this.doc
      .font(this.bodyFont)
      .fontSize(8.8)
      .fillColor(C.muted)
      .text(this.clean(milestone.detail), textX, y, { width: textW, lineGap: 2 });
    y += detailH + 3;

    const meta = [milestone.type.toUpperCase(), milestone.duration, milestone.resource]
      .filter(Boolean)
      .join("  ·  ");
    this.doc.font(this.bodyFont).fontSize(7.2).fillColor("#8B87A8");
    const clipped = meta.length > 110 ? `${meta.slice(0, 108)}…` : meta;
    this.doc.text(this.clean(clipped), textX, y, { width: textW, lineBreak: false });

    this.y = top + rowH;
    this.doc
      .moveTo(textX, this.y)
      .lineTo(PAGE_W - M, this.y)
      .lineWidth(0.6)
      .strokeColor("#EFEDFB")
      .stroke();
    this.y += 4;
  }

  alternatives() {
    this.input.roadmap.alternatives.forEach(alt => {
      const pad = 12;
      const innerW = CONTENT_W - pad * 2;
      const titleH = this.h(alt.title, this.boldFont, 10, innerW);
      const whyH = this.h(alt.why, this.bodyFont, 8.8, innerW, 2);
      const streamH = this.h(alt.stream, this.boldFont, 8, innerW);
      const height = pad * 2 + titleH + 2 + whyH + 5 + streamH;

      this.ensure(height + 8);
      const top = this.y;
      this.doc.roundedRect(M, top, CONTENT_W, height, 10).fillAndStroke("#FFFFFF", C.border);
      let y = top + pad;
      this.doc.font(this.boldFont).fontSize(10).fillColor(C.ink);
      this.doc.text(this.clean(alt.title), M + pad, y, { width: innerW });
      y += titleH + 2;
      this.doc.font(this.bodyFont).fontSize(8.8).fillColor(C.muted);
      this.doc.text(this.clean(alt.why), M + pad, y, { width: innerW, lineGap: 2 });
      y += whyH + 5;
      this.doc.font(this.boldFont).fontSize(8).fillColor(C.indigo);
      this.doc.text(this.clean(alt.stream), M + pad, y, { width: innerW });
      this.y = top + height + 8;
    });
  }

  expectations() {
    const pad = 14;
    const innerW = CONTENT_W - pad * 2;
    const rows = [
      { label: "A normal day", text: this.input.path.dayInLife },
      { label: "Pay to expect", text: this.input.path.salary },
      { label: "Where it's going", text: this.input.path.growth },
    ].map(row => ({
      ...row,
      labelH: this.h(row.label, this.boldFont, 7.2, innerW, 2),
      textH: this.h(row.text, this.bodyFont, 9.2, innerW, 2.4),
    }));
    const height =
      pad * 2 + rows.reduce((sum, row) => sum + row.labelH + 2 + row.textH + 9, 0);

    this.ensure(height + 8);
    const top = this.y;
    this.doc.roundedRect(M, top, CONTENT_W, height, 12).fillAndStroke("#FFFFFF", C.border);
    let y = top + pad;
    rows.forEach(row => {
      this.doc
        .font(this.boldFont)
        .fontSize(7.2)
        .fillColor(C.indigo)
        .text(row.label.toUpperCase(), M + pad, y, { width: innerW, characterSpacing: 0.8 });
      y += row.labelH + 2;
      this.doc.font(this.bodyFont).fontSize(9.2).fillColor(C.ink);
      this.doc.text(this.clean(row.text), M + pad, y, { width: innerW, lineGap: 2.4 });
      y += row.textH + 9;
    });
    this.y = top + height + 14;
  }

  callout(text: string, bg: string, accent: string) {
    const pad = 14;
    const innerW = CONTENT_W - pad * 2;
    const height = this.h(text, this.boldFont, 9.2, innerW, 2.4) + pad * 2;
    this.ensure(height + 8);
    const top = this.y;
    this.doc.roundedRect(M, top, CONTENT_W, height, 12).fill(bg);
    this.doc.rect(M, top, 4, height).fill(accent);
    this.doc.font(this.boldFont).fontSize(9.2).fillColor(C.ink);
    this.doc.text(this.clean(text), M + pad + 4, top + pad, { width: innerW, lineGap: 2.4 });
    this.y = top + height + 12;
  }

  footer() {
    const range = this.doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      this.doc.switchToPage(i);
      this.doc
        .moveTo(M, PAGE_H - 42)
        .lineTo(PAGE_W - M, PAGE_H - 42)
        .lineWidth(0.6)
        .strokeColor(C.border)
        .stroke();
      this.doc
        .font(this.bodyFont)
        .fontSize(7)
        .fillColor(C.muted)
        .text(
          "CareerOS · generated with Gemini · check official sites before applying or paying",
          M,
          PAGE_H - 32,
          { width: CONTENT_W - 90, lineBreak: false }
        );
      this.doc
        .font(this.bodyFont)
        .fontSize(7)
        .fillColor(C.muted)
        .text(`Page ${i + 1} of ${range.count}`, PAGE_W - M - 80, PAGE_H - 32, {
          width: 80,
          align: "right",
          lineBreak: false,
        });
    }
  }

  build() {
    this.cover();
    this.sectionTitle("Why this path fits you", "Every point below comes from your own answers.");
    this.whyPanel();
    this.streamPanel();
    this.progressPanel(
      this.input.roadmap.phases
        .flatMap(p => p.milestones)
        .filter(m => this.input.completed.includes(m.id)).length,
      this.input.roadmap.phases.flatMap(p => p.milestones).length
    );

    const phases = this.input.roadmap.phases;
    const shortPhases = phases.filter(p => p.horizon === "short");
    const longPhases = phases.filter(p => p.horizon === "long");

    this.sectionTitle(
      "Your step-by-step plan",
      "Start with this month. Tick milestones off as you finish them.",
      150
    );
    (shortPhases.length ? shortPhases : phases.slice(0, 1)).forEach(p => this.phase(p));

    if (longPhases.length) {
      this.sectionTitle(
        "The next 1–5 years",
        "Class 11 and 12, then your first years after school.",
        120
      );
      longPhases.forEach(p => this.phase(p));
    }

    if (this.input.roadmap.alternatives.length) {
      this.sectionTitle(
        "Other paths that could work",
        "Useful backups that share skills with your plan.",
        110
      );
      this.alternatives();
    }

    this.sectionTitle("What to expect from the work", "So you know what the day actually looks like.", 150);
    this.expectations();

    if (this.input.roadmap.encouragement) {
      this.callout(this.input.roadmap.encouragement, "#F3F0FF", C.lavender);
    }

    this.footer();
  }
}

export function createRoadmapReport(input: ReportInput): PDFKit.PDFDocument {
  const report = new Report(input);
  report.build();
  return report.doc;
}

export function parseReportInput(body: unknown): ReportInput {
  return reportSchema.parse(body);
}

export type { CareerPath, Roadmap };
