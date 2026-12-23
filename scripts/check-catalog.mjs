// Sanity check on a freshly built static/data/catalog.json, run in CI before
// the site is built and deployed. It catches a DrawTabData change that would
// publish a broken or gutted catalog: missing sections, far fewer records than
// normal, duplicate ids, recommendations pointing at entities that no longer
// exist (build-data.mjs reports those as "issues").
//
//   node scripts/check-catalog.mjs                 (checks static/data/catalog.json)
//   node scripts/check-catalog.mjs path/to/catalog.json
//
// Exits 1 and lists every problem it finds. The floors are deliberately loose:
// they are about half of what the catalog held when this was written (110
// tablets, 26 pens, 24 families), so normal edits never trip them. Raise them
// if the catalog grows a lot.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FLOORS = { items: 50, pens: 12, families: 12 };

/** Returns a list of problems; empty means the catalog looks deployable. */
export function checkCatalog(c) {
  const problems = [];
  if (!c || typeof c !== "object") return ["catalog is not a JSON object"];

  if (!c.source?.drawTabDataCommit) problems.push("source.drawTabDataCommit is missing (was DrawTabData a git checkout?)");
  if (!c.builtAt || Number.isNaN(Date.parse(c.builtAt))) problems.push("builtAt is missing or not a date");

  for (const [key, min] of Object.entries(FLOORS)) {
    const list = c[key];
    if (!Array.isArray(list)) {
      problems.push(`${key} is not a list`);
      continue;
    }
    if (list.length < min) problems.push(`${key} has ${list.length} records, expected at least ${min}`);
    const seen = new Set();
    list.forEach((r, i) => {
      if (!r?.id) problems.push(`${key}[${i}] has no id`);
      else if (seen.has(r.id)) problems.push(`${key} has a duplicate id ${r.id}`);
      else seen.add(r.id);
      if (!r?.name) problems.push(`${key}[${i}] (${r?.id ?? "no id"}) has no name`);
    });
  }

  if (Array.isArray(c.items)) {
    const rated = c.items.filter((t) => t.rating).length;
    if (rated === 0) problems.push("no tablet has a rating (DrawTabData data/recommendations missing?)");
  }

  for (const metric of ["IAF", "MAX"]) {
    if (!c.pressureTiers?.[metric]?.length) problems.push(`pressureTiers.${metric} is missing (DrawTabData data/reference/pressure-tiers.json)`);
  }

  if (!Array.isArray(c.issues)) problems.push("issues is not a list");
  else for (const i of c.issues) problems.push(`build-data issue: [${i.page}] ${i.label}: ${i.issue}`);

  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const file = process.argv[2] ?? path.join(root, "static", "data", "catalog.json");
  const catalog = JSON.parse(fs.readFileSync(file, "utf8"));
  const problems = checkCatalog(catalog);
  if (problems.length) {
    console.error(`${file} failed the sanity check:`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(
    `Catalog OK: ${catalog.items.length} tablets, ${catalog.pens.length} pens, ${catalog.families.length} families, DrawTabData ${catalog.source.drawTabDataCommit}.`,
  );
}
