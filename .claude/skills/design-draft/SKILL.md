---
name: design-draft
description: Build or update a page mock-up inside src/app/draft/<page>/ from its DESIGN-REQUEST.md, reusing existing components first, then sync its docs with /design-handoff.
argument-hint: "<page>"
---

# /design-draft (Claude Code entry point)

Read `.agents/skills/design-draft/SKILL.md` and follow it exactly. It ends with `.agents/skills/design-handoff/SKILL.md`, which is not optional. Rules: `docs/ai/DESIGN-RULES.md`.

## Claude Code notes
- The Kimi agent rules in `.agents/agents/kimi-designer.md` apply to the design round: write only inside `src/app/draft/`, reuse before you create, and never delete draft files. A developer who asked you for other work outside the drafts in the same conversation is not limited by this.
- Talk to the requester the way the skill says: plain words and Thai for designers, unless they write in another language.
- The docs-sync hook (`.claude/settings.json` → `scripts/check-draft-docs.mjs`) blocks finishing while a changed draft's docs are out of date. Run `/design-handoff <page>` to fix it.
