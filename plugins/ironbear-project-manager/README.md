# ironbear-project-manager

Jira project management for the IronBEAR space (`IRB`) through the Atlassian
MCP: create and tag epics, stories and bugs, estimate story points, manage
versioned releases, and move work through the workflow.

Every write is shown as a plan table and waits for approval.

## Install

```bash
claude plugin marketplace add https://github.com/Mabritoj/ironbear-claude-plugins
claude plugin install ironbear-project-manager@ironbear-plugins
```

## Requires

The Atlassian MCP (Rovo) connected with read-write Jira access.

## What's in here

One skill, `skills/ironbear-project-manager/`:

| File | Purpose |
|---|---|
| `SKILL.md` | Rules and workflows (create, bug intake, epic breakdown, releases, transitions, hygiene sweep) |
| `references/jira-operations.md` | MCP operation names, risk tiers, field shapes |
| `references/config.md` | Space facts, status mapping, release prefixes, known setup issues |
| `references/components.md` | Component descriptions (paste into Jira; also the fallback for matching) |
| `references/labels.yaml` | Label library with signals and exclusions |
| `references/story-points.md` | 1 / 2 / 5 / 7 scale and estimating rules |
| `references/templates.md` | Epic, story and bug templates; bug intake checklist |
| `references/releases.md` | Version naming, semver bumps, readiness check, shipping |
