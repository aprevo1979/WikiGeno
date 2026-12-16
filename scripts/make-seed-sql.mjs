// Erzeugt supabase/seed.sql aus content/seed.json.
// Aufruf: npm run seed:sql
import { readFileSync, writeFileSync } from "node:fs";

const seed = JSON.parse(readFileSync(new URL("../content/seed.json", import.meta.url), "utf8"));
const q = (value) => `'${String(value).replace(/'/g, "''")}'`;

const lines = [
  "-- WikiGeno: Startinhalte. Nach schema.sql im Supabase SQL Editor ausführen.",
  "-- Erzeugt aus content/seed.json (npm run seed:sql). Vorhandene Einträge bleiben unverändert.",
  "",
];

for (const c of seed.categories) {
  lines.push(
    `insert into public.categories (slug, name, description, position) values (${q(c.slug)}, ${q(c.name)}, ${q(c.description)}, ${c.position}) on conflict (slug) do nothing;`,
  );
}
lines.push("");

for (const a of seed.articles) {
  lines.push(
    `insert into public.articles (slug, title, summary, content, category_id, status) values (${q(a.slug)}, ${q(a.title)}, ${q(a.summary)}, ${q(a.content)}, (select id from public.categories where slug = ${q(a.category)}), 'published') on conflict (slug) do nothing;`,
    "",
  );
}

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), lines.join("\n"), "utf8");
console.log(`supabase/seed.sql geschrieben: ${seed.categories.length} Kategorien, ${seed.articles.length} Artikel`);
