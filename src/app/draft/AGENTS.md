# Draft pages: read before changing anything here

Every folder with a `page.tsx` here is a design draft. Full rules: `docs/ai/DESIGN-RULES.md`.

- **Any change to a draft page's files is a design round**, whether Kimi or Claude Code makes it, and whether or not a skill was named ("make the title bigger" counts).
- **Finish every round with `/design-handoff <page>`**, unasked. It updates the page's three docs:
  - `DESIGN-REQUEST.md`: a request log. Add one short `### Round N · date · who` entry on top, in the requester's words (your user's prompt is the designer's words). Never edit older entries; don't describe the page here.
  - `CONTEXT.md`: the dev facts from the code, including §2b, the full list of differences from the live page.
  - `SUMMARY.th.md`: Thai, for the designers; it describes the page as it is now.
- **One round = one request**: the same new round number and the same date in all three files, plus one new `### Round N` entry in the DESIGN-REQUEST.md Request log and one new row in the CONTEXT.md Iteration log. A hook (`scripts/check-draft-docs.mjs`) blocks finishing until they match.
- Write only inside `src/app/draft/` during a design round. Anything outside goes under "Needs dev" in `CONTEXT.md`.
- **Never delete anything in a draft folder.** Files a round no longer uses go under `CONTEXT.md` §2d "Unused files". Only the dev team deletes drafts, and only when they say so.
- A draft of a live page stays the source for later changes to that page: edit the draft, never rebuild it from live code. Developers apply it with `/draft-to-live`.
- **Changes a developer makes on the live page** are copied back into the draft with `/live-to-draft <page>` (DESIGN-RULES §9). The box above the Dev Tools button on each draft page shows whether the draft still matches the live page. Never touch the `live_paths` / `live_fingerprint` / `live_synced` lines in `CONTEXT.md`: only `scripts/check-live-drift.mjs` writes them.
