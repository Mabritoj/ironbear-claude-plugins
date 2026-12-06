# ironbear-plugins

Claude Code plugin marketplace: skills, agents, slash
commands, hooks, and MCP server configs, each packaged as its own
installable plugin.

## Install

Add this repo as a marketplace once, then install whichever plugins you want:

```bash
claude plugin marketplace add https://github.com/Mabritoj/ironbear-claude-plugins
```

Then run the install command for whichever plugin you want from the table below.

## Plugins

| Plugin | Description | Contents | Install |
|---|---|---|---|
| [`aws-sam`](plugins/aws-sam) | Scaffolding, writing, and reviewing AWS SAM (Serverless Application Model) projects using Node.js/TypeScript conventions. | Skill | `claude plugin install aws-sam@ironbear-plugins` |
| [`building-icue-widgets`](plugins/building-icue-widgets) | Scaffold, build, debug, and package Corsair iCUE / Xeneon Edge widgets (QtWebEngine sandbox). | Skill | `claude plugin install building-icue-widgets@ironbear-plugins` |
| [`agentcore-consumer`](plugins/agentcore-consumer) | Guidance for building services (Lambda, MCP server, OpenAPI, API Gateway targets) that plug into an AgentCore Gateway via its CloudFormation exports. | Skill | `claude plugin install agentcore-consumer@ironbear-plugins` |
| [`react-design-system`](plugins/react-design-system) | Build, audit, extend or align a React + TypeScript design system: tokens, themes, primitive components, guardrail tests, Claude Design sync. | Skill, Agent | `claude plugin install react-design-system@ironbear-plugins` |
| [`lambda-service-layers`](plugins/lambda-service-layers) | Convert an AWS Lambda handler to a layered structure: thin web layer, one orchestrator per route, domain services, data layer, with architecture and routing-parity tests. | Skill | `claude plugin install lambda-service-layers@ironbear-plugins` |
| [`ironbear-project-manager`](plugins/ironbear-project-manager) | Jira project management for the IronBEAR space: create and tag epics, stories and bugs, story points, versioned releases and transitions via the Atlassian MCP. | Skill, Agent | `claude plugin install ironbear-project-manager@ironbear-plugins` |
| [`warhammer-box-intake`](plugins/warhammer-box-intake) | Catalog Warhammer 40K and Age of Sigmar boxes into the IronBEAR Confluence Warhammer section: intake a box from a photo, check who owns a unit or kit, and update hobby status. | Skill | `claude plugin install warhammer-box-intake@ironbear-plugins` |
| [`paint-inventory-intake`](plugins/paint-inventory-intake) | Add or update hobby paints in the IronBEAR Confluence Paints database from a paintRack export, list or photo, using the Paint Lines database for Type and Airbrush Ready. | Skill | `claude plugin install paint-inventory-intake@ironbear-plugins` |
| [`miniature-intake`](plugins/miniature-intake) | Catalog non-Warhammer miniatures into the IronBEAR Confluence Miniature Painting section: display pieces and board game or miniature game minis, ownership checks and hobby status. Hands 40K and AoS to warhammer-box-intake. | Skills | `claude plugin install miniature-intake@ironbear-plugins` |

`plugins/_template/` is also present but is a starter scaffold, not an
installable plugin — see [Adding a new plugin](#adding-a-new-plugin).

## Repo layout

```
.claude-plugin/marketplace.json   # registers every plugin below
plugins/
  _template/                      # starter scaffold — not installable, copy from it
  <plugin-name>/
    .claude-plugin/plugin.json
    skills/<skill-name>/SKILL.md
    agents/<agent-name>.md
    commands/<command-name>.md
    hooks/hooks.json
    .mcp.json
```

Each plugin only includes the subfolders it actually needs.

## Adding a new plugin

1. Copy `plugins/_template/` to `plugins/<new-plugin-name>/`.
2. Edit `.claude-plugin/plugin.json` and delete whichever content-type
   folders don't apply.
3. Register it in `.claude-plugin/marketplace.json`:
   ```json
   {
     "name": "<new-plugin-name>",
     "description": "<one-line description>",
     "source": "./plugins/<new-plugin-name>"
   }
   ```
4. Add a row for it to the [Plugins](#plugins) table above, including
   its install command: `claude plugin install <new-plugin-name>@ironbear-plugins`
5. Validate: `claude plugin validate plugins/<new-plugin-name> --strict`
6. Commit.
