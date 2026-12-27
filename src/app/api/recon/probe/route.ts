import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set([
  "node_modules", ".git", ".next", "dist", "build", "out", "coverage",
  "__pycache__", ".venv", "venv", ".cache", ".turbo", "vendor", "target", "data",
]);

const ROUTE_RE = /(?:^|\/)(?:route\.(?:ts|js)|urls\.py|routes?\.(?:ts|js|py|go)|.*controller\.(?:ts|js|py|php))$/i;
const SCHEMA_RE = /(?:^|\/)(?:schema\.(?:ts|js|prisma|sql)|models?\.(?:ts|js|py|php)|migrations?\/.*)$/i;
const CONTRACT_ROOT = ["AGENTS.md", "CLAUDE.md", "DESIGN.md", "README.md", "PRD.md"];
const DOC_KEYWORDS = /kontrak|contract|prd|module|adding|architecture|convention|design/i;

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { repo_path?: string };
  const raw = String(body.repo_path ?? "").trim().replace(/^["']|["']$/g, "");
  if (!raw) {
    return NextResponse.json({ error: "Masukkan path folder lokal atau URL Git repo." }, { status: 400 });
  }

  // Git URL mode — validasi format tanpa melakukan clone dulu agar instan
  if (/^https?:\/\/\S+$/i.test(raw)) {
    const clean = raw.replace(/\.git\/?$/i, "").replace(/\/+$/, "");
    const inferredName = clean.split("/").pop() || "repo";
    return NextResponse.json({
      ok: true,
      mode: "git_url",
      repo_path: raw,
      inferred_name: inferredName,
      stack: ["Git Repository"],
      files_scanned: 0,
      routes_count: 0,
      schemas_count: 0,
      contract_files: [],
      sensitive_ignored: true,
      note: "URL valid — shallow clone & AI Recon 2-pass akan berjalan otomatis saat proyek dibuat.",
    });
  }

  let stat;
  try {
    stat = await fs.stat(raw);
  } catch {
    return NextResponse.json({ error: `Folder tidak ditemukan atau tidak bisa diakses: ${raw}` }, { status: 400 });
  }
  if (!stat.isDirectory()) {
    return NextResponse.json({ error: "Path harus berupa folder root repository, bukan file." }, { status: 400 });
  }

  const stack = new Set<string>();
  const contractFiles: string[] = [];
  let hasEnvFile = false;
  let filesScanned = 0;
  let routesCount = 0;
  let schemasCount = 0;

  // Cek root contract & manifest files
  try {
    const rootEntries = await fs.readdir(raw);
    for (const f of CONTRACT_ROOT) {
      if (rootEntries.includes(f)) contractFiles.push(f);
    }
    if (rootEntries.some((e) => e === ".env" || e.startsWith(".env."))) {
      hasEnvFile = true;
    }

    if (rootEntries.includes("package.json")) {
      try {
        const realRoot = await fs.realpath(raw);
        const realPkg = await fs.realpath(path.join(realRoot, "package.json"));
        const rootWithSep = realRoot.endsWith(path.sep) ? realRoot : realRoot + path.sep;
        const inside =
          process.platform === "win32"
            ? realPkg.toLowerCase().startsWith(rootWithSep.toLowerCase())
            : realPkg.startsWith(rootWithSep);
        const pkgStat = inside ? await fs.stat(realPkg) : null;
        if (!pkgStat || !pkgStat.isFile() || pkgStat.size > 1_000_000) throw new Error("skip package.json");
        const pkg = JSON.parse(await fs.readFile(realPkg, "utf8")) as {
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
        };
        const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
        if (deps.next) stack.add("Next.js");
        else if (deps.react) stack.add("React");
        if (deps.vue || deps.nuxt) stack.add(deps.nuxt ? "Nuxt" : "Vue");
        if (deps.svelte) stack.add("Svelte");
        if (deps.typescript) stack.add("TypeScript");
        if (deps["drizzle-orm"]) stack.add("Drizzle");
        if (deps.prisma || deps["@prisma/client"]) stack.add("Prisma");
        if (deps.tailwindcss) stack.add("Tailwind");
        if (deps["better-sqlite3"]) stack.add("SQLite");
        if (deps.express || deps.fastify || deps.hono) stack.add("Node API");
      } catch {}
    }
    if (rootEntries.includes("composer.json")) {
      stack.add("PHP / Laravel");
    }
    if (rootEntries.includes("pyproject.toml") || rootEntries.includes("requirements.txt")) {
      stack.add("Python");
    }
    if (rootEntries.includes("go.mod")) stack.add("Go");
    if (rootEntries.includes("pubspec.yaml")) stack.add("Flutter");
    if (rootEntries.includes("Cargo.toml")) stack.add("Rust");

    // Docs kontrak
    if (rootEntries.includes("docs")) {
      const docsEntries = await fs.readdir(path.join(raw, "docs")).catch(() => []);
      for (const e of docsEntries) {
        if (e.endsWith(".md") && DOC_KEYWORDS.test(e)) {
          contractFiles.push(`docs/${e}`);
        }
      }
    }
  } catch {}

  // Quick bounded walk (max depth 4, max 800 files) untuk hitung routes & schemas
  async function walk(dir: string, rel: string, depth: number) {
    if (depth > 4 || filesScanned >= 800) return;
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const ent of entries) {
      if (filesScanned >= 800) return;
      if (ent.isDirectory()) {
        if (IGNORE_DIRS.has(ent.name)) continue;
        await walk(path.join(dir, ent.name), rel ? `${rel}/${ent.name}` : ent.name, depth + 1);
      } else {
        filesScanned++;
        const fullRel = rel ? `${rel}/${ent.name}` : ent.name;
        if (ROUTE_RE.test(fullRel)) routesCount++;
        if (SCHEMA_RE.test(fullRel)) schemasCount++;
      }
    }
  }
  await walk(raw, "", 0);

  return NextResponse.json({
    ok: true,
    mode: "local",
    repo_path: raw,
    inferred_name: path.basename(raw) || "repo",
    stack: stack.size ? Array.from(stack) : ["Source Code"],
    files_scanned: filesScanned,
    routes_count: routesCount,
    schemas_count: schemasCount,
    contract_files: contractFiles.slice(0, 12),
    has_env_detected: hasEnvFile,
    sensitive_ignored: true,
  });
}
