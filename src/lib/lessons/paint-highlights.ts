/**
 * Paint saved quotes without mutating React-managed MDX DOM.
 * Prefer CSS Custom Highlight API; fall back to an overlay layer.
 */

type MapEntry = { node: Text; offset: number };

const HIGHLIGHT_NAME = "lesson-saved";
const STYLE_ID = "lesson-saved-hl-style";
const OVERLAY_ID = "lesson-highlight-overlay";

function isSkippable(el: Element | null): boolean {
  // Skip fenced code / chrome only. Inline <code> is part of selectable lesson
  // prose (e.g. SameSite=Lax) and must stay in the match index.
  return Boolean(
    el?.closest(
      "pre, .fd-codeblock, script, style, nav, button, textarea, input",
    ),
  );
}

function foldChar(ch: string): string {
  if (/[\u2018\u2019\u201A\u2032]/.test(ch)) return "'";
  if (/[\u201C\u201D\u201E\u2033]/.test(ch)) return '"';
  if (ch === "\u2013" || ch === "\u2014") return "-";
  return ch;
}

function foldText(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/\u2013|\u2014/g, "-");
}

function buildNormIndex(root: Element): { norm: string; map: MapEntry[] } {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const map: MapEntry[] = [];
  let norm = "";
  let prevSpace = true;

  let node = walker.nextNode();
  while (node) {
    const text = node as Text;
    if (!isSkippable(text.parentElement)) {
      const raw = text.textContent ?? "";
      for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        const space = /\s/.test(ch);
        if (space) {
          if (!prevSpace) {
            map.push({ node: text, offset: i });
            norm += " ";
            prevSpace = true;
          }
        } else {
          map.push({ node: text, offset: i });
          norm += foldChar(ch);
          prevSpace = false;
        }
      }
    }
    node = walker.nextNode();
  }

  return { norm: norm.trimEnd(), map };
}

function normalizeQuote(quote: string): string {
  return foldText(quote);
}

export function findQuoteRange(root: Element, quote: string): Range | null {
  const needle = normalizeQuote(quote);
  if (needle.length < 2) return null;

  const { norm, map } = buildNormIndex(root);
  if (map.length === 0) return null;

  const start = norm.indexOf(needle);
  if (start < 0) return null;
  const end = start + needle.length - 1;
  if (end >= map.length) return null;

  const a = map[start];
  const b = map[end];
  try {
    const range = document.createRange();
    range.setStart(a.node, a.offset);
    range.setEnd(b.node, b.offset + 1);
    return range;
  } catch {
    return null;
  }
}

export function supportsCssHighlight(): boolean {
  return (
    typeof CSS !== "undefined" &&
    "highlights" in CSS &&
    typeof Highlight !== "undefined"
  );
}

function ensureHighlightStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Injected at runtime — Lightning CSS rejects ::highlight() in globals.css.
  style.textContent = `
::highlight(${HIGHLIGHT_NAME}) {
  background-color: rgba(242, 196, 107, 0.45);
  color: inherit;
}
`;
  document.head.appendChild(style);
}

function ensureOverlay(root: Element): HTMLElement {
  const host: HTMLElement =
    root.parentElement instanceof HTMLElement
      ? root.parentElement
      : root instanceof HTMLElement
        ? root
        : (() => {
            throw new Error("highlight root must sit under an HTMLElement");
          })();
  if (getComputedStyle(host).position === "static") {
    host.style.position = "relative";
  }
  let overlay = document.getElementById(OVERLAY_ID) as HTMLElement | null;
  if (!overlay || overlay.parentElement !== host) {
    overlay?.remove();
    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText =
      "position:absolute;inset:0;pointer-events:none;z-index:1;overflow:visible;";
    host.appendChild(overlay);
  }
  return overlay;
}

function paintOverlay(root: Element, ranges: Range[]): number {
  const overlay = ensureOverlay(root);
  overlay.replaceChildren();
  const host = overlay.parentElement!;
  const hostRect = host.getBoundingClientRect();
  let n = 0;
  for (const range of ranges) {
    for (const rect of range.getClientRects()) {
      if (rect.width < 1 || rect.height < 1) continue;
      const el = document.createElement("div");
      el.style.cssText = [
        "position:absolute",
        `left:${rect.left - hostRect.left + host.scrollLeft}px`,
        `top:${rect.top - hostRect.top + host.scrollTop}px`,
        `width:${rect.width}px`,
        `height:${rect.height}px`,
        "background:rgba(242,196,107,0.45)",
        "border-radius:2px",
        "pointer-events:none",
      ].join(";");
      overlay.appendChild(el);
      n += 1;
    }
  }
  return n;
}

function collectRanges(root: Element, quotes: string[]): Range[] {
  const unique = [
    ...new Set(quotes.map(normalizeQuote).filter((q) => q.length >= 2)),
  ];
  unique.sort((a, b) => b.length - a.length);
  const ranges: Range[] = [];
  for (const q of unique) {
    const range = findQuoteRange(root, q);
    if (range && !range.collapsed) ranges.push(range);
  }
  return ranges;
}

export function headingIdsForQuotes(root: Element, quotes: string[]): string[] {
  const ids = new Set<string>();
  for (const range of collectRanges(root, quotes)) {
    const node = range.startContainer;
    const el =
      node instanceof Element ? node : (node.parentElement ?? null);
    if (!el) continue;
    // Local import avoided to keep this file DOM-only; walk headings here.
    const direct = el.closest("h2, h3, h4");
    if (direct?.id) {
      ids.add(direct.id);
      continue;
    }
    let cur: Element | null = el;
    outer: while (cur) {
      let sib: Element | null = cur.previousElementSibling;
      while (sib) {
        if (/^H[2-4]$/.test(sib.tagName) && sib.id) {
          ids.add(sib.id);
          break outer;
        }
        const nested = sib.querySelector("h2[id], h3[id], h4[id]");
        if (nested?.id) {
          ids.add(nested.id);
          break outer;
        }
        sib = sib.previousElementSibling;
      }
      cur = cur.parentElement;
      if (cur?.hasAttribute("data-lesson-body")) break;
    }
  }
  return [...ids];
}

/** Paint saved quotes. Safe under React remounts (no React-tree mutation). */
export function paintLessonHighlights(
  root: Element,
  quotes: string[],
): number {
  clearLessonHighlights(root);
  if (quotes.length === 0) return 0;

  const ranges = collectRanges(root, quotes);
  if (ranges.length === 0) return 0;

  if (supportsCssHighlight()) {
    ensureHighlightStyles();
    const hl = new Highlight(...ranges);
    CSS.highlights.set(HIGHLIGHT_NAME, hl);
    return ranges.length;
  }

  return paintOverlay(root, ranges) > 0 ? ranges.length : 0;
}

export function clearLessonHighlights(root: Element) {
  if (supportsCssHighlight()) {
    CSS.highlights.delete(HIGHLIGHT_NAME);
  }
  document.getElementById(OVERLAY_ID)?.replaceChildren();
  // Remove any leftover mark wrappers from older paint attempts.
  root
    .querySelectorAll("mark.lesson-hl, mark[data-lesson-highlight]")
    .forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      parent.removeChild(mark);
      parent.normalize();
    });
}
