// Converts legacy markdown to HTML on initial load so user sees formatted text immediately
export function convertMarkdownToHtml(text: string): string {
  if (!text) return "";
  // If already contains HTML tags, return directly without mangling
  if (/<\s*(?:p|strong|b|em|i|u|h[1-6]|ul|ol|li|blockquote|code|pre|br|a|div|span|table|tr|td|th)\b/i.test(text)) {
    return text;
  }

  let s = text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*([^*]|$)/g, "$1<em>$2</em>$3")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = s.split("\n");
  const result: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeList = () => {
    if (inUl) {
      result.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      result.push("</ol>");
      inOl = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      result.push("<br/>");
      continue;
    }
    if (/^#\s+(.+)$/.test(trimmed)) {
      closeList();
      result.push(`<h1>${trimmed.replace(/^#\s+/, "")}</h1>`);
      continue;
    }
    if (/^##\s+(.+)$/.test(trimmed)) {
      closeList();
      result.push(`<h2>${trimmed.replace(/^##\s+/, "")}</h2>`);
      continue;
    }
    if (/^###\s+(.+)$/.test(trimmed)) {
      closeList();
      result.push(`<h3>${trimmed.replace(/^###\s+/, "")}</h3>`);
      continue;
    }
    if (/^>\s*(.*)$/.test(trimmed)) {
      closeList();
      result.push(`<blockquote>${trimmed.replace(/^>\s*/, "")}</blockquote>`);
      continue;
    }
    if (/^[-*]\s+(.+)$/.test(trimmed)) {
      if (inOl) {
        result.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        result.push("<ul>");
        inUl = true;
      }
      result.push(`<li>${trimmed.replace(/^[-*]\s+/, "")}</li>`);
      continue;
    }
    if (/^\d+\.\s+(.+)$/.test(trimmed)) {
      if (inUl) {
        result.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        result.push("<ol>");
        inOl = true;
      }
      result.push(`<li>${trimmed.replace(/^\d+\.\s+/, "")}</li>`);
      continue;
    }
    closeList();
    result.push(`<p>${line}</p>`);
  }
  closeList();
  return result.join("");
}

// Preset color options for rich text editor
export const TEXT_COLORS = [
  { value: "#FFFFFF", label: "Pure White" },
  { value: "#E2E8F0", label: "Light Slate" },
  { value: "#94A3B8", label: "Muted Slate" },
  { value: "#3368B2", label: "Okobiz Blue" },
  { value: "#38BDF8", label: "Sky Blue" },
  { value: "#06B6D4", label: "Cyan" },
  { value: "#34D399", label: "Emerald Green" },
  { value: "#10B981", label: "Forest Green" },
  { value: "#FBBF24", label: "Amber Gold" },
  { value: "#FB923C", label: "Warm Orange" },
  { value: "#F87171", label: "Coral Red" },
  { value: "#EF4444", label: "Crimson Red" },
  { value: "#C084FC", label: "Purple" },
  { value: "#F472B6", label: "Rose Pink" },
  { value: "#1E293B", label: "Dark Navy" }
];

export const HIGHLIGHT_COLORS = [
  { value: "rgba(250, 204, 21, 0.45)", preview: "#facc15", label: "Yellow Highlighter", text: "#000" },
  { value: "rgba(52, 211, 153, 0.45)", preview: "#34d399", label: "Green Highlighter", text: "#000" },
  { value: "rgba(51, 104, 178, 0.55)", preview: "#3368b2", label: "Blue Highlighter", text: "#fff" },
  { value: "rgba(56, 189, 248, 0.45)", preview: "#38bdf8", label: "Sky Highlighter", text: "#000" },
  { value: "rgba(168, 85, 247, 0.45)", preview: "#c084fc", label: "Purple Highlighter", text: "#fff" },
  { value: "rgba(244, 63, 94, 0.45)", preview: "#fb7185", label: "Rose Highlighter", text: "#fff" },
  { value: "rgba(249, 115, 22, 0.45)", preview: "#fb923c", label: "Orange Highlighter", text: "#000" },
  { value: "rgba(100, 116, 139, 0.55)", preview: "#64748b", label: "Slate Highlighter", text: "#fff" }
];

export function cleanPastedHtml(pastedHtml: string, pastedText: string): string {
  if (pastedHtml) {
    let clean = pastedHtml
      .replace(/<!--[\s\S]*?-->/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<\/?(?:html|head|body|meta|link)[^>]*>/gi, "");

    let prev = "";
    let count = 0;
    while (clean !== prev && count < 10) {
      count++;
      prev = clean;
      clean = clean.replace(/<div(?:\s+[^>]*)?>([\s\S]*?)<\/div>/gi, "$1");
    }

    clean = clean.replace(/<p\s+[^>]*>/gi, "<p>");
    clean = clean.replace(/^(\s*<p>\s*(?:<br\s*\/?>|&nbsp;|\u00a0|\s)*<\/p>\s*)+/gi, "");
    clean = clean.replace(/(\s*<p>\s*(?:<br\s*\/?>|&nbsp;|\u00a0|\s)*<\/p>\s*)+$/gi, "");
    clean = clean.trim();
    if (clean) return clean;
  }

  if (pastedText) {
    return (
      pastedText
        .split(/\r?\n\r?\n+/)
        .map((p) => `<p>${p.trim().replace(/\r?\n/g, "<br>")}</p>`)
        .filter((p) => p !== "<p></p>")
        .join("") || pastedText
    );
  }
  return "";
}
