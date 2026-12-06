---
name: ironbear-project-manager
description: Plan and manage work in the IronBEAR Jira space (key IRB) through the Atlassian MCP. Creates epics, stories and bugs with the right component, labels, story points (stories only), parent epic and fix version; collects full bug reports; creates, fills and releases versioned releases; and moves work items through the workflow. Use this skill whenever the user wants to add, break down, triage, estimate, tag, move, close or release Jira work for the IronBEAR projects (Filacrypt, IronBEAR site, AgentCore, Claude plugins, Xeneon widgets), even if they only say "add a ticket", "log a bug", "what's left in the release" or "ship filacrypt 1.2".
---

# IronBEAR project manager

Manages the IronBEAR Jira space (key `IRB`) through the Atlassian MCP. The goal is
consistent, well-tagged work items so the Kanban board, releases and release notes
stay trustworthy without manual cleanup.

## Reference files

| Task | Read |
|---|---|
| Any Jira call: operation names, risk tiers, lookups | `references/jira-operations.md` |
| Space facts: work types, statuses, release prefixes | `references/config.md` |
| Choosing labels | `references/labels.yaml` |
| Estimating | `references/story-points.md` |
| Writing descriptions, bug intake | `references/templates.md` |
| Creating, filling or shipping a release | `references/releases.md` |

Load only what the request needs. Creating a story usually needs operations,
config, labels, story points and templates.

## Non-negotiable rules

1. **Plan before writing.** Every create, edit, transition, version change or
   link is shown to the user as a plan table first. Nothing is written until the
   user approves. A plan the user edits is re-shown before writing.
2. **Read live, don't assume.** At the start of a session, read the space's
   components (with descriptions), work types, statuses and versions from Jira.
   The files in `references/` are defaults and fallbacks; live Jira wins when
   they disagree, and the disagreement is mentioned to the user.
3. **Only real values.** Component names, version names and status names come from
   Jira lookups, never from memory. Story points always use `customfield_10043`
   (see `story-points.md`). Labels come
   from `labels.yaml`; a label that is not in the library is proposed to the user
   as a library addition, not silently invented.
4. **Fix versions go on stories and bugs.** An epic gets a fix version only
   when the whole epic ships in that one release. Never use an epic's fix version
   as a substitute for tagging its children.
5. **Transitions target statuses.** List the item's available transitions and
   pick the one whose *destination status* matches the intent. Never pick by
   transition name.
6. **Report what happened.** After writing, list each item key with a link,
   and anything that was skipped or failed.

## Workflows

### A. Create work items (single or batch)

1. Read live components and versions, and (once per session) confirm Story Points
   (`customfield_10043`) is editable on Stories.
2. For each requested item, decide:
   - **Type**: Epic (multi-week outcome, gets children), Story (a deliverable
     change), Bug (something that worked or should work and doesn't). There is
     no Task type in IRB; small chores are Stories.
   - **Component**: match the request against the live component descriptions
     (each has a "Covers:" and a "Not:" part). Use the "Not" part to break ties.
     If a description is empty, say so and ask rather than guess. Exactly one
     component per item; if work truly spans two, split it into two items.
   - **Labels**: zero to three from `labels.yaml`, following its `signals`,
     `applies_to` and `excludes`.
   - **Story points**: Stories only, per `story-points.md`. Epics and Bugs never get points.
   - **Parent**: an existing open epic for the same project (same component or release prefix) when one fits; search
     before proposing a new epic.
   - **Fix version**: only if the user names a release, or an unreleased version
     with that component's prefix is clearly the target. Otherwise leave empty
     (the Kanban rule is: set it when work reaches review or done).
   - **Description**: from the matching template in `templates.md`. Never
     empty: with little detail from the user, write the minimal description
     ("Every item gets a description" in `templates.md`) and mark it as a guess.
3. Show the plan table (see format below). Mark every value that was a guess.
4. On approval, create items in order: epics first, then children with `parent`.
5. Report keys and links.

### B. Log a bug

1. Run the bug intake in `templates.md`. Ask for every missing required field
   **in one message**, not one question at a time. Optional fields that the user
   says are unavailable are recorded as "Not captured", not omitted.
2. Derive component from the service or URL the user gives.
3. Set **Affects versions** when the user knows which release introduced it.
4. Continue from step 3 of workflow A.

### C. Break down an epic

1. Read the epic and its existing children.
2. Propose stories that together deliver the epic's outcome, each sized 1 to 5
   points. Anything that would be 7 is split further.
3. Plan table, approve, create with `parent` set.

### D. Releases

Follow `references/releases.md` for naming, creation, filling, readiness checks
and shipping.

### E. Move work

1. Resolve the item(s), call the transitions lookup for each.
2. Map the user's intent to a destination status (`config.md` has the current
   mapping) and pick the matching transition.
3. If a transition screen requires fields, include them in the plan.
4. Plan table, approve, transition. The response reports the status each item
   actually landed in.

### F. Grooming and hygiene sweep (on request)

For the whole space, or anything more than a handful of items, spawn the
`backlog-groomer` agent (it ships with this plugin) and pass the scope the user
named (whole space, a component, an epic or a release). It is read-only and
returns setup findings, a plan table and a JSON apply payload. Then:

1. Show the user the setup findings and the plan table, including the
   "Needs your input" list. Don't re-run the checks yourself.
2. Let the user approve all, some rows (by number) or none, and edit values.
3. Apply only the approved rows from the payload, in table order: version
   renames first, then field edits, then parent links. Destructive-tier calls
   (versions) follow the same approval.
4. Report what was applied, what failed and what was skipped.

For a quick check of a few items without the agent, search with JQL and
report, without changing anything until approved:
- open stories with no points
- open stories or bugs with no component, or no parent where an epic fits
- open stories or epics with an empty description (`description is EMPTY`)
- bugs or epics that carry points (should be cleared)
- epics that carry a fix version but whose children don't
- items with a fix version whose version is already released
- items in a status that the board does not show (see `config.md`, known issues)

## Plan table format

```
| # | Action | Type | Summary | Component | Labels | Pts | Parent | Fix version |
|---|--------|------|---------|-----------|--------|-----|--------|-------------|
| 1 | create | Story | Move spool handlers to service layer | filacrypt-api | tech-debt | 2 | IRB-1 | filacrypt-1.1.0 |
| 2 | create | Bug | Scan spool: NFC read fails after tag rewrite | filacrypt-web | | - | | |
```

Below the table: one line per guessed value ("Pts 2 is a guess: no size given")
and any library additions being proposed. For transitions, use columns
`Key | From | To | Transition`. For versions, `Action | Version | Dates | Items`.

## When something is missing

- Story points field not on the Story create or edit screen: say so and give the
  fix (`config.md`, known issues). Create the story without points only if the
  user agrees, and list it in the report as needing an estimate.
- A component the request clearly needs does not exist: propose it with a
  description draft in the same `Covers: ... Not: ...` format as the existing
  ones (Jira limits descriptions to about 255 characters). Components can't be
  created through the MCP; the user adds it in Space settings > Components.
- Atlassian MCP not connected: say so plainly and stop; don't fall back to
  writing a list in chat as if it were done.
