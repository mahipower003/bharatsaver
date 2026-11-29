import fs from "node:fs";
import path from "node:path";

const SRC = path.join(process.cwd(), "src");

function walk(dir) {
  let files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(walk(full));
    } else if (/\.(ts|tsx|json)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

let changed = 0;
for (const file of walk(SRC)) {
  const orig = fs.readFileSync(file, "utf8");
  const next = orig
    .replace(/August 2026/g, "November 2026")
    .replace(/2026-08-16/g, "2026-11-29");
  if (next !== orig) {
    fs.writeFileSync(file, next, "utf8");
    changed++;
    console.log("Updated:", path.relative(process.cwd(), file));
  }
}
console.log(`Total files updated: ${changed}`);
