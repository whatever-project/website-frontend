#!/usr/bin/env node
/**
 * Live-drift check: has a live page changed since its draft last matched it? Rule: docs/ai/DESIGN-RULES.md §9.
 *
 * The "sync point" (the last time the draft caught up with the real page) is three front-matter lines in the draft's CONTEXT.md.
 * Written by --fingerprint (end of /draft-to-live and /live-to-draft, or by hand after comparing an existing page) and --accept:
 *   live_paths: <the page's live files and folders, comma-separated>
 *   live_fingerprint: <hash of their contents when the draft last matched the live page>
 *   live_synced: <date of that>
 * Drift = the live files' current hash differs from live_fingerprint.
 *
 *   node scripts/check-live-drift.mjs --page <page>                 report one page (exit 1 on drift, else 0)
 *   node scripts/check-live-drift.mjs --fingerprint <page> [--paths a,b]   record the current live state as the sync point
 *   node scripts/check-live-drift.mjs --accept <page> "<reason>"    live change with no design impact: reset + log row
 *   node scripts/check-live-drift.mjs --all                         report every draft page
 *   node scripts/check-live-drift.mjs --write-status                only refresh src/app/draft/dev-tools/live-status.json (predev / prebuild)
 *   node scripts/check-live-drift.mjs --hook prompt|stop            Claude Code hooks (see .claude/settings.json)
 *
 * Every command except --page refreshes live-status.json, which the draft pages' status badge reads.
 */
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..")
const DRAFT_DIR = join(ROOT, "src", "app", "draft")
const STATUS_FILE = join(DRAFT_DIR, "dev-tools", "live-status.json")
const HOOK_SNAPSHOT = join(ROOT, ".claude", ".live-drift-snapshot.json")
const SKIP_DIRS = new Set(["node_modules", ".next", ".git"])

const toPosix = (p) => p.split(sep).join("/")
const today = () => {
  const d = new Date() // local date, not UTC
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
const read = (abs) => (existsSync(abs) ? readFileSync(abs, "utf8") : null)

// ── Pages and front-matter ───────────────────────────────────────────────────

function findPages(dir = DRAFT_DIR, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "dev-tools" || entry.name.startsWith("_") || SKIP_DIRS.has(entry.name)) continue
    const sub = join(dir, entry.name)
    if (existsSync(join(sub, "page.tsx"))) out.push(toPosix(relative(DRAFT_DIR, sub)))
    findPages(sub, out)
  }
  return out
}

const contextFile = (page) => join(DRAFT_DIR, ...page.split("/"), "CONTEXT.md")
const handoffContextFile = (page) => join(ROOT, "docs", "handoffs", page.split("/").pop(), "CONTEXT.md")

function frontMatter(text) {
  const m = text?.match(/^---\r?\n([\s\S]*?)\r?\n---/m)
  if (!m) return {}
  const out = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/)
    if (kv) out[kv[1]] = kv[2].replace(/^"(.*)"$/, "$1")
  }
  return out
}

/** Set (replace or add) front-matter keys of a markdown file, keeping its line endings. */
function setFrontMatter(abs, updates) {
  let text = read(abs)
  if (text === null) return false
  const eol = text.includes("\r\n") ? "\r\n" : "\n"
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/m)
  if (!m) return false
  let block = m[1]
  for (const [key, value] of Object.entries(updates)) {
    const re = new RegExp(`^${key}:.*$`, "m")
    block = re.test(block) ? block.replace(re, `${key}: ${value}`) : `${block}${eol}${key}: ${value}`
  }
  text = text.replace(m[0], `---${eol}${block}${eol}---`)
  writeFileSync(abs, text)
  return true
}

/** Append a row to the CONTEXT.md Iteration log table. */
function appendLogRow(abs, row) {
  const text = read(abs)
  if (text === null) return
  const eol = text.includes("\r\n") ? "\r\n" : "\n"
  const lines = text.split(/\r?\n/)
  const start = lines.findIndex((l) => /^#{2,3}\s/.test(l) && /Iteration log/i.test(l))
  if (start < 0) return
  let last = -1
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) break
    if (lines[i].startsWith("|")) last = i
  }
  if (last < 0) return
  lines.splice(last + 1, 0, row)
  writeFileSync(abs, lines.join(eol))
}

function pageNames(page, ctxText) {
  const dir = join(DRAFT_DIR, ...page.split("/"))
  const th = read(join(dir, "DESIGN-REQUEST.md"))?.match(/^# Design request:\s*(.+)$/m)?.[1]?.trim()
  const en = ctxText?.match(/^# (.+?):\s*dev context/m)?.[1]?.trim()
  return { th: th ?? null, en: en ?? page }
}

// ── Live files ───────────────────────────────────────────────────────────────

/** The page's live files, found from its route: the route file, the view folder it imports, the message files of the view's namespaces. Null if the route does not exist (page not live). */
function defaultLivePaths(ctx) {
  const route = ctx.target_route, group = ctx.route_group
  if (!route?.startsWith("/") || !group) return null
  const routeFile = toPosix(join("src", "app", "[locale]", `(${group})`, ...route.split("/").filter(Boolean), "page.tsx"))
  const routeText = read(join(ROOT, routeFile))
  if (routeText === null) return null
  const paths = [routeFile]
  const view = routeText.match(/from\s+["']@\/views\/([^"']+)["']/)?.[1]
  if (view && existsSync(join(ROOT, "src", "views", view))) {
    const viewDir = toPosix(join("src", "views", view))
    paths.unshift(viewDir)
    const namespaces = new Set()
    for (const f of walk(join(ROOT, viewDir))) {
      for (const m of readFileSync(f, "utf8").matchAll(/useTranslations\(\s*["']([\w-]+)["']/g)) namespaces.add(m[1])
    }
    for (const locale of ["th", "en"]) {
      const msgDir = join(ROOT, "src", "messages", locale)
      if (!existsSync(msgDir)) continue
      for (const file of readdirSync(msgDir)) {
        if (!file.endsWith(".json") || file === "common.json") continue
        try {
          const keys = Object.keys(JSON.parse(readFileSync(join(msgDir, file), "utf8")))
          if (keys.some((k) => namespaces.has(k))) paths.push(toPosix(join("src", "messages", locale, file)))
        } catch {}
      }
    }
  }
  return paths.concat(sharedOnlyLive(paths, ctx))
}

const CODE_FILE = /\.(tsx?|jsx?|mjs)$/
// Shared imports that are plumbing, not design: drafts can't use them, and changes there are developer-only (DESIGN-RULES §9).
const PLUMBING = /^@\/(i18n|api|config|messages)(\/|$)/

/** The `@/...` modules a set of files imports, with the names taken from each: Map("@/utils/validation" → Set("EMAIL_RE", "validateUsername")). "*" = the whole module (namespace, side-effect or dynamic import). */
function sharedImports(files) {
  const out = new Map()
  const add = (spec, names) => {
    if (!out.has(spec)) out.set(spec, new Set())
    for (const n of names) out.get(spec).add(n)
  }
  for (const f of files) {
    if (!CODE_FILE.test(f)) continue
    const text = readFileSync(f, "utf8")
    for (const m of text.matchAll(/import\s+(type\s+)?([\s\S]*?)\s+from\s+["'](@\/[^"']+)["']/g)) {
      if (m[1]) continue // type-only: no runtime or visible effect
      const clause = m[2]
      const names = []
      const named = clause.match(/\{([\s\S]*?)\}/)?.[1]
      if (named) for (const part of named.split(",")) {
        const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim()
        if (name && !part.trim().startsWith("type ")) names.push(name)
      }
      const head = clause.replace(/\{[\s\S]*?\}/, "").replace(/,/g, " ").trim()
      if (/\*\s+as\s+\w+/.test(head)) names.push("*")
      else if (head) names.push("default")
      add(m[3], names)
    }
    for (const m of text.matchAll(/(?:import\s*\(\s*|^\s*import\s+)["'](@\/[^"']+)["']/gm)) add(m[1], ["*"])
  }
  return out
}

/** "@/utils/validation" → "src/utils/validation.ts" (or the component folder "src/components/Parchment"); null if not found. */
function resolveShared(spec) {
  const base = join(ROOT, "src", ...spec.slice(2).split("/"))
  for (const ext of [".ts", ".tsx", ".js", ".jsx"]) if (existsSync(base + ext)) return toPosix(relative(ROOT, base + ext))
  if (existsSync(base)) return toPosix(relative(ROOT, base))
  return null
}

/**
 * Shared files the live page uses in a way its draft doesn't: the live page imports the module, or a name from it, that the
 * draft doesn't import. The draft has its own copy of that part (e.g. signup's _utils/validateUsername.ts instead of
 * validateUsername from @/utils/validation), so a change there reaches the live page only: watch the file.
 * Shared code both use is left out: the draft already gets its changes, watching it would only raise false drift.
 */
function sharedOnlyLive(livePaths, ctx) {
  const draftDir = ctx.draft_url?.startsWith("/draft/") ? join(ROOT, "src", "app", ...ctx.draft_url.split("/").filter(Boolean)) : null
  if (!draftDir || !existsSync(draftDir)) return []
  const live = sharedImports(livePaths.flatMap((p) => walk(join(ROOT, p))))
  const draft = sharedImports(walk(draftDir))
  const out = new Set()
  for (const [spec, names] of live) {
    if (PLUMBING.test(spec)) continue
    const drafted = draft.get(spec)
    if (drafted && (drafted.has("*") || [...names].every((n) => drafted.has(n)))) continue
    const file = resolveShared(spec)
    if (file && !livePaths.some((p) => file === p || file.startsWith(`${p}/`))) out.add(file)
  }
  return [...out].sort()
}

function walk(abs, out = []) {
  if (!existsSync(abs)) return out
  if (statSync(abs).isFile()) return out.concat(abs)
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const sub = join(abs, entry.name)
    if (entry.isDirectory()) walk(sub, out)
    else if (entry.isFile()) out.push(sub)
  }
  return out
}

/** Short hash of the contents of every file under the paths (line endings normalised, so a checkout setting doesn't count as a change). */
function fingerprint(paths) {
  const hash = createHash("sha256")
  for (const p of [...paths].sort()) {
    const files = walk(join(ROOT, p)).map((f) => toPosix(relative(ROOT, f))).sort()
    if (!files.length) hash.update(`missing:${p}\0`)
    for (const f of files) hash.update(`${f}\0`).update(readFileSync(join(ROOT, f), "utf8").replace(/\r\n/g, "\n")).update("\0")
  }
  return hash.digest("hex").slice(0, 12)
}

function git(args) {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()
  } catch {
    return ""
  }
}

// ── State of a page ──────────────────────────────────────────────────────────

/** synced | drift | unknown (live, never compared) | new (not live) */
function pageState(page) {
  const ctxText = read(contextFile(page))
  const ctx = frontMatter(ctxText)
  const recorded = ctx.live_paths ? ctx.live_paths.split(",").map((s) => s.trim()).filter(Boolean) : null
  let state, paths, current = null
  if (recorded && ctx.live_fingerprint) {
    paths = recorded
    current = fingerprint(paths)
    state = current === ctx.live_fingerprint ? "synced" : "drift"
  } else {
    paths = recorded ?? defaultLivePaths(ctx)
    state = paths ? "unknown" : "new"
  }
  const live = state !== "new"
  return {
    page,
    names: pageNames(page, ctxText),
    state,
    live,
    paths,
    current,
    stored: ctx.live_fingerprint ?? null,
    synced: ctx.live_synced ?? null,
    status: ctx.status ?? null,
  }
}

function writeStatus() {
  const pages = {}
  for (const page of findPages().sort()) {
    const s = pageState(page)
    pages[page] = { th: s.names.th, en: s.names.en, state: s.state, synced: s.synced }
  }
  const json = JSON.stringify({ pages }, null, 2) + "\n"
  if (read(STATUS_FILE) !== json) {
    mkdirSync(dirname(STATUS_FILE), { recursive: true })
    writeFileSync(STATUS_FILE, json)
  }
}

const STATE_TEXT = {
  synced: "in sync with the live page",
  drift: "the LIVE PAGE CHANGED since the draft last matched it",
  unknown: "live, but never compared with its draft (no sync point recorded)",
  new: "not live (new page)",
}

function report(s, { details = true } = {}) {
  const lines = [`${s.page} (${s.names.en}): ${STATE_TEXT[s.state]}${s.synced ? `, last matched ${s.synced}` : ""}`]
  if (!details || s.state !== "drift") return lines.join("\n")
  const uncommitted = git(["status", "--porcelain", "--", ...s.paths])
  if (uncommitted) lines.push("  uncommitted changes:", ...uncommitted.split("\n").map((l) => `    ${l}`))
  const commits = s.synced ? git(["log", "--oneline", `--since=${s.synced}`, "--", ...s.paths]) : ""
  if (commits) lines.push(`  commits since ${s.synced}:`, ...commits.split("\n").map((l) => `    ${l}`))
  lines.push(`  Visible change → /live-to-draft ${s.page}. No visible change → node scripts/check-live-drift.mjs --accept ${s.page} "<reason>".`)
  return lines.join("\n")
}

// ── Commands ─────────────────────────────────────────────────────────────────

function requirePage(page) {
  if (!page || !findPages().includes(page)) {
    console.error(`No draft page "${page ?? ""}" (a folder with page.tsx under src/app/draft/).`)
    process.exit(1)
  }
}

function recordFingerprint(page, paths) {
  const values = { live_paths: paths.join(", "), live_fingerprint: fingerprint(paths), live_synced: today() }
  setFrontMatter(contextFile(page), values)
  if (existsSync(handoffContextFile(page))) setFrontMatter(handoffContextFile(page), values)
  return values
}

function cmdFingerprint(page, pathsArg) {
  requirePage(page)
  const s = pageState(page)
  // Without --paths: the page's live files as they are now (they may have grown since the last promotion), plus any path recorded before (e.g. one passed with --paths).
  const fresh = defaultLivePaths(frontMatter(read(contextFile(page))))
  const paths = pathsArg ? pathsArg.split(",").map((p) => p.trim()).filter(Boolean) : fresh || s.paths ? [...new Set([...(fresh ?? []), ...(s.paths ?? [])])] : null
  if (!paths?.length) {
    console.error(`${page}: no live route found for target_route "${frontMatter(read(contextFile(page))).target_route ?? ""}". Pass --paths a,b to name the live files.`)
    process.exit(1)
  }
  const v = recordFingerprint(page, paths)
  writeStatus()
  console.log(`${page}: sync point recorded (${v.live_fingerprint}, ${v.live_synced}) for ${paths.length} path(s):\n  ${paths.join("\n  ")}`)
}

function cmdAccept(page, reason) {
  requirePage(page)
  if (!reason) {
    console.error(`Give a reason: --accept ${page} "<why the live change has no design impact>"`)
    process.exit(1)
  }
  const s = pageState(page)
  if (s.state !== "drift") {
    console.log(report(s, { details: false }))
    console.log("Nothing to accept.")
    return
  }
  recordFingerprint(page, s.paths)
  appendLogRow(contextFile(page), `| — | ${today()} | Live change, no design impact: ${reason.replace(/\|/g, "/")} | Dev |`)
  writeStatus()
  console.log(`${page}: live change accepted as developer-only; sync point reset and logged in CONTEXT.md.`)
}

function cmdPage(page) {
  requirePage(page)
  const s = pageState(page)
  console.log(report(s))
  process.exit(s.state === "drift" ? 1 : 0)
}

function cmdAll() {
  const states = findPages().sort().map(pageState)
  writeStatus()
  console.log(states.map((s) => report(s, { details: false })).join("\n"))
  const drift = states.filter((s) => s.state === "drift")
  if (drift.length) console.log(`\n${drift.length} page(s) drifted: run --page <page> for details.`)
}

// ── Claude Code hooks ────────────────────────────────────────────────────────

function readStdinJson() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}")
  } catch {
    return {}
  }
}

/** UserPromptSubmit: remember the live hash of every page that has a sync point. */
function hookPrompt() {
  const snap = {}
  for (const page of findPages()) {
    const s = pageState(page)
    if (s.current) snap[page] = s.current
  }
  mkdirSync(dirname(HOOK_SNAPSHOT), { recursive: true })
  writeFileSync(HOOK_SNAPSHOT, JSON.stringify({ takenAt: new Date().toISOString(), pages: snap }, null, 2))
  writeStatus()
}

/** Stop: a live page changed in this request and now differs from its sync point → remind once. */
function hookStop() {
  const input = readStdinJson()
  let snap = null
  try {
    snap = JSON.parse(readFileSync(HOOK_SNAPSHOT, "utf8"))
  } catch {}
  writeStatus()
  if (!snap) process.exit(0)
  const flagged = []
  for (const [page, before] of Object.entries(snap.pages ?? {})) {
    if (!findPages().includes(page)) continue
    const s = pageState(page)
    if (s.current && s.current !== before && s.state === "drift") flagged.push(s)
  }
  if (!flagged.length) process.exit(0)
  const names = flagged.map((s) => s.page).join(", ")
  const msg =
    `Live page changed: ${names}. Its draft in src/app/draft/ no longer matches the live page.\n` +
    flagged.map((s) => report(s)).join("\n") +
    `\nIf this is /draft-to-live still in progress, finish it (its last step records the new sync point). Otherwise ask the user which applies: a designer would see the change → run /live-to-draft <page> (copies the visible change into the draft); ` +
    `developer-only change → run node scripts/check-live-drift.mjs --accept <page> "<reason>". Rule: docs/ai/DESIGN-RULES.md §9.`
  if (input.stop_hook_active) {
    console.log(JSON.stringify({ systemMessage: `Live page changed and its draft was not updated: ${names}. Run /live-to-draft <page>, or check-live-drift --accept <page> "<reason>".` }))
    process.exit(0)
  }
  console.error(msg)
  process.exit(2)
}

// ── Main ─────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)
const arg = (name) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

if (args.includes("--hook")) {
  arg("--hook") === "stop" ? hookStop() : hookPrompt()
} else if (args.includes("--fingerprint")) {
  cmdFingerprint(arg("--fingerprint"), arg("--paths"))
} else if (args.includes("--accept")) {
  cmdAccept(arg("--accept"), args[args.indexOf("--accept") + 2])
} else if (args.includes("--page")) {
  cmdPage(arg("--page"))
} else if (args.includes("--all")) {
  cmdAll()
} else if (args.includes("--write-status")) {
  writeStatus()
} else {
  console.log("Usage: --page <page> | --fingerprint <page> [--paths a,b] | --accept <page> \"<reason>\" | --all | --write-status | --hook prompt|stop")
}
