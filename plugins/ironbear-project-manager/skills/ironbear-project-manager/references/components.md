# Component descriptions

These are the descriptions to paste into each Jira component (Space settings >
Components > edit). The skill reads the live descriptions first and falls back to
this file while Jira's are empty. Keep both in sync.

Format: `Repo | Paths | Covers | Not`. The **Not** line is what separates
neighbouring components; keep it accurate.

## filacrypt-web
Repo: Mabritoj/Filacrypt | Paths: website/
Covers: React + Vite frontend, routes, inventory, scan-spool (Web NFC), filament detail, account settings, auth screens, setup flow, chat UI, design system components, frontend API client and mocks
Not: Lambda handlers or API behaviour (filacrypt-api), chat model/tool logic (filacrypt-chat), CloudFront/hosting resources (filacrypt-infra)

## filacrypt-api
Repo: Mabritoj/Filacrypt | Paths: handlers/identity, handlers/workspace, handlers/permission-authorizer, handlers/health, handlers/cognito-triggers, layers/common, openapi.yaml
Covers: REST API, Lambda handlers, workspace/spool/member/usage CRUD, user and preferences, account deletion, authorizer, shared layer (config, logger, http-responses, event-utils, workspace-auth), service layer refactor
Not: AI chat handler (filacrypt-chat), CloudFormation resources (filacrypt-infra), UI (filacrypt-web)

## filacrypt-chat
Repo: Mabritoj/Filacrypt | Paths: handlers/chat
Covers: AI chat assistant, streaming responses, chat tools, spool search, colour family and vocabulary matching, prompt and model config
Not: chat UI (filacrypt-web), non-chat endpoints (filacrypt-api)

## filacrypt-infra
Repo: Mabritoj/Filacrypt | Paths: template.yaml, infrastructure/, samconfig, docs/deployment.md
Covers: SAM/CloudFormation stacks, Cognito user pool, DynamoDB tables, SES, CloudFront, API custom domain, IAM, deployment and environments (dev/prd)
Not: handler code (filacrypt-api, filacrypt-chat), frontend build config (filacrypt-web)

## ironbear-site
Repo: Mabritoj/IronBEAR | Paths: website/, scripts/, infrastructure/
Covers: ironbear.dev marketing site, hero, methodology, selected work, contact, footer, site deploy scripts and CloudFront hosting
Not: AgentCore resources (agentcore-gateway), plugins (claude-plugins)

## agentcore-gateway
Repo: Mabritoj/ironbear-agentcore | Paths: agentcore/, codepipeline/, prereq-iam/
Covers: Bedrock AgentCore Gateway (MCP), JWT inbound auth against Cognito, Cedar policy engine, gateway logging, CodePipeline deploy, prerequisite IAM
Not: tools and targets registered on the gateway (agentcore-consumers)

## agentcore-consumers
Repo: Mabritoj/AgentCore-NanoBanana and future consumer repos
Covers: services that register GatewayTargets on the shared gateway: Lambda tools, MCP server targets, OpenAPI targets, tool schemas
Not: the gateway itself (agentcore-gateway)

## claude-plugins
Repo: Mabritoj/ironbear-claude-plugins | Paths: plugins/, .claude-plugin/marketplace.json
Covers: Claude Code plugin marketplace, skills, agents, evals, templates for aws-sam, building-icue-widgets, agentcore-consumer, react-design-system, lambda-service-layers, ironbear-project-manager
Not: the projects those plugins are used on

## xeneon-widgets
Repo: Mabritoj/Corsair-Xeneon---Prusa-Widget, Mabritoj/Corsair-Xeneon---Claude-Usage
Covers: Corsair iCUE / Xeneon Edge widgets, manifest and properties, local bridge servers, autostart scripts, .icuewidget packaging
Not: the building-icue-widgets skill itself (claude-plugins), PrusaLink MCP (no component yet)
