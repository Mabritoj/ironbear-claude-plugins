# Description templates and bug intake

Descriptions are written in Markdown. Leave out sections that genuinely don't
apply rather than filling them with filler; for bugs, missing required facts
are written as "Not captured".

## Every item gets a description

Never create or leave an Epic or Story with an empty description. When the
user gives little or no detail, write the minimal version from what is known
(the summary, the parent epic and its sibling stories) and mark it as a guess
in the plan:

- **Story:** the `## Goal` section only, as one sentence. Example for
  `Chat - Service Layer Refactor` under the epic
  `Filacrypt - Refactor to Service Layers`:
  `Refactor the chat handler to the service layer architecture.`
- **Epic:** `## Outcome`, `## Scope` (one bullet per child story, with its key)
  and `## Done when`. Add `## Out of scope` only when the user named something.

Don't invent acceptance criteria, files, approaches or links to pad a minimal
description. Add those sections when the user supplies them. Bugs are never
drafted this way: they go through the bug intake below.

## Epic

```markdown
## Outcome
<What is true when this epic is done, in one or two sentences.>

## Scope
- <in scope>

## Out of scope
- <explicitly not included>

## Done when
- <observable check>
```

Summary style: `<Project> - <outcome>`, for example `Filacrypt - Refactor to service layers`.

## Story

```markdown
## Goal
<What changes and why, one short paragraph.>

## Acceptance criteria
- [ ] <testable statement>
- [ ] Tests added or updated

## Notes
<Approach, files likely touched, links. Optional.>
```

`Goal` is required. `Acceptance criteria` and `Notes` are included when the
user gives the detail (see "Every item gets a description" above).

Summary style: imperative and specific, for example
`Move spool handlers to the service layer`, not `Spool stuff`. When the stories
under one epic already share a consistent `<Area> - <epic theme>` pattern (for
example `Chat - Service Layer Refactor`), keep it for new siblings and don't
rewrite the existing ones.

## Bug

### Intake

Before creating a bug, collect the following. Ask for everything that's missing
in **one** message. If the user says something isn't available, record "Not
captured" and move on; only the items marked required block creation.

| Field | Required | Goes to |
|---|---|---|
| What happened vs what was expected | Yes | Description |
| Steps to reproduce | Yes (or "Not reproducible yet") | Description |
| Service / area affected | Yes | Component (derive), Description |
| Error messages or log excerpts | If available | Description (code block) |
| When it started (date, release, or the change after which it began) | If known | Description; Affects versions if a release is named |
| URL where it happens | If it's a web issue | Description |
| Environment (dev / prd, browser and OS, device) | If relevant | Environment field |
| Frequency (always / sometimes / once) | Ask | Description |
| Severity / user impact | Ask | Priority |

Logs: keep the relevant lines only, redact tokens, emails, account IDs and
ARNs that include account numbers before writing them into Jira.

### Template

```markdown
## Summary
<one sentence>

## Steps to reproduce
1.
2.

## Expected
<...>

## Actual
<...>

## Error / logs
```
<relevant lines, redacted>
```

## Context
- Started: <date / release / change, or "Not captured">
- URL: <url, or "n/a">
- Service: <handler / page / widget>
- Frequency: <always | sometimes | once>
```

Summary style: `<where>: <symptom>`, for example
`Scan spool: Web NFC read fails on Pixel 8 after tag rewrite`.

### Priority mapping

| Impact | Priority |
|---|---|
| Data loss, security exposure, production down | Highest |
| Core flow broken, no workaround | High |
| Broken with a workaround | Medium |
| Cosmetic or rare edge case | Low |
