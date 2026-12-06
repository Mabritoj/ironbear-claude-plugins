# Architecture: four tiers

Each Lambda handler is split into four tiers. A tier may depend only on the tier below it.

```
index            web layer       events in, HTTP responses out, routing, auth, error mapping
orchestrators/   orchestration   one file per route; coordinates services
<domain>-service domain services one per domain; business rules; throws domain errors
data layer       data access     the only code that touches the database / AWS SDK clients
```

## Web layer (`index`)

- Parses the event, creates or reads the correlation ID, handles the OPTIONS preflight, authenticates, matches the route and calls exactly one orchestrator.
- Maps errors to responses in one `catch` block. Domain errors keep their status and message. Anything else becomes a generic 500 so infrastructure details do not leak.
- Defines no `handle*` bodies. Touches no database or SDK client. May call an auth or permission service directly. That is the only service use allowed here.
- Logs through the structured logger only.

## Orchestration layer (`orchestrators/`)

- One file per route, named after its single exported async function: `handleGetTag.js` exports `{ handleGetTag }`.
- Builds the HTTP response (`success`, `requestError`) and echoes the correlation ID.
- Creates service instances once, at module scope.
- Owns **cross-service coordination**: write-backs, choosing between services, changing path on an error. Document the phases in comments. Each service writes only its own data, and the orchestrator holds the flags that connect them.
- Never imports the data layer or an SDK, and never imports another orchestrator. Shared pure helpers go in `util/`.

## Domain services

- One service per domain (for example orders, tags, users), as a class or module with a clear method surface.
- Holds the domain's rules: validation, key building, normalization, pagination.
- Reads and writes through the data layer, never through its own SDK client.
- Throws `httpError(status, message)` for client-facing failures. Never builds an HTTP response or imports the response module.
- Never imports or instantiates another domain service. **Domain Facade exception:** a facade service may receive its subordinate services through its constructor, so the dependency is explicit and can be mocked. Add the subordinate to `ALLOWED_SERVICE_DEPS` in the architecture test.
- Never imports from a handler folder or reaches out with `../`. Shared code is imported by package name.
- Logs through a module-scope logger and accepts `correlationId` on mutating methods.

## Data layer

A thin wrapper over the database client with a table accessor per table. It exposes `get`, `put`, `update`, `delete`, `query`, `scan` and batch and transaction helpers, and takes params without the table name. If the project has none, create one before the first service. Every other tier goes through it.

## Error contract

Three helpers from a small shared module, created if missing:

- `httpError(status, message, details)` marks an error as a deliberate domain error.
- `statusCodeFor(err, fallback)` returns the status for a domain error, otherwise the fallback.
- `clientMessageFor(err)` returns the domain message, otherwise `'Internal server error'`.

## Supporting pieces

- `response` module: `success(status, data, event, extraHeaders)`, `error(...)`, `noContent`, `requestError(status, message, details, event, correlationId)` and `correlationHeaders(correlationId)`. Keep the handler's existing response body shape if clients depend on it.
- `util/logger`: one `createLogger` call shared by the web and orchestration layers.
- `util/`: pure helpers only, with no AWS clients.

## What the tests enforce

`architecture.test.js` turns the rules above into assertions: no data layer or SDK in the web layer or orchestrators, one async function per orchestrator file, every orchestrator wired into the entry file, services free of handler imports and HTTP shaping, no service-to-service imports outside the allow-list, and `util/` kept pure. `routing.test.js` pins each method and path to its orchestrator.
