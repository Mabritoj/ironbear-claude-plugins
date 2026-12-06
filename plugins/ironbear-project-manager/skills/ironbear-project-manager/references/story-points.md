# Story points

**Only Stories are estimated.** Epics and Bugs never get points.

Field: **Story Points**, `customfield_10043`. Use this field only.

The site also has **Story point estimate** (`customfield_10016`). Never read or
write it, and never fall back to it. If it carries a value on any item, report
that as a finding rather than copying it across.

Before writing points, confirm `customfield_10043` is editable on the item
(`getJiraIssue` with `includeEditableFields: true`). If it isn't, say the field
is missing from the Story edit screen and don't attempt the write.

## Scale

| Points | Effort | Meaning |
|---|---|---|
| 1 | About a day | Clear change, one area, known approach |
| 2 | 2 to 3 days | A few files or one handler plus tests, little unknown |
| 5 | About a week | Several parts (for example API plus UI), or real unknowns |
| 7 | More than a week | **Too big to start.** Split before it moves to In Progress, or convert to an epic |

Effort is focused working time for one person, including tests and docs, not
calendar time.

## Rules for the skill

- **Round up** between steps: 4 days is a 5, half a day is a 1.
- **Epics get no points.** Their size is the sum of their children.
- **Bugs get no points.** If fixing a bug turns out to be real work (more than
  about a day, or a redesign), propose a linked Story for the fix and estimate
  that. A bug whose cause is unknown can get a linked 1-point `spike` story.
- **Spikes** are 1 or 2, time-boxed. A spike never gets 5 or 7.
- **A 7 is a signal, not an estimate.** When proposing a 7, also propose the
  split in the same plan table.
- **Guessed points are marked as guesses** in the plan table, with the one-line
  reason, so the user can correct them before anything is written.

## Sizing hints

- Single Lambda handler change with tests: usually 1.
- New endpoint (handler, OpenAPI entry, frontend API client, tests): usually 2.
- New frontend feature folder with API wiring: usually 5.
- New SAM nested stack or Cognito/CloudFront change with a deploy to verify: 2 to 5 (infra risk).
- New skill or plugin reference file: 1. New plugin with evals: 5.
