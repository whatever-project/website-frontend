---
name: design-request
description: Start or continue a page design (a "draft" in src/app/draft/<page>/), the same flow as Kimi's /design-request. Finds the existing draft, asks only what is needed, builds the mock-up, and writes the round into DESIGN-REQUEST.md, CONTEXT.md and SUMMARY.th.md.
argument-hint: "[page or note]"
---

# /design-request (Claude Code entry point)

Read `.agents/skills/design-request/SKILL.md` and follow it exactly, including the steps it delegates to `.agents/skills/design-draft/SKILL.md` and `.agents/skills/design-handoff/SKILL.md`. That file is the single source of the design flow, shared with Kimi. Rules: `docs/ai/DESIGN-RULES.md`.

## Claude Code notes
- The Kimi agent rules in `.agents/agents/kimi-designer.md` apply to the design round: write only inside `src/app/draft/`, reuse before you create, and never delete draft files. A developer who asked you for other work outside the drafts in the same conversation is not limited by this.
- Talk to the requester the way the skill says: plain words and Thai for designers, unless they write in another language.
- A clear, specific prompt ("make the title smaller on mobile") is already the confirmed change: skip the checklist and Step 1b's restating message, build it, and run `/design-handoff`. Use the checklist (Step 1) or the scope message (Step 1b) only when the prompt is vague, big (new page, new section, new data or rules), or could reasonably apply to other screens, languages or pages. With no text at all, use Step 0b.
- The docs-sync hook (`.claude/settings.json` → `scripts/check-draft-docs.mjs`) blocks finishing while a changed draft's docs are out of date. Run `/design-handoff <page>` to fix it.
