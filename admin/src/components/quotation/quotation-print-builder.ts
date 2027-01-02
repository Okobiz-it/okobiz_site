import { format } from "@/lib/utils/date";
import { numberToWords } from "@/lib/quotation/number-to-words";
import { SoftwareRow, HardwareRow } from "./quotation-defaults";
import {
  type QuotationPrintData,
  type QuotationPageModel,
  type AtomicBlock,
  METRICS,
  formatPrice,
} from "./quotation-print-types";
import {
  compileNarrativeText,
  estimateBlockHeight,
  estimateTableRowHeight,
  splitBlockForAvailableHeight,
} from "./quotation-print-text";

export function tokenizeHtmlBlocks(rawHtml: string): AtomicBlock[] {
  if (!rawHtml) return [];

  let html = rawHtml.trim();

  // Support manual pagebreak markers
  html = html.replace(/<!--\s*pagebreak\s*-->/gi, '<hr class="page-break" />');

  // Replace <br><br> with paragraph boundaries
  html = html.replace(/<br\s*\/?>\s*<br\s*\/?>/gi, "</p><p>");

  // Recursively unwrap outer <div> wrappers if they contain block-level elements
  let prevHtml = "";
  let loopCount = 0;
  while (html !== prevHtml && loopCount < 10) {
    loopCount++;
    prevHtml = html;
    html = html.replace(/<div(?:\s+[^>]*)?>([\s\S]*?)<\/div>/gi, (match, inner) => {
      if (/<(?:h[1-6]|p|ol|ul|li|blockquote|div|hr)\b/i.test(inner)) {
        return inner;
      }
      const textOnly = inner.replace(/<[^>]*>/g, "").trim();
      if (textOnly) {
        return `<p>${inner}</p>`;
      }
      return "";
    });
  }

  // If text has no standard block containers, split by newline into paragraphs
  if (!/<(?:h[1-6]|p|ol|ul|li|blockquote|div|hr)\b/i.test(html)) {
    html = html
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => `<p>${line}</p>`)
      .join("");
  }

  const blocks: AtomicBlock[] = [];
  const blockRegex = /<(h[1-6]|p|blockquote)(?:\s+[^>]*)?>[\s\S]*?<\/\1>|<hr(?:\s+[^>]*)?\/?>|<(ol|ul)(?:\s+[^>]*)?>[\s\S]*?<\/\2>/gi;
  let m: RegExpExecArray | null;
  let lastPos = 0;

  while ((m = blockRegex.exec(html)) !== null) {
    if (m.index > lastPos) {
      const text = html.substring(lastPos, m.index).trim();
      if (text && text.replace(/<[^>]*>/g, "").trim()) {
        const pHtml = `<p>${text}</p>`;
        blocks.push({
          type: "p",
          html: pHtml,
          isListItem: false,
          height: estimateBlockHeight(pHtml),
        });
      }
    }

    const fullMatch = m[0];
    const tagName = (m[1] || m[2] || "hr").toLowerCase();

    if (fullMatch.includes("page-break") || fullMatch.includes("<!-- pagebreak -->")) {
      blocks.push({
        type: "pagebreak",
        html: "",
        isListItem: false,
        height: 9999,
      });
    } else if (tagName === "hr") {
      blocks.push({
        type: "hr",
        html: "<hr />",
        isListItem: false,
        height: 14,
      });
    } else if (tagName === "ol" || tagName === "ul") {
      const isOl = tagName === "ol";
      const startMatch = fullMatch.match(/start=["']?(\d+)["']?/i);
      const startNum = startMatch ? parseInt(startMatch[1], 10) : 1;

      const liRegex = /<li(?:\s+[^>]*)?>[\s\S]*?<\/li>/gi;
      let liMatch: RegExpExecArray | null;
      let count = 0;
      while ((liMatch = liRegex.exec(fullMatch)) !== null) {
        const liHtml = liMatch[0];
        const textOnly = liHtml.replace(/<[^>]*>/g, "").trim();
        if (textOnly) {
          const pRegex = /<p(?:\s+[^>]*)?>[\s\S]*?<\/p>/gi;
          const pMatches = liHtml.match(pRegex);
          if (pMatches && pMatches.length > 1) {
            // Compound list item with multiple paragraphs: decompose into atomic sub-blocks
            pMatches.forEach((pHtml, pIdx) => {
              const pText = pHtml.replace(/<[^>]*>/g, "").trim();
              if (pText) {
                const subLiHtml =
                  pIdx === 0
                    ? `<li>${pHtml}</li>`
                    : `<li data-continued="true" style="list-style-type: none;">${pHtml}</li>`;
                blocks.push({
                  type: "li",
                  html: subLiHtml,
                  isListItem: true,
                  listType: isOl ? "ol" : "ul",
                  itemIndex: pIdx === 0 ? startNum + count : undefined,
                  height: estimateBlockHeight(subLiHtml, true),
                });
              }
            });
            count++;
          } else {
            blocks.push({
              type: "li",
              html: liHtml,
              isListItem: true,
              listType: isOl ? "ol" : "ul",
              itemIndex: startNum + count,
              height: estimateBlockHeight(liHtml, true),
            });
            count++;
          }
        }
      }
    } else {
      const textOnly = fullMatch.replace(/<[^>]*>/g, "").trim();
      if (textOnly) {
        blocks.push({
          type: tagName,
          html: fullMatch,
          isListItem: false,
          height: estimateBlockHeight(fullMatch),
        });
      }
    }

    lastPos = blockRegex.lastIndex;
  }

  if (lastPos < html.length) {
    const text = html.substring(lastPos).trim();
    if (text && text.replace(/<[^>]*>/g, "").trim()) {
      const pHtml = `<p>${text}</p>`;
      blocks.push({
        type: "p",
        html: pHtml,
        isListItem: false,
        height: estimateBlockHeight(pHtml),
      });
    }
  }

  return blocks;
}

export function assembleBlocks(blocksSlice: AtomicBlock[]): string {
  if (!blocksSlice || blocksSlice.length === 0) return "";
  const out: string[] = [];
  let inList = false;
  let currentListType: "ol" | "ul" | null = null;
  let currentStart = 1;

  for (let i = 0; i < blocksSlice.length; i++) {
    const b = blocksSlice[i];
    if (b.isListItem) {
      if (!inList) {
        inList = true;
        currentListType = b.listType || "ul";
        currentStart = b.itemIndex || 1;
        out.push(currentListType === "ol" ? `<ol start="${currentStart}">` : "<ul>");
      } else if (currentListType !== b.listType) {
        out.push(currentListType === "ol" ? "</ol>" : "</ul>");
        currentListType = b.listType || "ul";
        currentStart = b.itemIndex || 1;
        out.push(currentListType === "ol" ? `<ol start="${currentStart}">` : "<ul>");
      }
      if (b.itemIndex !== undefined && b.listType === "ol" && !b.html.includes("value=")) {
        out.push(b.html.replace(/^<li\b/i, `<li value="${b.itemIndex}"`));
      } else {
        out.push(b.html);
      }
    } else {
      if (inList) {
        out.push(currentListType === "ol" ? "</ol>" : "</ul>");
        inList = false;
        currentListType = null;
      }
      out.push(b.html);
    }
  }

  if (inList) {
    out.push(currentListType === "ol" ? "</ol>" : "</ul>");
  }

  return out.join("\n");
}

// ---
// SYNCHRONOUS INITIAL PAGINATOR (SSR & INSTANT FIRST PAINT)
// ---
export function buildQuotationPages(data: QuotationPrintData): QuotationPageModel[] {
  const softwareRows = data.software_rows || [];
  const raw = compileNarrativeText(data);
  const allBlocks = tokenizeHtmlBlocks(raw);

  const PAGE_USABLE_HEIGHT = 977;
  const TABLE_THEAD_HEIGHT = 20;
  const TABLE_TFOOT_HEIGHT = 42;
  const TABLE_MARGINS_TOTAL = 6;
  const TABLE_CONTINUES_NOTE_HEIGHT = 16;
  const SIGNATORY_HEIGHT = 145;
  const CONTINUATION_TABLE_HEADER_HEIGHT = 24;

  let clientCardH = 12.0;
  if (data.client_name && data.client_name.trim().length > 0) clientCardH += 13.0;
  if (data.organization_name && data.organization_name.trim().length > 0) clientCardH += 13.0;
  if (data.address && data.address.trim().length > 0) {
    const addrLines = Math.max(1, Math.ceil(data.address.trim().length / 60));
    clientCardH += addrLines * 13.0;
  }
  if (data.phone && data.phone.trim().length > 0) clientCardH += 13.0;
  if (data.email && data.email.trim().length > 0) clientCardH += 13.0;
  clientCardH += 3.0;

  const subjectText = data.subject || "Quotation for Web & Software Solution";
  const subjectLines = Math.max(1, Math.ceil((subjectText.length + 10) / 75));
  const subjectH = 6 + subjectLines * 13.0;

  const page1PreTableH = 12 + clientCardH + subjectH;
  const page1AvailH = PAGE_USABLE_HEIGHT - page1PreTableH;

  const pages: QuotationPageModel[] = [];
  let unallocatedRows = [...softwareRows];
  let unallocatedBlocks = [...allBlocks];
  let pageNumber = 1;

  while (unallocatedRows.length > 0 || unallocatedBlocks.length > 0) {
    const isFirstPage = pageNumber === 1;
    let pageAvailH = isFirstPage ? page1AvailH : PAGE_USABLE_HEIGHT;

    let pageTableChunk: QuotationPageModel["tableChunk"] = null;
    let pageNarrativeHtml: string | null = null;
    let showSignatory = false;

    if (unallocatedRows.length > 0) {
      const isFirstTableChunk = isFirstPage;
      if (!isFirstPage) {
        pageAvailH -= CONTINUATION_TABLE_HEADER_HEIGHT;
      }
      pageAvailH -= TABLE_THEAD_HEIGHT + TABLE_MARGINS_TOTAL;

      const chunkRows: SoftwareRow[] = [];
      let currentTableH = 0;

      while (unallocatedRows.length > 0) {
        const nextRow = unallocatedRows[0];
        const nextRowH = estimateTableRowHeight(nextRow);
        const isFinalRow = unallocatedRows.length === 1;
        const neededH = nextRowH + (isFinalRow ? TABLE_TFOOT_HEIGHT : TABLE_CONTINUES_NOTE_HEIGHT);

        if (currentTableH + neededH <= pageAvailH + 2) {
          chunkRows.push(unallocatedRows.shift()!);
          currentTableH += nextRowH;
        } else {
          if (chunkRows.length === 0) {
            chunkRows.push(unallocatedRows.shift()!);
            currentTableH += nextRowH;
          }
          break;
        }
      }

      const isLastChunk = unallocatedRows.length === 0;
      if (isLastChunk) {
        currentTableH += TABLE_TFOOT_HEIGHT;
      } else {
        currentTableH += TABLE_CONTINUES_NOTE_HEIGHT;
      }

      pageTableChunk = {
        rows: chunkRows,
        isFirstChunk: isFirstTableChunk,
        isLastChunk,
      };

      pageAvailH -= currentTableH;
    }

    if (unallocatedRows.length === 0 && unallocatedBlocks.length > 0 && pageAvailH > 10) {
      const remainingBlocksH = unallocatedBlocks.reduce((sum, b) => sum + b.height, 0);

      if (remainingBlocksH + SIGNATORY_HEIGHT <= pageAvailH + 2) {
        pageNarrativeHtml = assembleBlocks(unallocatedBlocks);
        unallocatedBlocks = [];
        showSignatory = true;
      } else {
        let effectiveAvailH = pageAvailH;
        const pageBlocks: AtomicBlock[] = [];

        while (unallocatedBlocks.length > 0 && effectiveAvailH > 10) {
          const nextB = unallocatedBlocks[0];

          if (nextB.type === "pagebreak" || nextB.html.includes("page-break")) {
            unallocatedBlocks.shift();
            break;
          }

          if (
            (nextB.type.startsWith("h") || nextB.html.startsWith("<p><strong>")) &&
            effectiveAvailH < nextB.height + 18
          ) {
            break;
          }

          if (nextB.height <= effectiveAvailH + 2) {
            pageBlocks.push(unallocatedBlocks.shift()!);
            effectiveAvailH -= nextB.height;
          } else {
            if ((nextB.type === "p" || nextB.type === "li") && effectiveAvailH >= 10) {
              const splitRes = splitBlockForAvailableHeight(nextB, effectiveAvailH);
              if (splitRes.fitsBlock) {
                pageBlocks.push(splitRes.fitsBlock);
                effectiveAvailH -= splitRes.fitsBlock.height;
                unallocatedBlocks[0] = splitRes.remainderBlock!;
              }
            }
            break;
          }
        }

        if (pageBlocks.length === 0 && unallocatedBlocks.length > 0) {
          pageBlocks.push(unallocatedBlocks.shift()!);
        }

        const usedBlocksH = pageBlocks.reduce((s, b) => s + b.height, 0);
        if (unallocatedBlocks.length === 0 && pageAvailH - usedBlocksH >= SIGNATORY_HEIGHT) {
          showSignatory = true;
        }

        pageNarrativeHtml = assembleBlocks(pageBlocks);
      }
    } else if (unallocatedRows.length === 0 && unallocatedBlocks.length === 0) {
      showSignatory = true;
    }

    const hasTable = !!pageTableChunk;
    const hasNarrative = !!(pageNarrativeHtml && pageNarrativeHtml.trim().length > 0);

    if (hasTable || hasNarrative || showSignatory) {
      pages.push({
        pageNumber: pageNumber++,
        isFirstPage,
        isLastPage: false,
        tableChunk: pageTableChunk,
        narrativeHtml: pageNarrativeHtml || null,
        showSignatory,
      });
    }
  }

  if (pages.length > 0) {
    const lastPage = pages[pages.length - 1];
    lastPage.showSignatory = true;
    lastPage.isLastPage = true;
  }

  return pages;
}

// ---
// SHARED HYGIENIC CSS (SCREEN & PRINT ZERO-DIVERGENCE)
// ---
