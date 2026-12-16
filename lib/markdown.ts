import { Marked, type Tokens } from "marked";
import sanitizeHtml from "sanitize-html";
import { slugify } from "./slug";

export type TocEntry = { id: string; text: string; depth: number };

/** [[Titel]] und [[Titel|Anzeigetext]] werden zu Verweisen auf andere Artikel. */
function expandWikiLinks(source: string): string {
  return source.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, target: string, label?: string) => {
    const text = (label ?? target).trim();
    return `[${text}](/wiki/${slugify(target)})`;
  });
}

function plainText(tokens: Tokens.Generic[] | undefined, fallback: string): string {
  if (!tokens) return fallback;
  return tokens
    .map((t) => ("tokens" in t && t.tokens ? plainText(t.tokens as Tokens.Generic[], "") : "text" in t ? String(t.text) : ""))
    .join("");
}

export function renderMarkdown(source: string): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
  const used = new Map<string, number>();

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading(token: Tokens.Heading) {
        const text = plainText(token.tokens as Tokens.Generic[], token.text);
        let id = slugify(text) || "abschnitt";
        const count = used.get(id) ?? 0;
        used.set(id, count + 1);
        if (count > 0) id = `${id}-${count + 1}`;
        // Die Seite selbst trägt die h1, Artikelüberschriften beginnen bei h2.
        const depth = Math.min(Math.max(token.depth, 2), 4);
        if (depth <= 3) toc.push({ id, text, depth });
        return `<h${depth} id="${id}">${this.parser.parseInline(token.tokens)}</h${depth}>\n`;
      },
    },
  });

  const raw = marked.parse(expandWikiLinks(source), { async: false }) as string;

  const html = sanitizeHtml(raw, {
    allowedTags: [
      "h2", "h3", "h4", "p", "ul", "ol", "li", "blockquote", "strong", "em", "del", "code", "pre",
      "a", "br", "hr", "table", "thead", "tbody", "tr", "th", "td", "sup", "sub",
    ],
    allowedAttributes: {
      a: ["href", "title", "rel"],
      h2: ["id"],
      h3: ["id"],
      h4: ["id"],
      th: ["align"],
      td: ["align"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href ?? "");
        return {
          tagName,
          attribs: external ? { ...attribs, rel: "noopener noreferrer nofollow" } : attribs,
        };
      },
    },
  });

  return { html, toc };
}
