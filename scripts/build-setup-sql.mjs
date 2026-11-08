// Concatenates all migrations + seed into supabase/setup.sql, so the whole database
// can be created by pasting one file into the Supabase SQL editor.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "supabase/migrations");
const parts = fs
  .readdirSync(dir)
  .sort()
  .map((f) => `-- >>> ${f}\n${fs.readFileSync(path.join(dir, f), "utf8")}`);
parts.push(`-- >>> seed.sql\n${fs.readFileSync(path.join(root, "supabase/seed.sql"), "utf8")}`);

const header = `-- GENERATED FILE: run \`npm run db:setup-sql\` to rebuild. Do not edit by hand.
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Run it once on a fresh project.\n\n`;
fs.writeFileSync(path.join(root, "supabase/setup.sql"), header + parts.join("\n\n"));
console.log("Wrote supabase/setup.sql");
