# Releases (Jira versions)

A Jira "release" and a "version" are the same object. Items join a release
through their **Fix versions** field.

## Naming

`<prefix><major>.<minor>.<patch>`, with the prefix from `config.md`
(for example `filacrypt-1.2.0`). A codename or theme ("Service Layer Refactor")
goes in the version **description**, not the name.

### Choosing the number

Look up the latest version with the same prefix (released or not) and bump:

| Contents | Bump |
|---|---|
| Any item labelled `breaking` | major |
| Any Story (new behaviour) | minor |
| Bugs and non-behaviour stories only (`tech-debt`, `docs`, `testing`, `dependencies`) | patch |

The first version for a prefix is `0.1.0` unless the project already has a
version number (for example a plugin's plugin.json `version`), in which case continue
from that number. When the bump is ambiguous, show both options in the plan.

## Lifecycle

### 1. Create
`manageJiraProjectVersion`, `action: "create"`, with `projectIdOrKey`, `name`,
`description`, optional `startDate` and `releaseDate` (yyyy-mm-dd). Destructive
tier: plan first.

### 2. Fill
Set `fixVersions` on stories and bugs (not just the epic). Default moment: when
the item moves to In Progress or Closed for work that's clearly part of the
release; at planning time only when the user names the release.

### 3. Readiness check (before shipping)
Report, from a JQL search on `fixVersion = "<name>"`:
- items not yet Closed, grouped by status
- stories with no points, and any item with no component
- epics in the version whose children aren't in it (or the reverse)
- Bugs with `Affects versions` equal to this version that are still open

Verdict line: **Ready**, **Ready with conditions** (list them), or **Not ready**.

### 4. Ship
`manageJiraProjectVersion`, `action: "release"`, `releaseDate` today unless
given. If open items remain, the plan must name where they go:
`moveUnfixedIssuesTo` with the next version's id (create it first if needed).
Moving is not undone by un-releasing, so it is called out explicitly in the plan.

### 5. Archive
Only on request, for versions that no longer need to appear in pickers.

## Release notes

When asked, build release notes from the version's Closed items grouped as
Features (Stories), Fixes (Bugs), and Maintenance (tech-debt, dependencies,
docs, testing). One line per item: `IRB-12 Summary`.
