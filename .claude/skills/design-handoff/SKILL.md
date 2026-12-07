---
name: design-handoff
description: Sync a draft page's DESIGN-REQUEST.md, CONTEXT.md and SUMMARY.th.md with its code as one new round. Use it after ANY change to files in src/app/draft/<page>/, even a one-line tweak from a plain prompt and even if nobody asked for docs, and when the docs-sync hook or check:draft reports a page's docs as out of date.
argument-hint: "<page>"
---

# /design-handoff (Claude Code entry point)

Read `.agents/skills/design-handoff/SKILL.md` and follow it exactly. Rules: `docs/ai/DESIGN-RULES.md` §8.

- No page given: run `node scripts/check-draft-docs.mjs --all` and handle the pages changed in this conversation (or the ones the hook named).
- "What was asked" for `DESIGN-REQUEST.md` = the user's prompt(s) in this conversation that led to the change, in their words. Head the new Request-log entry `### Round N · YYYY-MM-DD · Designer via Claude Code` (or `Dev via Claude Code` if a developer asked) and log the CONTEXT row as "Designer request via Claude Code" (or "Dev request via Claude Code").

## Claude Code notes
- The Kimi agent rules in `.agents/agents/kimi-designer.md` apply to the design round: write only inside `src/app/draft/`, reuse before you create, and never delete draft files. A developer who asked you for other work outside the drafts in the same conversation is not limited by this.
- Talk to the requester the way the skill says: plain words and Thai for designers, unless they write in another language.
- The docs-sync hook (`.claude/settings.json` → `scripts/check-draft-docs.mjs`) blocks finishing while a changed draft's docs are out of date. Run `/design-handoff <page>` to fix it.
