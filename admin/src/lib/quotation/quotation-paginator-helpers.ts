import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { AtomicBlock, QUOTATION_CSS } from "@/features/quotations/components/quotation-print-types";
import { assembleBlocks } from "@/features/quotations/components/quotation-print-builder";

export function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !window.requestAnimationFrame) {
      setTimeout(resolve, 16);
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

// ---
// HARDENED MEASUREMENT SANDBOX (210mm A4, ISOLATED, WITH STYLES)
// ---
export function createSandbox(): { root: HTMLDivElement; dispose(): void } {
  const root = document.createElement("div");
  // Exact 210mm width matching the real print and screen quotation page shell
  root.style.cssText =
    "position:absolute;left:-10000px;top:0;visibility:hidden;pointer-events:none;" +
    "width:210mm;display:flow-root;box-sizing:border-box;";
  root.className = "quotation-document font-sans";

  const styleEl = document.createElement("style");
  styleEl.textContent = QUOTATION_CSS;
  root.appendChild(styleEl);

  document.body.appendChild(root);
  return {
    root,
    dispose: () => {
      try {
        root.remove();
      } catch {}
    },
  };
}

// Extracts a short single-line slice of a block to test orphan-heading clearance
export function getFirstLineBlock(block: AtomicBlock): AtomicBlock {
  const isListItem = block.isListItem;
  const tag = isListItem ? "li" : "p";
  const match = block.html.match(new RegExp(`^<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tag}>$`, "i"));
  const text = (match ? match[1] : block.html).replace(/<[^>]*>/g, "").trim();
  const firstLineText = text.split(/[.\n]/)[0]?.slice(0, 75) || text.slice(0, 75);
  return {
    ...block,
    html: `<${tag}>${firstLineText}</${tag}>`,
  };
}

// Split paragraph or list item candidate based on real browser overflow predicate
export function splitBlockWithPredicate(
  block: AtomicBlock,
  pageBlocks: AtomicBlock[],
  narrativeEl: HTMLElement,
  fits: (body: HTMLElement) => boolean,
  body: HTMLElement
): { fitsBlock: AtomicBlock | null; remainderBlock: AtomicBlock | null } {
  const isListItem = block.isListItem;
  const rawHtml = block.html;
  const tag = isListItem ? "li" : "p";
  const match = rawHtml.match(new RegExp(`^<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tag}>$`, "i"));
  const inner = match ? match[1] : rawHtml.replace(/<[^>]*>/g, "");

  // Find candidate split offsets at whitespace or line-breaks outside of HTML tags
  const candidates: Array<{ pos: number; isSentence: boolean }> = [];
  let inTag = false;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === "<") {
      inTag = true;
    } else if (ch === ">") {
      inTag = false;
      const tagSlice = inner.slice(Math.max(0, i - 6), i + 1);
      if (/<br\s*\/?>$/i.test(tagSlice)) {
        candidates.push({ pos: i + 1, isSentence: true });
      }
    } else if (!inTag && /\s/.test(ch)) {
      const prevText = inner.slice(Math.max(0, i - 10), i);
      const isSentence = /[.?!;:\u0964]["'"']?$/.test(prevText.trim());
      candidates.push({ pos: i, isSentence });
    }
  }

  if (candidates.length < 2) {
    return { fitsBlock: null, remainderBlock: block };
  }

  function makeHalves(splitPos: number) {
    const rawPart1 = inner.substring(0, splitPos).trim().replace(/<br\s*\/?>$/i, "");
    const rawPart2 = inner.substring(splitPos).trim().replace(/^<br\s*\/?>/i, "");

    const openTags: Array<{ tag: string; fullOpenTag: string }> = [];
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

    const part1Html = `<${tag}>${rawPart1}${closeTagsPart1}</${tag}>`;
    // For list items: continuation gets data-continued="true" so <ol> numbering does not advance
    const part2Html = isListItem
      ? `<li data-continued="true" style="list-style-type: none;">${openTagsPart2}${rawPart2}</li>`
      : `<p>${openTagsPart2}${rawPart2}</p>`;

    return { part1Html, part2Html };
  }

  // Binary search for largest candidate where fits(body) is true
  let low = 0;
  let high = candidates.length - 1;
  let bestIdx = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const { part1Html } = makeHalves(candidates[mid].pos);
    narrativeEl.innerHTML = assembleBlocks([...pageBlocks, { ...block, html: part1Html }]);

    if (fits(body)) {
      bestIdx = mid;
      low = mid + 1; // Try to fit more
    } else {
      high = mid - 1; // Overflows, back off
    }
  }

  if (bestIdx === -1) {
    return { fitsBlock: null, remainderBlock: block };
  }

  // Prefer a sentence boundary if it retains at least 85% of character fit
  // AND does not leave an excessive bottom gap (> 20px)
  const bestPos = candidates[bestIdx].pos;
  let selectedIdx = bestIdx;
  const minCharTarget = bestPos * 0.85;

  for (let c = bestIdx; c >= 0; c--) {
    if (candidates[c].isSentence && candidates[c].pos >= minCharTarget) {
      selectedIdx = c;
      break;
    }
  }

  if (selectedIdx !== bestIdx) {
    const { part1Html: sentHtml } = makeHalves(candidates[selectedIdx].pos);
    narrativeEl.innerHTML = assembleBlocks([...pageBlocks, { ...block, html: sentHtml }]);
    const freeSpace = body.clientHeight - body.scrollHeight;
    if (freeSpace > 20) {
      selectedIdx = bestIdx;
    }
  }

  const { part1Html, part2Html } = makeHalves(candidates[selectedIdx].pos);

  return {
    fitsBlock: { ...block, html: part1Html, height: 0 },
    remainderBlock: { ...block, html: part2Html, height: 0 },
  };
}

// ---
// REAL CLOSED-LOOP PAGINATION ENGINE
// - No guessed heights, no penalties, no arithmetic drift
// - Uses fits(body) === (scrollHeight - clientHeight <= 0)
// ---
