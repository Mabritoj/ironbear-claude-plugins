# lambda-service-layers

Converts an AWS Lambda handler to a layered structure and adds tests that
keep it that way.

## The structure

| Tier | Lives in | Job |
|---|---|---|
| Web layer | `index.js` | Parse the event, authenticate, route, map errors to responses. No business logic. |
| Orchestration | `orchestrators/handleX.js` | One file per route. Calls services and coordinates between them. |
| Domain service | one module per domain | Business rules and validation for one domain. Throws domain errors, never builds HTTP responses. |
| Data layer | a shared data-access module | The only code that touches DynamoDB or other AWS SDK clients. |

## What's in here

One skill, `skills/convert-handler-to-service-layer/`, which is **user-invoked
only**:

```
/convert-handler-to-service-layer              # report status, propose a handler
/convert-handler-to-service-layer orders       # convert the "orders" handler
/convert-handler-to-service-layer orders handleUpdateOrder   # one route of a large handler
```

It produces the orchestrators, a thin `index.js`, the service layer, and two
test files:

- `architecture.test.js` fails when a layering rule is broken (for example, an
  orchestrator importing the data layer).
- `routing.test.js` pins every method + path to the orchestrator that serves
  it, so the rewrite of `index.js` cannot change routing unnoticed.

## What it expects of a project

Nothing project-specific. It looks for the handler root, the shared-code root,
and any tracking document at the start of a run, and asks if it cannot tell.
The tests are jest templates for JavaScript or TypeScript. The rules in
`references/architecture.md` apply to any language.

See `skills/convert-handler-to-service-layer/SKILL.md` for the workflow.
