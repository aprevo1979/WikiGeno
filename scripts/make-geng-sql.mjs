// Erzeugt supabase/004_geng_paragraphen.sql: je Paragraf des Genossenschaftsgesetzes
// ein Artikel im amtlichen Wortlaut (Entwurf, Kategorie "Gesetze und Texte").
// Quelle ist der Volltext auf gesetze-im-internet.de; weggefallene Paragrafen werden ausgelassen.
// Aufruf: npm run geng:sql            (lädt den aktuellen Text)
//         npm run geng:sql -- <datei> (nimmt eine gespeicherte HTML-Datei)
import { readFileSync, writeFileSync } from "node:fs";

const FULLTEXT_URL = "https://www.gesetze-im-internet.de/geng/BJNR000550889.html";
const bytes = process.argv[2]
  ? readFileSync(process.argv[2])
  : Buffer.from(await (await fetch(FULLTEXT_URL)).arrayBuffer());
const html = bytes.toString("latin1"); // die Seite ist ISO-8859-1-kodiert
const NAMED = { auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", amp: "&", lt: "<", gt: ">", quot: '"', nbsp: "\u00a0", apos: "'" };
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&([a-zA-Z]+);/g, (m, n) => NAMED[n] ?? m);

function parse(src) {
  const root = { tag: "root", attrs: "", children: [] };
  const stack = [root];
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    const top = stack[stack.length - 1];
    if (m[4] !== undefined) top.children.push({ text: decode(m[4]) });
    else if (m[1]) { while (stack.length > 1 && stack.pop().tag !== m[2].toLowerCase()); }
    else {
      const node = { tag: m[2].toLowerCase(), attrs: m[3], children: [] };
      top.children.push(node);
      if (!/\/\s*$/.test(m[3]) && !["br", "col", "img", "meta", "link"].includes(node.tag)) stack.push(node);
    }
  }
  return root;
}
const cls = (n) => (/class="([^"]*)"/.exec(n.attrs || "") || [])[1] || "";
const find = (n, pred, out = []) => { if (n.children) for (const c of n.children) { if (pred(c)) out.push(c); else find(c, pred, out); } return out; };
const text = (n) => (n.text !== undefined ? n.text : n.tag === "br" ? "\n" : n.children.map(text).join(""));
const clean = (s) => s.replace(/[ \t\u00a0]+/g, " ").replace(/ *\n */g, "\n").trim();
const unknown = new Set();
const INLINE = new Set(["span", "a", "sup", "sub", "b", "i", "u", "em", "strong", "small", "f", "noindex"]);

// Liefert Blöcke: {p: "text"} oder {list: [{dt, blocks}]}
function blocks(node) {
  const out = []; let buf = "";
  const flush = () => { const t = clean(buf); if (t) out.push({ p: t }); buf = ""; };
  for (const c of node.children) {
    if (c.text !== undefined) buf += c.text;
    else if (c.tag === "br") buf += "\n";
    else if (c.tag === "dl") {
      flush();
      const items = []; let dt = null;
      for (const d of c.children) {
        if (d.tag === "dt") dt = clean(text(d));
        else if (d.tag === "dd") { items.push({ dt: dt ?? "", blocks: blocks(d) }); dt = null; }
      }
      out.push({ list: items });
    } else if (c.tag === "div") { flush(); out.push(...blocks(c)); }
    else if (c.tag === "table") { flush(); out.push({ table: c }); }
    else if (c.tag === "pre") { flush(); out.push({ p: clean(text(c)) }); }
    else if (INLINE.has(c.tag)) { if (c.tag === "sup" || c.tag === "sub") unknown.add(c.tag + ":" + text(c)); buf += text(c); }
    else { unknown.add(c.tag); buf += text(c); }
  }
  flush();
  return out;
}
const esc = (s) => s.replace(/([*_\\`\[\]<>|#])/g, "\\$1");
function render(bs, indent = "") {
  const lines = [];
  for (const b of bs) {
    if (b.p !== undefined) { lines.push(...esc(b.p).split("\n").map((l) => indent + l), ""); }
    else if (b.table) {
      const rows = find(b.table, (n) => n.tag === "tr").map((tr) => find(tr, (n) => n.tag === "td" || n.tag === "th").map((td) => esc(clean(text(td))).replace(/\n/g, " ")));
      const w = Math.max(...rows.map((r) => r.length));
      lines.push("| " + Array(w).fill(" ").join(" | ") + " |", "|" + Array(w).fill("---").join("|") + "|");
      for (const r of rows) lines.push("| " + [...r, ...Array(w - r.length).fill("")].join(" | ") + " |");
      lines.push("");
    } else {
      const numeric = b.list.every((it, i) => it.dt === `${i + 1}.`);
      if (lines.length && lines[lines.length - 1] !== "") lines.push("");
      for (const it of b.list) {
        const marker = numeric ? it.dt + " " : "- " + (it.dt ? esc(it.dt) + " " : "");
        const pad = indent + " ".repeat(numeric ? it.dt.length + 1 : 2);
        const inner = render(it.blocks, pad);
        while (inner.length && inner[inner.length - 1] === "") inner.pop();
        if (!inner.length) inner.push(pad);
        // lockere Absätze im Listenpunkt zusammenziehen: Leerzeilen zwischen Text und Unterliste entfernen
        const tight = inner.filter((l, i) => !(l === "" && /^\s*(-|\d+\.) /.test(inner[i + 1] ?? "")));
        lines.push(indent + marker + tight[0].slice(pad.length), ...tight.slice(1));
      }
      lines.push("");
    }
  }
  return lines;
}

const slugify = (input) => input.trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const SOURCE_URL = "https://www.gesetze-im-internet.de/geng/";
// Stand aus dem Vollzitat der Seite: "Genossenschaftsgesetz in der Fassung ..., das zuletzt durch ... geändert worden ist"
const zitat = /"Genossenschaftsgesetz in der (Fassung der Bekanntmachung [^"]*?), das zuletzt durch ([^"]*?) ge(?:ä|&#228;)ndert worden ist"/.exec(html);
if (!zitat) throw new Error("Vollzitat nicht gefunden: Aufbau der Seite hat sich geändert.");
const STAND = decode(`${zitat[1]}, zuletzt geändert durch ${zitat[2]}`);
const ABGERUFEN = new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

const norms = html.split('<div class="jnnorm"').slice(1);
let section = ""; const arts = []; const skipped = []; const footnotes = [];
for (const raw of norms) {
  const tree = parse('<div class="jnnorm"' + raw);
  const h2 = find(tree, (n) => n.tag === "h2")[0];
  if (h2) { section = find(h2, (n) => n.tag === "span").map((s) => clean(text(s))).join(": "); continue; }
  const bez = clean(text(find(tree, (n) => cls(n) === "jnenbez")[0] ?? { text: "" }));
  const tit = clean(text(find(tree, (n) => cls(n) === "jnentitel")[0] ?? { text: "" }));
  if (!bez.startsWith("§")) continue;
  if (bez.startsWith("§§") || /^\(weggefallen\)$/.test(tit)) { skipped.push(bez + " " + tit); continue; }
  const fn = find(tree, (n) => cls(n) === "jnfussnote");
  const body = find(tree, (n) => cls(n) === "jnhtml").filter((n) => !fn.some((f) => find(f, (x) => x === n).length));
  if (body.length !== 1) throw new Error("jnhtml count " + bez + " " + body.length);
  const lines = render(blocks(body[0]));
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  if (fn.length) footnotes.push(bez + ": " + clean(text(fn[0])).replace(/\n+/g, " / "));
  const num = bez.replace(/^§\s*/, "");
  arts.push({ num, heading: tit, section, body: lines.join("\n"), title: `GenG § ${num} – ${tit}` });
}
arts.forEach((a, i) => {
  const prev = arts[i - 1], next = arts[i + 1];
  const nav = [prev && `vorheriger Paragraf: [[${prev.title}|§ ${prev.num}]]`, next && `nächster Paragraf: [[${next.title}|§ ${next.num}]]`].filter(Boolean).join(" · ");
  a.slug = slugify(a.title);
  a.summary = `Amtlicher Wortlaut von § ${a.num} des Genossenschaftsgesetzes (GenG): ${a.heading}.`;
  a.content = `Quelle: Genossenschaftsgesetz (GenG), amtlicher Text von www.gesetze-im-internet.de; ${STAND}; abgerufen am ${ABGERUFEN}.

## § ${a.num} ${a.heading}

${a.body}

## Einordnung

§ ${a.num} steht im [[Genossenschaftsgesetz]], ${a.section}.

${nav}

## Quellen

- Genossenschaftsgesetz (GenG) in der ${STAND}, amtliche Fassung auf gesetze-im-internet.de (Bundesministerium der Justiz und für Verbraucherschutz / Bundesamt für Justiz), abgerufen am ${ABGERUFEN}: ${SOURCE_URL}__${a.num}.html`;
});
if (arts.length < 150) throw new Error(`Nur ${arts.length} Paragrafen gefunden: Aufbau der Seite hat sich geändert.`);
if (unknown.size) console.warn("Nicht eigens behandelte Auszeichnungen (als Text übernommen):", [...unknown].join(" | "));

const q = (value) => `'${String(value).replace(/'/g, "''")}'`;
const sql = [
  "-- WikiGeno: je Paragraf des Genossenschaftsgesetzes ein Artikel im amtlichen Wortlaut.",
  "-- Erzeugt mit npm run geng:sql. Im Supabase SQL Editor ausführen.",
  "-- Die Artikel werden als Entwurf angelegt; vorhandene Einträge bleiben unverändert.",
  `-- Stand: ${STAND}; abgerufen am ${ABGERUFEN}.`,
  "",
];
for (const a of arts) {
  sql.push(
    `insert into public.articles (slug, title, summary, content, category_id, status) values (${q(a.slug)}, ${q(a.title)}, ${q(a.summary)}, ${q(a.content)}, (select id from public.categories where slug = 'gesetze-und-texte'), 'draft') on conflict (slug) do nothing;`,
    "",
  );
}
writeFileSync(new URL("../supabase/004_geng_paragraphen.sql", import.meta.url), sql.join("\n"), "utf8");
console.log(`supabase/004_geng_paragraphen.sql geschrieben: ${arts.length} Artikel, ${skipped.length} weggefallene Einträge ausgelassen`);
