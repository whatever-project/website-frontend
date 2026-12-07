<!--
Written by `/design-handoff` at the end of every design round, by Kimi or Claude Code (overwrite in place; append to the Iteration log; same round and date as DESIGN-REQUEST.md and SUMMARY.th.md).
Audience: the frontend dev who will promote this page. Be factual, list paths, don't sell.
Later stages (draft-to-live, api-handoff) update `status` and put a copy of this file in docs/handoffs/<page>/. The draft folder and this file stay in place as the designers' reference.
-->
---
page: <kebab-case-name>
status: designing          # designing | ready-for-dev | in-dev | promoted | backend-todo | backend-in-progress | backend-done
route_group: public | user | admin
target_route: /<path>
draft_url: /draft/<path>
round: 1
updated: YYYY-MM-DD
# Sync point (DESIGN-RULES §9). Leave empty: written only by scripts/check-live-drift.mjs (--fingerprint, --accept) once the page is live.
live_paths:
live_fingerprint:
live_synced:
---

# <Page name>: dev context

## 1. What this page is
(2–3 sentences. What was asked, round by round, is in the `DESIGN-REQUEST.md` Request log.)

## 2. Files in the draft
| File | Purpose |
|---|---|
| `page.tsx` | Page |
| `_components/<Name>.tsx` | … |
| `_mock/<name>.ts` | Mock data |
| `_assets/<file>` | Attached image |

## 2b. Changes since promotion (what the dev applies to the live page; "n/a" for a brand-new page)
For a page that is live (a revision of an existing live page, or promoted before), this is the **complete, current list of differences between this draft and the live page**. Rewrite it every round, not only for the latest round. Mark items added in a round with "(round N)". After `/draft-to-live` promotes the page, the list starts again from that promotion. Everything not listed is the same as live. A dev may have edited the live page since, so the dev compares before applying. Rules: `docs/ai/DESIGN-RULES.md` §8.
| Round | File (draft) | What changed | Why / who asked |
|---|---|---|---|
| | | | |

## 2d. Unused files (dev may delete)
Files in the draft that nothing imports any more. Kimi never deletes; the dev team decides.
- none

## 3. Reused (already in the repo)
| What | Path | Used for |
|---|---|---|
| `ParchShell` | `@/components/Parchment` | Page frame |

## 4. New elements (not in the repo before this draft)
| Element | Path | Why existing ones didn't fit | Promote to shared? |
|---|---|---|---|
| | `_components/…` | | yes / no / maybe |

New colours / fonts / spacing / animations / CSS (anything beyond `docs/ai/COMPONENTS.md`):
- none

## 5. Needs dev (couldn't be done inside the draft)
- none

## 6. Page states
| State | Trigger | What the draft shows |
|---|---|---|
| Empty | | |
| Loading | | |
| Error | | |
| Success | | |

## 7. Mock data → API entities
Shape of the mock data in `_mock/`, and the real entity it likely maps to. This feeds `api-handoff`.

| Mock field | Type | Likely API source | Notes |
|---|---|---|---|
| | | | |

User actions that will need an endpoint:
| Action (UI) | Likely call | Notes |
|---|---|---|
| | | |

## 8. Thai strings to move to i18n
(Group by section; the dev will turn these into `messages/th/<page>.json` and `messages/en/<page>.json`.)
- 

## 9. Assumptions and open questions
- **Assumed (designer to confirm):**
- **Open:**

## 10. Iteration log
| Round | Date | What changed | Why / who asked |
|---|---|---|---|
| 1 | YYYY-MM-DD | First version | Initial request |
