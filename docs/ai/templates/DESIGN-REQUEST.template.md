<!--
Request log: what the designer ASKED, in their words, one entry per round. It does not describe the page as it is now
(that is SUMMARY.th.md for designers and CONTEXT.md for devs), so don't copy page details here.
Written by /design-request (round 1: the checklist the designer confirmed) and /design-handoff (every later round: one short entry).
Rules: newest entry on top; never edit or delete an older entry; don't add anything the requester didn't say.
-->
---
page: <kebab-case-name>          # e.g. profile-settings
route_group: public | user | admin
route_path: /<path>              # target live path, e.g. /settings/profile; for a page that is already live: its current path, unchanged
status: designing
created: YYYY-MM-DD
updated: YYYY-MM-DD
round: 1
---

# Design request: <page title in Thai>

## Basics
- **Purpose (one sentence):**
- **Who sees this page:** guest / logged-in user / admin
- **Page type:** new page | revision of an existing draft / live page (live path: `/…`)
- **Related existing page:** (none | /account | …)

## Request log (newest first)

<!-- Later rounds: copy this block to the top of the log. Keep it short: the request in the requester's words, nothing else.
### Round N · YYYY-MM-DD · <Designer via Kimi | Designer via Claude Code | reconstructed from the code>
- <what they asked, in their words (Thai or English as given)>
- Scope: screens all | <sizes> · languages both | <one> · also on: <other page sharing the part> (omit if none)
- Attachments: none | `<file>`: <what it is for>. HTML source: none | `_assets/source/<file>.html`
- Answers to follow-up questions: <only if any were asked>
-->

### Round 1 · YYYY-MM-DD · <Designer via Kimi | Designer via Claude Code>
The checklist as the designer confirmed it (their corrections win over Kimi's defaults). `/design-draft` builds a new page from this entry.

**Language:** Thai + English | Thai only · **Screens:** all | mainly mobile / tablet / desktop

**Attachments:** none | table below. HTML source: none | `_assets/source/<file>.html`
| File | What it is | How to use it |
|---|---|---|
| `<file name>` | mockup / screenshot / copy deck / brand / other | layout reference / exact text / colours … |

**Content, top to bottom**
| # | Section | What it shows | What the user can do | Text source |
|---|---|---|---|---|
| 1 | | | | attachment / written here / [TBD] |

**Data on the page**
| Data item | Example value | Comes from | Changes? |
|---|---|---|---|
| | | server / fixed text | yes / no |

**Special cases:** no data yet: … · loading: … · error: … · success: … · validation: …

**Buttons, links and flow:** <button> → <where> · users come from: … · after <action> they go to: …

**Pop-ups:** none | <name>: closes with X / Esc / tapping outside / asks first

**Rules the system must enforce:** none | <rule, e.g. max 5 tries> (these go to CONTEXT.md §5 back-end requirements)

**Look:** closest existing page: … · elements that don't exist yet: … · images: …

**Open at the time:** [TBD] items (or "none")
