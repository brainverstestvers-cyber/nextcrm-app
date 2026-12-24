import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const skip = new Set(["node_modules", ".next", ".git", ".codex", ".agents", "supabase"]);
const references = [];
async function walk(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (skip.has(entry.name) || entry.isSymbolicLink()) continue;
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (/\.(?:ts|tsx)$/.test(entry.name)) {
      const source = await readFile(file, "utf8");
      if (!/prismadb|prismaBase|@prisma\/client|PrismaClient|prismaAdapter/.test(source)) continue;
      references.push({ file: path.relative(root, file).replaceAll("\\", "/"), transactionOrRawSql: /\$(?:transaction|queryRaw|executeRaw)/.test(source), test: /(?:__tests__|tests)\//.test(file.replaceAll("\\", "/")) });
    }
  }
}
await walk(root);
references.sort((a, b) => a.file.localeCompare(b.file));
const report = { remainingFiles: references.length, transactionOrRawSqlFiles: references.filter((item) => item.transactionOrRawSql).length, references };
if (process.argv.includes("--write")) await writeFile(path.join(root, "docs/supabase-migration-inventory.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ remainingFiles: report.remainingFiles, transactionOrRawSqlFiles: report.transactionOrRawSqlFiles, migrationComplete: !references.length }));
if (process.argv.includes("--check") && references.length) process.exitCode = 1;
