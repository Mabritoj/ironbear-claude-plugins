# IronBEAR space configuration

Snapshot taken 2026-12-06. Live Jira wins over this file; when they differ,
use Jira's values and tell the user this file needs an update.

## Space

- Key: `IRB`, name: IronBEAR, company-managed (classic) software space
- Board: `IRB board`, id 2, Kanban
- The site's cloudId is resolved at runtime, not stored here (this plugin is published publicly)

## Work types

| Type | Use for | Points |
|---|---|---|
| Epic | Multi-week outcome with child items | No |
| Story | Any deliverable change, including chores | Yes |
| Bug | Defect in shipped or in-progress behaviour | No |

There is no Task or Sub-task type.

## Statuses and intent mapping

| Status | Category | User says |
|---|---|---|
| Reported | To do | "new", "backlog", "reopen", "not started" |
| In Progress | In progress | "start", "working on", "picked up" |
| Closed | Done | "done", "close", "shipped", "won't do" |

If the workflow gains statuses (for example Ready or In Review), read them live
and extend this table.

## Release prefixes

Versions are space-wide, so each name starts with the release unit it belongs to.

| Component(s) | Version prefix | Example |
|---|---|---|
| filacrypt-web, filacrypt-api, filacrypt-chat, filacrypt-infra | `filacrypt-` | `filacrypt-1.1.0` |
| ironbear-site | `ironbear-site-` | `ironbear-site-1.0.0` |
| agentcore-gateway | `agentcore-gateway-` | `agentcore-gateway-0.2.0` |
| agentcore-consumers | `<consumer name>-` | `nanobanana-0.1.0` |
| claude-plugins | `<plugin name>-` (each plugin versions separately, matching its plugin.json) | `aws-sam-0.2.0` |
| xeneon-widgets | `<widget>-widget-` | `prusa-widget-1.1.0` |

## Known issues (as of the snapshot)

1. **Story points screens.** The points field is Story Points
   (`customfield_10043`); it is on the Story layout but not on the Story create
   or edit screen, so it can't be set through the API. The Bug create screen has
   the other field, Story point estimate (`customfield_10016`), which is not
   used. Fix in Space settings > Screens: add `customfield_10043` to the Story
   create and edit screens, and remove `customfield_10016` from the Bug screen.
2. **Board columns don't map the workflow.** Reported and Closed are not mapped
   to any column, so new and closed items don't appear on the board, and the
   Backlog column maps a status (id 10003) the workflow doesn't use. Fix in
   Board settings > Columns: Reported to Backlog/To Do, In Progress to In
   Progress, Closed to Done.
