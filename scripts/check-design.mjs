// Scans src/ for patterns that break DESIGN.md. Run with `npm run check:design`.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "src");
const ALLOWED_HEX = new Set(["0a0a0a", "1b5e3b", "ffffff", "fff"]);

const rules = [
  { name: "gradient", re: /gradient/i },
  { name: "shadow", re: /\bshadow-(?!none\b)[a-z0-9[]|box-shadow\s*:(?!\s*none)/ },
  { name: "blur / glassmorphism", re: /\bblur-|backdrop-blur|backdrop-filter/ },
  { name: "banned font", re: /\b(Inter|Roboto|Poppins|Geist)(_Mono)?\b/ },
  { name: "emoji", re: /\p{Extended_Pictographic}/u },
];

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(tsx?|css|mdx?)$/.test(entry.name)) files.push(p);
  }
})(ROOT);

const problems = [];
for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (line.includes("design-ok")) return; // explicit, reviewed exception
    for (const rule of rules) {
      if (rule.re.test(line)) problems.push(`${file}:${i + 1}  ${rule.name}: ${line.trim()}`);
    }
    for (const m of line.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
      if (!ALLOWED_HEX.has(m[1].toLowerCase())) {
        problems.push(`${file}:${i + 1}  off-palette color #${m[1]}`);
      }
    }
  });
}

if (problems.length) {
  console.error(`DESIGN.md violations (${problems.length}):\n` + problems.join("\n"));
  process.exit(1);
}
console.log(`Design check passed (${files.length} files).`);
