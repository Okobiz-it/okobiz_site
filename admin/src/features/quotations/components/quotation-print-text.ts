import { SoftwareRow } from "./quotation-defaults";
import { type QuotationPrintData, type AtomicBlock, METRICS } from "./quotation-print-types";

export function compileNarrativeText(data: QuotationPrintData): string {
  let raw = (data.terms_conditions || "").trim();

  if (!raw) {
    const parts: string[] = [];
    if (data.project_breakdown && data.project_breakdown.trim()) {
      parts.push(data.project_breakdown.trim());
    }
    if (data.client_requirements && data.client_requirements.trim()) {
      parts.push(`<h3>What Will You Provide Us?</h3>\n${data.client_requirements.trim()}`);
    }
    if (data.deliverables && data.deliverables.trim()) {
      parts.push(`<h3>What Access You Will Get From okobiz:</h3>\n${data.deliverables.trim()}`);
    }
    if (data.additional_notes && data.additional_notes.trim()) {
      parts.push(data.additional_notes.trim());
    }
    return parts.join("\n\n");
  }

  const cleanRaw = raw.replace(/<[^>]*>/g, " ").toLowerCase();

  if (data.project_breakdown) {
    const cleanBreakdown = data.project_breakdown.replace(/<[^>]*>/g, " ").trim().toLowerCase();
    if (cleanBreakdown.length > 20 && !cleanRaw.includes(cleanBreakdown.slice(0, 30))) {
      raw = data.project_breakdown + "\n\n" + raw;
    }
  }

  if (data.client_requirements) {
    const cleanReq = data.client_requirements.replace(/<[^>]*>/g, " ").trim().toLowerCase();
    if (cleanReq.length > 20 && !cleanRaw.includes(cleanReq.slice(0, 30))) {
      raw = raw + "\n\n<h3>What Will You Provide Us?</h3>\n" + data.client_requirements;
    }
  }

  if (data.deliverables) {
    const cleanDeliv = data.deliverables.replace(/<[^>]*>/g, " ").trim().toLowerCase();
    if (cleanDeliv.length > 20 && !cleanRaw.includes(cleanDeliv.slice(0, 30))) {
      raw = raw + "\n\n<h3>What Access You Will Get From okobiz:</h3>\n" + data.deliverables;
    }
  }

  if (data.additional_notes) {
    const cleanNotes = data.additional_notes.replace(/<[^>]*>/g, " ").trim().toLowerCase();
    if (cleanNotes.length > 20 && !cleanRaw.includes(cleanNotes.slice(0, 30))) {
      raw = raw + "\n\n" + data.additional_notes;
    }
  }

  return raw;
}

// ---
// SYNCHRONOUS FALLBACK ESTIMATION FUNCTIONS (SSR / FIRST PAINT)
// ---
export function estimateBlockHeight(html: string, isListItem = false): number {
  const text = html.replace(/<[^>]*>/g, "").trim();
  const lower = html.toLowerCase();

  if (lower.startsWith("<h1")) {
    const lines = Math.max(1, Math.ceil((text.length || 1) / 55));
    return lines * 18 + 10;
  }
  if (lower.startsWith("<h2")) {
    const lines = Math.max(1, Math.ceil((text.length || 1) / 65));
    return lines * 16.5 + 8;
  }
  if (lower.startsWith("<h3")) {
    const lines = Math.max(1, Math.ceil((text.length || 1) / 70));
    return lines * 15.5 + 6;
  }
  if (lower.startsWith("<h4") || lower.startsWith("<h5") || lower.startsWith("<h6")) {
    const lines = Math.max(1, Math.ceil((text.length || 1) / 72));
    return lines * 14.5 + 5;
  }
  if (lower.startsWith("<blockquote")) {
    const lines = Math.max(1, Math.ceil(text.length / 68));
    return lines * 15.5 + 6;
  }
  if (lower.startsWith("<pre") || lower.startsWith("<code")) {
    const lines = Math.max(1, Math.ceil(text.length / 65));
    return lines * 15.0 + 5;
  }
  if (lower.startsWith("<hr")) {
    if (lower.includes("page-break") || lower.includes("pagebreak")) return 9999;
    return 12;
  }
  if (!text) {
    if (lower.includes("<br")) return METRICS.LINE_H;
    return 0;
  }

  const charPerLine = isListItem ? METRICS.LI_CHARS : METRICS.PARA_CHARS;
  const extraMargin = isListItem ? METRICS.LI_MARGIN : METRICS.PARA_MARGIN;

  const tag = isListItem ? "li" : "p";
  const match = html.match(new RegExp(`^<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tag}>$`, "i"));
  const inner = match ? match[1] : html;

  const rawSegments = inner.split(/<br\s*\/?>|<\/p>\s*<p(?:\s+[^>]*)?>|\r?\n/i);
  let totalLines = 0;
  for (const seg of rawSegments) {
    const segText = seg.replace(/<[^>]*>/g, "").trim();
    if (segText.length === 0) continue;
    totalLines += Math.max(1, Math.ceil(segText.length / charPerLine));
  }
  if (totalLines === 0) totalLines = 1;
  return totalLines * METRICS.LINE_H + extraMargin;
}

export function estimateTableRowHeight(row: SoftwareRow): number {
  const scopeText = (row.scope || "").trim();
  const partText = (row.particulars || "").trim();

  if (scopeText.length === 0 && partText.length === 0) {
    return 15.0;
  }

  const scopeLines = Math.max(1, Math.ceil(scopeText.length / METRICS.TABLE_SCOPE_CHARS));
  const partLines = Math.max(1, Math.ceil(partText.length / METRICS.TABLE_PART_CHARS));
  const maxLines = Math.max(scopeLines, partLines);
  if (maxLines === 1) return 21.0;
  return METRICS.TABLE_ROW_PAD + maxLines * METRICS.TABLE_LINE_H;
}

export function splitBlockForAvailableHeight(
  block: AtomicBlock,
  availableHeight: number
): { fitsBlock: AtomicBlock | null; remainderBlock: AtomicBlock | null } {
  const isListItem = block.isListItem;
  const charPerLine = isListItem ? METRICS.LI_CHARS : METRICS.PARA_CHARS;
  const extraMargin = isListItem ? METRICS.LI_MARGIN : METRICS.PARA_MARGIN;

  const rawHtml = block.html;
  const tag = isListItem ? "li" : "p";
  const match = rawHtml.match(new RegExp(`^<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tag}>$`, "i"));
  const inner = match ? match[1] : rawHtml.replace(/<[^>]*>/g, "");

  const cleanText = inner.replace(/<[^>]*>/g, "").trim();
  const totalLines = Math.max(1, Math.ceil(cleanText.length / charPerLine));
  const totalH = totalLines * METRICS.LINE_H + extraMargin;

  if (totalH <= availableHeight + 2) {
    return { fitsBlock: block, remainderBlock: null };
  }

  const linesThatFit = Math.floor((availableHeight + 2 - extraMargin) / METRICS.LINE_H);
  if (linesThatFit < 1 || linesThatFit >= totalLines) {
    return { fitsBlock: null, remainderBlock: block };
  }

  const targetChars = linesThatFit * charPerLine;
  let splitPos = -1;

  const punctRegex = /([.?!;:\u0964]["'"']?\s+)(?=[A-Z0-9\u0980-\u09FF"'"â€˜<])/g;
  let pMatch: RegExpExecArray | null;
  while ((pMatch = punctRegex.exec(inner)) !== null) {
    const end = pMatch.index + pMatch[0].length;
    const textSoFar = inner.substring(0, end).replace(/<[^>]*>/g, "").length;
    if (textSoFar <= targetChars + 15) {
      splitPos = end;
    } else {
      break;
    }
  }

  if (splitPos === -1 || inner.substring(0, splitPos).replace(/<[^>]*>/g, "").length < targetChars * 0.3) {
    const spaceRegex = /\s+/g;
    let sMatch: RegExpExecArray | null;
    let lastValidSpace = -1;
    while ((sMatch = spaceRegex.exec(inner)) !== null) {
      const textSoFar = inner.substring(0, sMatch.index).replace(/<[^>]*>/g, "").length;
      if (textSoFar <= targetChars) {
        lastValidSpace = sMatch.index + sMatch[0].length;
      } else {
        break;
      }
    }
    if (lastValidSpace > 0) {
      splitPos = lastValidSpace;
    }
  }

  if (splitPos <= 0 || splitPos >= inner.length) {
    return { fitsBlock: null, remainderBlock: block };
  }

  const rawPart1 = inner.substring(0, splitPos).trim().replace(/<br\s*\/?>$/i, "");
  const rawPart2 = inner.substring(splitPos).trim();

  if (!rawPart1 || !rawPart2) {
    return { fitsBlock: null, remainderBlock: block };
  }

  const openTags: { tag: string; fullOpenTag: string }[] = [];
  const tagRegex = /<\/?([a-z0-9_-]+)(?:\s+[^>]*)?>/gi;
  let tMatch: RegExpExecArray | null;
  while ((tMatch = tagRegex.exec(rawPart1)) !== null) {
    const isClose = tMatch[0].startsWith("</");
    const tagName = tMatch[1].toLowerCase();
    if (tagName === "br" || tagName === "hr" || tagName === "img") continue;
    if (!isClose) {
      openTags.push({ tag: tagName, fullOpenTag: tMatch[0] });
    } else {
      for (let j = openTags.length - 1; j >= 0; j--) {
        if (openTags[j].tag === tagName) {
          openTags.splice(j, 1);
          break;
        }
      }
    }
  }

  const closeTagsPart1 = [...openTags].reverse().map((t) => `</${t.tag}>`).join("");
  const openTagsPart2 = openTags.map((t) => t.fullOpenTag).join("");

  const htmlPart1 = `<${tag}>${rawPart1}${closeTagsPart1}</${tag}>`;
  const htmlPart2 = isListItem
    ? `<li data-continued="true" style="list-style-type: none;">${openTagsPart2}${rawPart2}</li>`
    : `<p>${openTagsPart2}${rawPart2}</p>`;

  const fitsText = rawPart1.replace(/<[^>]*>/g, "").trim();
  const fitLines = Math.max(1, Math.ceil(fitsText.length / charPerLine));

  return {
    fitsBlock: { ...block, html: htmlPart1, height: fitLines * METRICS.LINE_H + extraMargin },
    remainderBlock: { ...block, html: htmlPart2, height: Math.max(1, totalLines - fitLines) * METRICS.LINE_H + extraMargin },
  };
}

