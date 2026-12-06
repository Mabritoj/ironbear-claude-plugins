# Story points

Field: the standard **Story Points** field. Find its ID at runtime with
`getJiraIssueTypeMetaWithFields` (`requiredFieldsOnly: false`) for Story and Bug,
matching the field name "Story Points" (or "Story point estimate"). Cache the ID
for the session. Never hardcode it.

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
- **Bugs get points** once the cause is roughly known. A bug with an unknown
  cause gets a 1-point `spike` story to investigate, or a 2 if the user prefers
  to estimate the bug directly.
- **Spikes** are 1 or 2, time-boxed. A spike never gets 5 or 7.
- **A 7 is a signal, not an estimate.** When proposing a 7, also propose the
  split in the same plan table.
- **Guessed points are marked as guesses** in the plan table, with the one-line
  reason, so the user can correct them before anything is written.

## Sizing hints for these repos

- Single Lambda handler change with tests: usually 1.
- New endpoint (handler, OpenAPI entry, client in website/api, tests): usually 2.
- New frontend feature folder with API wiring: usually 5.
- New SAM nested stack or Cognito/CloudFront change with a deploy to verify: 2 to 5 (infra risk).
- New skill or plugin reference file: 1. New plugin with evals: 5.
