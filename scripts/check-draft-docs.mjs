#!/usr/bin/env node
/**
 * Draft docs-sync check: a change to a draft page's code must come with an update of its three docs
 * (DESIGN-REQUEST.md, CONTEXT.md, SUMMARY.th.md). Rule: docs/ai/DESIGN-RULES.md §8 "Docs sync".
 *
 *   node scripts/check-draft-docs.mjs --snapshot [file]   record size+mtime of every file under src/app/draft/
 *   node scripts/check-draft-docs.mjs [--baseline file]   check the pages whose code changed since the snapshot
 *   node scripts/check-draft-docs.mjs --page <path>       check one page's docs (no snapshot), e.g. --page signup
 *   node scripts/check-draft-docs.mjs --clear              remove .draft-docs-baseline.json
 *   node scripts/check-draft-docs.mjs --all               report every page's docs (warnings only, exit 0)
 *   node scripts/check-draft-docs.mjs --hook prompt|stop  Claude Code hooks (see .claude/settings.json)
 *
 * The default baseline is .draft-docs-baseline.json, written by `npm run check:draft -- --snapshot` (Kimi).
 * The Claude Code hooks use .claude/.draft-docs-snapshot.json: UserPromptSubmit takes the snapshot (one request = one round),
 * Stop checks it and blocks (exit 2) until the docs of every touched page are updated.
 *
 * A page is "touched" when any of its files other than the three docs was added, changed or deleted. For a touched page:
 *   (a) all three docs changed since the snapshot
 *   (b) round and updated date are the same in the three files, and round = the newest row of the CONTEXT Iteration log
 *       and the newest "### Round N" entry of the DESIGN-REQUEST Request log; status is the same in CONTEXT.md and DESIGN-REQUEST.md
 *   (c) every file of the page is named in CONTEXT.md (§2 Files, or §2d Unused files)
 * Untouched pages are not checked. Doc-only changes (e.g. a status edit by /draft-to-live) never make a page "touched".
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync, unlinkSync } from "node:fs"
import { basename, dirname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..")
const DRAFT_DIR = join(ROOT, "src", "app", "draft")
const DEFAULT_BASELINE = join(ROOT, ".draft-docs-baseline.json")
const HOOK_SNAPSHOT = join(ROOT, ".claude", ".draft-docs-snapshot.json")
const DOCS = ["DESIGN-REQUEST.md", "CONTEXT.md", "SUMMARY.th.md"]
const SKIP_DIRS = new Set(["node_modules", ".next", ".git"])

const toPosix = (p) => p.split(sep).join("/")
const relDraft = (abs) => toPosix(relative(DRAFT_DIR, abs))

// ── Files and pages ──────────────────────────────────────────────────────────

function walk(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const abs = join(dir, entry.name)
    if (entry.isDirectory()) walk(abs, out)
    else if (entry.isFile()) out.push(abs)
  }
  return out
}

/** Page folders (relative to src/app/draft): every folder with a page.tsx, except dev-tools and `_private` folders. Nested pages allowed. */
function findPages(dir = DRAFT_DIR, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "dev-tools" || entry.name.startsWith("_") || SKIP_DIRS.has(entry.name)) continue
    const sub = join(dir, entry.name)
    if (existsSync(join(sub, "page.tsx"))) out.push(relDraft(sub))
    findPages(sub, out)
  }
  return out
}

/** The deepest page folder that contains the file, or null (draft/layout.tsx, dev-tools, ...). */
function pageOf(relFile, pages) {
  let best = null
  for (const p of pages) if (relFile.startsWith(p + "/") && (!best || p.length > best.length)) best = p
  return best
}

function takeSnapshot() {
  const files = {}
  for (const abs of walk(DRAFT_DIR)) {
    const st = statSync(abs)
    files[relDraft(abs)] = `${st.size}:${Math.round(st.mtimeMs)}`
  }
  return files
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"))
  } catch {
    return null
  }
}

function writeSnapshot(file, pending = []) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify({ takenAt: new Date().toISOString(), pending, files: takeSnapshot() }, null, 2))
}

/** Pages whose code changed since the snapshot, with the changed files and which docs changed. */
function diffSince(base, pages) {
  const now = takeSnapshot()
  const changed = new Set()
  for (const f of Object.keys(now)) if (base[f] !== now[f]) changed.add(f)
  for (const f of Object.keys(base)) if (!(f in now)) changed.add(f)
  const byPage = new Map()
  for (const f of changed) {
    const page = pageOf(f, pages)
    if (!page) continue
    if (!byPage.has(page)) byPage.set(page, { code: [], docs: new Set() })
    const name = f.slice(page.length + 1)
    if (DOCS.includes(name)) byPage.get(page).docs.add(name)
    else byPage.get(page).code.push(name)
  }
  return [...byPage].filter(([, v]) => v.code.length > 0)
}

// ── Doc parsing ──────────────────────────────────────────────────────────────

function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/m)
  if (!m) return {}
  const out = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/)
    if (kv) out[kv[1]] = kv[2]
  }
  return out
}

/** Round numbers of the table rows under the first heading that matches `heading` (until the next `## `). */
function logRounds(text, heading) {
  const lines = text.split(/\r?\n/)
  const start = lines.findIndex((l) => /^#{2,3}\s/.test(l) && heading.test(l))
  if (start < 0) return null
  const rounds = []
  for (const l of lines.slice(start + 1)) {
    if (/^##\s/.test(l)) break
    const m = l.match(/^\|\s*(\d+)\s*\|/)
    if (m) rounds.push(Number(m[1]))
  }
  return rounds
}

/** Round numbers of the DESIGN-REQUEST Request log: every "### Round N" heading (plus the rows of an old-style Iteration history table). */
function requestRounds(text) {
  const rounds = [...text.matchAll(/^###s+Rounds+(d+)/gim)].map((m) => Number(m[1]))
  return rounds.concat(logRounds(text, /Iteration history/i) ?? [])
}

function summaryHeader(text) {
  return {
    round: text.match(/รอบที่:\*\*\s*(\d+)/)?.[1],
    updated: text.match(/อัปเดต:\*\*\s*(\d{4}-\d{2}-\d{2})/)?.[1],
  }
}

/** Problems with a page's docs (b + c), as strings. Empty = consistent. */
function checkDocs(page) {
  const dir = join(DRAFT_DIR, ...page.split("/"))
  const problems = []
  const text = {}
  for (const d of DOCS) {
    const abs = join(dir, d)
    if (existsSync(abs)) text[d] = readFileSync(abs, "utf8")
    else problems.push(`${d} is missing (create it from docs/ai/templates/)`)
  }
  if (problems.length) return problems

  const req = frontMatter(text["DESIGN-REQUEST.md"])
  const ctx = frontMatter(text["CONTEXT.md"])
  const sum = summaryHeader(text["SUMMARY.th.md"])
  const log = logRounds(text["CONTEXT.md"], /Iteration log/i) ?? []
  const hist = requestRounds(text["DESIGN-REQUEST.md"])
  const logMax = log.length ? Math.max(...log) : null
  const histMax = hist.length ? Math.max(...hist) : null

  const rounds = { "DESIGN-REQUEST.md": req.round, "CONTEXT.md": ctx.round, "SUMMARY.th.md": sum.round }
  if (new Set(Object.values(rounds)).size > 1 || Object.values(rounds).some((r) => !r))
    problems.push(`round differs: ${Object.entries(rounds).map(([f, r]) => `${f} ${r ?? "?"}`).join(", ")}`)
  const dates = { "DESIGN-REQUEST.md": req.updated, "CONTEXT.md": ctx.updated, "SUMMARY.th.md": sum.updated }
  if (new Set(Object.values(dates)).size > 1 || Object.values(dates).some((r) => !r))
    problems.push(`updated date differs: ${Object.entries(dates).map(([f, r]) => `${f} ${r ?? "?"}`).join(", ")}`)
  if (logMax !== null && String(logMax) !== ctx.round)
    problems.push(`CONTEXT.md round is ${ctx.round ?? "?"} but its Iteration log goes up to round ${logMax}`)
  if (histMax !== null && String(histMax) !== req.round)
    problems.push(`DESIGN-REQUEST.md round is ${req.round ?? "?"} but its Request log goes up to round ${histMax}`)
  const dupes = [...new Set(log.filter((r, i) => log.indexOf(r) !== i))]
  if (dupes.length) problems.push(`CONTEXT.md Iteration log uses round ${dupes.join(", ")} more than once`)
  const reqDupes = [...new Set(hist.filter((r, i) => hist.indexOf(r) !== i))]
  if (reqDupes.length) problems.push(`DESIGN-REQUEST.md Request log has round ${reqDupes.join(", ")} more than once`)
  if (req.status !== ctx.status) problems.push(`status differs: DESIGN-REQUEST.md ${req.status ?? "?"}, CONTEXT.md ${ctx.status ?? "?"}`)

  // (c) every file of the page (not of a nested page, not the docs, not the designer's HTML sources) is named in CONTEXT.md
  const pages = findPages()
  const unlisted = walk(dir)
    .map(relDraft)
    .filter((f) => pageOf(f, pages) === page)
    .map((f) => f.slice(page.length + 1))
    .filter((f) => !DOCS.includes(f) && !f.startsWith("_assets/source/"))
    .filter((f) => !isListed(text["CONTEXT.md"], f))
  if (unlisted.length) problems.push(`not listed in CONTEXT.md §2 / §2d: ${unlisted.join(", ")}`)
  return problems
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/**
 * Is the page file `f` (relative to the page folder) named in CONTEXT.md? Accepts its file name, a glob entry for one of its
 * folders (`_components/home/*` or `home/*` covers everything below home/), or a numbered series (`avatar-3.png … avatar-8.png`
 * covers avatar-5.png). A bare folder mention (`quill/`) does not count: new files in it must be listed by name.
 */
function isListed(context, f) {
  const name = basename(f)
  if (context.includes(name)) return true
  const parts = f.split("/").slice(0, -1)
  for (let i = 0; i < parts.length; i++) {
    if (i === 0 && parts[i].startsWith("_")) continue // "_components/*" alone would list every component
    if (context.includes(parts.slice(0, i + 1).join("/") + "/*") || context.includes(parts[i] + "/*")) return true
  }
  const series = escapeRe(name).replace(/\d+/g, "\\d+")
  return series !== escapeRe(name) && new RegExp(series).test(context)
}

/** Full report for the touched pages: (a) + (b) + (c). */
function checkTouched(touched) {
  const report = []
  for (const [page, { code, docs }] of touched) {
    const problems = []
    const missing = DOCS.filter((d) => !docs.has(d))
    if (missing.length) problems.push(`code changed (${code.slice(0, 4).join(", ")}${code.length > 4 ? ", …" : ""}) but not updated: ${missing.join(", ")}`)
    problems.push(...checkDocs(page))
    if (problems.length) report.push({ page, problems })
  }
  return report
}

function format(report) {
  return report.map(({ page, problems }) => `  ${page}:\n${problems.map((p) => `    - ${p}`).join("\n")}`).join("\n")
}

const FIX = "Run /design-handoff <page> for each listed page: one new round in all three docs (DESIGN-REQUEST.md, CONTEXT.md, SUMMARY.th.md), same round number and date, a new '### Round N' entry on top of the DESIGN-REQUEST.md Request log in the requester's words, a CONTEXT.md log row, and SUMMARY.th.md rewritten to the current page. Rule: docs/ai/DESIGN-RULES.md §8."

// ── Claude Code hooks ────────────────────────────────────────────────────────

function readStdinJson() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}")
  } catch {
    return {}
  }
}

function hookPrompt() {
  readStdinJson()
  const prev = readJson(HOOK_SNAPSHOT)
  const pending = (prev?.pending ?? []).filter((p) => checkDocs(p).length > 0 || !existsSync(join(DRAFT_DIR, p)))
  writeSnapshot(HOOK_SNAPSHOT, pending)
  // stdout of UserPromptSubmit is added to Claude's context: only speak when something is still open.
  if (pending.length) console.log(`Draft docs still out of date from an earlier request: ${pending.join(", ")}. ${FIX}`)
  process.exit(0)
}

function hookStop() {
  const input = readStdinJson()
  const snap = readJson(HOOK_SNAPSHOT)
  if (!snap) process.exit(0) // no prompt seen yet in this checkout
  const pages = findPages()
  const touched = diffSince(snap.files, pages)
  for (const p of snap.pending ?? []) if (!touched.some(([t]) => t === p)) touched.push([p, { code: ["(earlier request)"], docs: new Set(DOCS) }])
  const report = checkTouched(touched)
  if (!report.length) {
    if (snap.pending?.length) writeFileSync(HOOK_SNAPSHOT, JSON.stringify({ ...snap, pending: [] }, null, 2))
    process.exit(0)
  }
  if (input.stop_hook_active) {
    // Already blocked once in this turn: let Claude stop (no loop), remember the pages for the next request.
    writeFileSync(HOOK_SNAPSHOT, JSON.stringify({ ...snap, pending: report.map((r) => r.page) }, null, 2))
    console.log(JSON.stringify({ systemMessage: `Draft docs are still out of date:\n${format(report)}\nThey will be raised again on the next request.` }))
    process.exit(0)
  }
  console.error(`Draft code changed but its docs are not in sync:\n${format(report)}\n${FIX}`)
  process.exit(2)
}

// ── CLI ──────────────────────────────────────────────────────────────────────

const argv = process.argv.slice(2)
const opt = (name) => {
  const i = argv.indexOf(name)
  return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : true) : undefined
}

if (opt("--hook") === "prompt") hookPrompt()
if (opt("--hook") === "stop") hookStop()

if (opt("--snapshot")) {
  const file = opt("--snapshot") === true ? DEFAULT_BASELINE : resolve(ROOT, opt("--snapshot"))
  writeSnapshot(file)
  console.log(`Draft docs snapshot saved (${toPosix(relative(ROOT, file))}).`)
  process.exit(0)
}

if (opt("--clear")) {
  // Only the Kimi baseline: the Claude Code hook snapshot belongs to the hooks.
  if (existsSync(DEFAULT_BASELINE)) unlinkSync(DEFAULT_BASELINE)
  console.log("Draft docs baseline removed.")
  process.exit(0)
}

if (opt("--page")) {
  const page = toPosix(String(opt("--page"))).replace(/^\/?(src\/app\/)?draft\//, "").replace(/\/$/, "")
  if (!findPages().includes(page)) {
    console.error(`No draft page "${page}" (a folder with page.tsx under src/app/draft/).`)
    process.exit(1)
  }
  const problems = checkDocs(page)
  if (!problems.length) {
    console.log(`check-draft-docs: ${page} docs are in sync.`)
    process.exit(0)
  }
  console.error(`check-draft-docs FAILED:\n${format([{ page, problems }])}\n${FIX.replace("<page>", page)}`)
  process.exit(1)
}

if (opt("--all")) {
  const report = findPages().map((page) => ({ page, problems: checkDocs(page) })).filter((r) => r.problems.length)
  console.log(report.length ? `Draft docs out of sync (warnings):\n${format(report)}` : "All draft docs are in sync.")
  process.exit(0)
}

// Default: check against the baseline
const baselineFile = opt("--baseline") && opt("--baseline") !== true ? resolve(ROOT, opt("--baseline")) : DEFAULT_BASELINE
const base = readJson(baselineFile)
if (!base) {
  console.warn(`warning: no draft docs snapshot (${toPosix(relative(ROOT, baselineFile))}); run with --snapshot at the start of a round. Skipped.`)
  process.exit(0)
}
const report = checkTouched(diffSince(base.files, findPages()))
if (report.length) {
  console.error(`check-draft-docs FAILED: draft code changed but its docs are not in sync:\n${format(report)}\n${FIX}`)
  process.exit(1)
}
console.log("check-draft-docs passed.")
