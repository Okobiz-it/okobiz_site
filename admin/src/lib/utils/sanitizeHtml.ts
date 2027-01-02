import filterXSS, { IWhiteList, safeAttrValue as defaultSafeAttrValue } from "xss";

const ALLOWED_HTML_WHITELIST: IWhiteList = {
  p: ["style", "class"],
  br: [],
  hr: ["class", "style"],
  div: ["style", "class"],
  section: ["style", "class"],
  article: ["style", "class"],
  span: ["style", "class"],
  strong: ["style", "class"],
  b: ["style", "class"],
  em: ["style", "class"],
  i: ["style", "class"],
  u: ["style", "class"],
  s: ["style", "class"],
  del: ["style", "class"],
  strike: ["style", "class"],
  sub: [],
  sup: [],
  small: [],
  mark: ["style", "class"],
  blockquote: ["style", "class"],
  code: ["class", "style"],
  pre: ["class", "style"],
  h1: ["style", "class"],
  h2: ["style", "class"],
  h3: ["style", "class"],
  h4: ["style", "class"],
  h5: ["style", "class"],
  h6: ["style", "class"],
  ul: ["style", "class"],
  ol: ["style", "class", "start", "type", "reversed"],
  li: ["style", "class", "value", "data-continued"],
  dl: ["style", "class"],
  dt: ["style", "class"],
  dd: ["style", "class"],
  figure: ["style", "class"],
  figcaption: ["style", "class"],
  a: ["href", "title", "target", "rel", "class", "style"],
  img: ["src", "alt", "title", "width", "height", "class", "style"],
  table: ["style", "class", "border", "cellpadding", "cellspacing"],
  caption: ["style", "class"],
  colgroup: ["style", "class"],
  col: ["style", "class", "span", "width"],
  thead: ["class", "style"],
  tbody: ["class", "style"],
  tfoot: ["class", "style"],
  tr: ["style", "class"],
  th: ["style", "class", "colspan", "rowspan", "align"],
  td: ["style", "class", "colspan", "rowspan", "align"],
};

const safeStyleRegex =
  /^(color|background-color|font-weight|font-style|font-size|font-family|text-align|text-decoration|text-indent|letter-spacing|white-space|vertical-align|list-style|list-style-type|margin|margin-top|margin-bottom|margin-left|margin-right|padding|padding-top|padding-bottom|padding-left|padding-right|line-height|border|border-top|border-bottom|border-left|border-right|border-color|border-width|border-style|border-radius|border-collapse|width|min-width|max-width|height|min-height)$/i;

/**
 * Parser-backed HTML allowlist sanitizer (powered by `xss`) to strip active script,
 * event-handler, SVG/MathML, and unsafe URI vectors before rendering HTML via dangerouslySetInnerHTML,
 * while preserving quotation pagination attributes (e.g. `data-continued`, `list-style-type`).
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return filterXSS(html, {
    whiteList: ALLOWED_HTML_WHITELIST,
    stripIgnoreTag: true,
    stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed", "applet", "svg", "math"],
    safeAttrValue(tag, name, value, cssFilter) {
      if (name === "style") {
        const declarations = value
          .split(";")
          .map((d) => d.trim())
          .filter(Boolean);
        const kept = declarations.filter((decl) => {
          const idx = decl.indexOf(":");
          if (idx === -1) return false;
          const prop = decl.slice(0, idx).trim();
          const val = decl.slice(idx + 1).trim().toLowerCase();
          if (!safeStyleRegex.test(prop)) return false;
          if (
            val.includes("expression") ||
            val.includes("url(") ||
            val.includes("javascript:") ||
            val.includes("behavior") ||
            val.includes("@import")
          ) {
            return false;
          }
          return true;
        });
        return kept.join("; ");
      }
      if (name === "href" || name === "src") {
        const trimmed = value.trim().toLowerCase();
        if (
          trimmed.startsWith("http://") ||
          trimmed.startsWith("https://") ||
          trimmed.startsWith("mailto:") ||
          trimmed.startsWith("tel:") ||
          trimmed.startsWith("/") ||
          trimmed.startsWith("#")
        ) {
          return defaultSafeAttrValue(tag, name, value, cssFilter);
        }
        return "";
      }
      return defaultSafeAttrValue(tag, name, value, cssFilter);
    },
    onTagAttr(tag, name, value) {
      if (tag === "a" && name === "target" && value === "_blank") {
        return 'target="_blank" rel="noopener noreferrer"';
      }
      return undefined;
    },
  });
}
