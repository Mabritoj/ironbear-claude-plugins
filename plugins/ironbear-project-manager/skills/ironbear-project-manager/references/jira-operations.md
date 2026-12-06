# Jira operations (Atlassian MCP)

The Atlassian MCP exposes a few primary tools directly and the rest through
`discover` plus an execute tool matched to the operation's risk tier. Use the
names below as given; if one stops resolving, run `discover` with the goal in
plain words rather than guessing a new name.

## Site context

Resolve the site once per session with `getAccessibleAtlassianResources` and
reuse its `cloudId`. Pass `cloudId` as a top-level argument on every execute
call, beside `name` and `inputs`. Space key: `IRB`.

## Reads (`executeRead`)

| Need | Operation | Key inputs |
|---|---|---|
| Components with descriptions | `listJiraProjectComponents` | `projectIdOrKey: "IRB"` |
| Work types | `listJiraProjectIssueTypesMetadata` | `projectIdOrKey` |
| Fields for a work type (check where the points field is) | `getJiraIssueTypeMetaWithFields` | `projectIdOrKey`, `issueTypeId`, `requiredFieldsOnly: false` |
| Statuses per work type | `listJiraStatuses` | `mode: "project"`, `projectKey: "IRB"` |
| Versions | `getJiraProjectVersions` | `projectIdOrKey`, optional `status: ["unreleased"]`, `query` |
| Valid transitions for an item | `listJiraIssueTransitions` | `issueIdOrKey`, `expand: "transitions.fields"` when a screen may need fields |
| Board columns | `getJiraBoardConfig` | `boardId: 2` |
| Link types | `listJiraIssueLinkTypes` | |

Primary read tools: `getJiraIssue`, `searchJiraIssuesUsingJql`.

## Writes

| Need | Tool / operation | Tier |
|---|---|---|
| Create item | `createJiraIssue` (primary) | write |
| Edit fields (labels, components, points, fixVersions, parent) | `editJiraIssue` (primary) | write |
| Transition | `transitionJiraIssue` (primary), with a transition id from `listJiraIssueTransitions` | write |
| Link two items | `createJiraIssueLink` | `executeWrite` |
| Change an item's level (story to epic) | `convertJiraIssueHierarchy` | check tier via `discover` |
| Create / update / release / archive a version | `manageJiraProjectVersion` with `action` | `executeDestructive` |
| Attach links (PR, runbook) to a version | `manageJiraProjectVersionRelatedWork` | `executeWrite` |

## Not available through the MCP

- Creating or editing **components** (Jira UI: Space settings > Components)
- Editing **screens, workflows or board columns**
- A site-wide **field list**: find custom field IDs per work type with
  `getJiraIssueTypeMetaWithFields`

## Field value shapes

- `components`: `[{"name": "filacrypt-api"}]`
- `fixVersions` / `versions` (Affects versions): `[{"name": "filacrypt-1.1.0"}]`
  or by id, `[{"id": "10000"}]`. Use the id when the same batch renames the
  version, so the edit doesn't depend on the rename.
- `description`: a Markdown string (the default `contentFormat`)
- `labels`: `["tech-debt", "infra"]`
- `parent`: `{"key": "IRB-1"}`
- story points: `{"customfield_10043": 2}` (Story Points; never `customfield_10016`)

Custom fields only appear in issue reads with `view: "evidence"` or `"full"`,
under `fields.customFields`.
