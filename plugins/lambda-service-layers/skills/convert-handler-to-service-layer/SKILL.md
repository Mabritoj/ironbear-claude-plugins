---
name: convert-handler-to-service-layer
description: Converts an AWS Lambda handler to a layered architecture (thin index web layer, one orchestrator file per route, domain services, no direct database or AWS SDK calls outside the data layer) with architecture and routing-parity tests. Use when the user asks to refactor, convert or migrate a handler to service layers or orchestrators, or asks which handlers are left to convert.
disable-model-invocation: true
---

# Convert Handler to Service Layer

Converts one Lambda handler to four tiers: web layer, orchestrators, domain services, data layer. The rules are in [references/architecture.md](references/architecture.md). Worked code for every step is in [references/worked-example.md](references/worked-example.md). Read both before writing code.

## Invocation

- No argument: run `scripts/handler-status.sh`, pick the handler with the most remaining work, and confirm the choice with the user before starting.
- `<handler>`: convert that handler.
- `<handler> <handleX>`: convert a single route of a large handler.

## Progress checklist

Copy this into your todo list and keep it updated:

```
- [ ] 1. Locate: handler root, shared-code root, tracking doc
- [ ] 2. Baseline: status script and existing tests
- [ ] 3. Inventory: route table
- [ ] 4. Service layer: reuse or create
- [ ] 5. Orchestrators: one file per route
- [ ] 6. Web layer: thin index
- [ ] 7. Packaging
- [ ] 8. Tests: architecture + routing parity, all green
- [ ] 9. Update tracking doc (if any) and report
```

## 1. Locate

Find these from the repo before asking the user anything:

- **Handler root**: the directory that holds one folder per Lambda handler (for example `handlers/`, `src/handlers/`, `functions/`). The status script's `--root` flag takes it.
- **Shared-code root**: where domain services and the data layer live. This may be a `layers/` folder, a `packages/` folder or a `lib/` folder. If handlers have no shared code today, services go in a new `services/` folder beside the handlers.
- **Existing data layer**: a module that wraps the database or SDK clients. Reuse it. If there is none, create a thin one (see the architecture reference).
- **Tracking doc**: a file listing which handlers are converted, if the project keeps one. If there is none, do not invent one. Report in step 9 instead.
- **Language and test runner**: JavaScript or TypeScript, and jest or another runner. The templates are jest. See "Adapting the templates" in step 8.

Ask the user only about what you could not find.

## 2. Baseline

```bash
bash <skill-dir>/scripts/handler-status.sh --root <handler-root> <handler>
```

Save the output for the final report. If the handler has a `test` script, run it now and record what already fails, so you don't later blame pre-existing failures on the refactor.

## 3. Inventory

Read all of the handler's entry file before changing anything. Build this table in your working notes:

| Method | Path | Current function (or inline block) | Auth needed | Services / SDK calls / tables touched |
|---|---|---|---|---|

Also note:
- The **route order** in the current code. Order matters. For example, `/tags/active` must match before `/tags/:id`.
- Public (unauthenticated) routes, and where the auth check sits relative to them.
- Path aliases. Several paths can map to one orchestrator.
- Dead code: unused auth stubs, unused helpers, and `console.*` calls.

This table becomes the `ROUTES` array in `routing.test.js`, so it has to match the current behavior exactly, including quirks.

**Scope check.** If the handler has more than about 15 routes, or its entry file is over about 1,000 lines, do not convert it all at once. Pick one cohesive route group, or the single route named in the argument. Leave the remaining legacy code reachable after the new routes with a `// LEGACY: pending orchestrator extraction` marker, and mark the handler **In progress** in step 9. While legacy code remains, set `LEGACY_IN_PROGRESS = true` in `architecture.test.js`. That skips the two entry-file checks (no data layer, no `handle*` bodies) and keeps every other check. Set it back to `false` on the final slice.

## 4. Service layer

Each domain gets exactly one service.

1. Look in the shared-code root for an existing service for the domain. If one exists, read it fully and reuse it. Add any missing methods to it. Other handlers may already use it, so do not change existing method behavior.
2. If none exists, create one. See the worked example, "Service layer".
3. Data access goes through the project's data layer. If it has no accessor for the table, add one there, reading the table name from the env var the function already uses.
4. If the project already wraps S3, SES, SNS, Lambda invoke or other SDK clients in a shared module, use that instead of creating new SDK clients.

Service rules (the architecture test enforces most of these):
- Throw a domain error with a status (`httpError(status, message)`) for client-facing failures. Never build HTTP responses.
- Never import or instantiate another domain service. The one exception is a constructor-injected Domain Facade, described in the architecture reference.
- Never import anything from a handler folder, and never reach out of the service's own package with `../`.
- Import shared code by package name, not by relative path.
- Create a module-scope logger named for the service, and accept `correlationId` on mutating methods.

If an older service is imported by other functions through a different mechanism (a copied file, a published layer), keep that import working or update those consumers in the same change.

Move logic out of the entry file into the service, not just the raw SDK calls. Key building, validation, normalization and pagination all belong to the domain.

## 5. Orchestrators

Create `orchestrators/handleX.js` for each route in the table:
- The file name matches the single exported async function: `module.exports = { handleX }`.
- The signature is `handleX(correlationId, [authUser], [id...], [body], event)`. Pass only what the route uses.
- Service instances are created at module scope, never inside the function.
- Return the success response, or a request error carrying the correlation ID. Let unexpected errors throw, and the web layer maps them.
- Cross-service coordination (write-backs, conditional service selection, or error-driven path changes) goes here, never in a service.
- No data-layer or database SDK imports, and orchestrators never import other orchestrators. Shared helpers go in `util/`, which must stay pure (no AWS clients).
- Keep a JSDoc header that states the route (`GET /tags/:id`).

Copy behavior exactly, including status codes, response shapes and field names. This is a refactor, not a redesign. If you find a real bug, note it in the report and leave it alone unless the fix is trivial and clearly safe.

## 6. Web layer

Rewrite the entry file in the shape shown in the worked example, "Web layer":
- `correlationId = event.headers?.['x-correlation-id'] || <new uuid>`.
- Return the OPTIONS preflight first, then public routes, then auth, then authenticated routes, keeping the order from the inventory.
- Use a `ROUTE` regex table plus `isCollection()` helpers that tolerate an `/api` prefix if the old code did.
- Make one call per route: `return await handleX(...)`. Do not define any `handle*` bodies in this file.
- Unmatched routes get `404 Not found`. The catch block maps errors to a status and a client-safe message, logs `error` for 5xx and `warn` for 4xx, and returns a request error.
- Log through the structured logger, never `console.*`.
- Delete dead auth stubs and unused imports.

## 7. Packaging

Keep the build working: the function's package manifest and build config must include the new `orchestrators/`, `util/` and shared-code dependencies.

- If the project **bundles shared code into each function** (a Makefile build, `file:` dependencies, or layers), read [references/packaging.md](references/packaging.md).
- If it uses a bundler such as esbuild, make sure the new folders are reachable from the entry file's imports and no config change is needed.
- Do not add new functions, layers or routes as part of a conversion. If the infrastructure template needs a change at all, limit it to env vars or IAM permissions for a table or bucket the function did not touch before.

## 8. Tests

Copy the templates into `<handler-dir>/__tests__/` and fill in the placeholders:

| Placeholder | Where | What to put there |
|---|---|---|
| `__HANDLER__` | both | The handler name. |
| `__SERVICE_LAYERS__` | architecture | Quoted names of the service packages this handler uses, comma-separated. |
| `SHARED_ROOT`, `DATA_LAYER_PACKAGES`, `ALLOWED_SERVICE_DEPS` | architecture | Where shared services live, the package names of the data layer, and permitted service-to-service dependencies. |
| `__ROUTES__` | routing | One row per inventory row: `[method, path, orchestrator, pathParameters]`. |
| `__AUTH_MOCK__` | routing | A mock of whatever the entry file uses to authenticate, driven by `authUserRef`. |
| `__UNMATCHED__` | routing | Method and path pairs that look like routes but are not. |

- `architecture.test.js` checks the layering rules. Add a Domain Facade subordinate to `ALLOWED_SERVICE_DEPS` only if it is constructor-injected. Do not weaken an assertion to make it pass. Fix the code instead.
- Keep unit tests out of `orchestrators/` and out of service package folders, or give them a `.test.js` suffix. The templates skip `*.test.js`, but other tooling may not.
- `routing.test.js` has one row per inventory row, plus OPTIONS, the 401 cases, the 404 cases and error-mapping cases. Its `covers every orchestrator` assertion must pass.
- Add focused unit tests for any orchestrator with branching or cross-service logic, mocking its services.

**Adapting the templates.** The templates are CommonJS jest. For TypeScript, use `ts-jest`, change the file filters from `.js` to `.ts`, and change the `require(...)` patterns in the regexes to match `import ... from` as well. The event shape in `routing.test.js` is API Gateway HTTP API v2 (`rawPath`, `requestContext.http.method`). For REST API (v1) events use `path` and `httpMethod` in `req()` and in the entry file.

Then verify. Every command must pass before step 9:

```bash
cd <handler-dir> && npm test
bash <skill-dir>/scripts/handler-status.sh --root <handler-root> <handler>
```

Also run the project's infrastructure template validation if it has one (for example `sam validate --lint`).

To count as done, the status script must show `sdk=0`, `orch` equal to the number of distinct route functions, and an entry file that holds only routing.

Event-driven handlers (queue, schedule, stream) have no routing table. Create one `orchestrators/handle<Event>.js` for the event body, keep the entry file to parsing, correlation ID and the call, and skip `routing.test.js`. Replace it with a test that feeds a sample event.

## 9. Update the tracking doc and report

If the project has a tracking doc, update it: set the handler's status to `Done` or `In progress (N/M routes)`, fill in the current line and orchestrator counts, and update any "last checked" date. Leave PR links for the user to fill in.

Finish with a short report to the user:
- The routes converted, and any still pending.
- The service packages reused or created, and the methods added.
- The test files added and the pass counts.
- Status-script output before and after.
- Behavior quirks or bugs noticed but deliberately preserved.
- Follow-ups, such as removing the legacy fallthrough or other handlers that can now reuse the new service.
