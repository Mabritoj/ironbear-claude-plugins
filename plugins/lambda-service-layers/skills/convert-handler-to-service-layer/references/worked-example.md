# Worked example

A small `tags` handler in the target shape. Names are illustrative. Adapt paths and the auth call to the project.

## Target layout

```
<handler-root>/<handler>/
  index.js                 web layer only
  response.js              success / error / requestError / correlationHeaders
  util/logger.js           one createLogger for web + orchestration
  util/http.js             parseJsonBody and other pure helpers
  orchestrators/handleX.js one per route
  __tests__/architecture.test.js
  __tests__/routing.test.js
  package.json             dependencies on shared services + test config

<shared-root>/<domain>-service/
  package.json             name + main match the directory
  <domain>-service.js
```

## Web layer

```js
'use strict';

const { v4: uuidv4 } = require('uuid');
const { error, requestError } = require('./response');
const { logger } = require('./util/logger');
const { statusCodeFor, clientMessageFor } = require('utils');
const { getAuthUser } = require('./auth'); // whatever the handler already uses

const { handleListTags } = require('./orchestrators/handleListTags');
const { handleGetTag } = require('./orchestrators/handleGetTag');
// ...one require per orchestrator, grouped by resource

// Each pattern tolerates an `/api` prefix that survived path normalisation.
const ROUTE = {
  tag: /^\/(api\/)?tags\/[^/]+$/,
  tagToggle: /^\/(api\/)?tags\/[^/]+\/toggle$/,
};
const isCollection = (path, resource) => path === `/${resource}` || path === `/api/${resource}`;
const pathSegments = (path) => {
  const segments = path.split('/').filter(Boolean);
  return segments[0] === 'api' ? segments.slice(1) : segments;
};

exports.handler = async (event, context) => {
  if (context) context.callbackWaitsForEmptyEventLoop = false;

  const { rawPath, requestContext, pathParameters } = event; // HTTP API v2 event
  const method = requestContext.http.method;
  const path = rawPath.replace('/api', '');
  const correlationId = event.headers?.['x-correlation-id'] || uuidv4();

  logger.info('Incoming request received', { rest_method: method, rawPath, correlationId, path });

  if (method === 'OPTIONS') return preflightResponse(event);

  const id = pathParameters?.id || pathSegments(path)[1];

  try {
    // Public routes first; order matters (/tags/active before /tags/:id).
    if (isCollection(path, 'tags') && method === 'GET') return await handleListTags(correlationId, event);

    const authUser = await getAuthUser(event);
    if (!authUser) {
      logger.warn('Unauthorized request', { rest_method: method, path, correlationId });
      return error(401, 'Unauthorized', null, event);
    }

    if (ROUTE.tag.test(path) && method === 'GET') return await handleGetTag(correlationId, id, event);
    // ...one line per route

    logger.warn('Route not matched', { rest_method: method, path, correlationId });
    return error(404, 'Not found', null, event);
  } catch (err) {
    const statusCode = statusCodeFor(err, 500);
    if (statusCode >= 500) {
      logger.error('<Handler> request failed', err, { rest_method: method, path, correlationId });
    } else {
      logger.warn('<Handler> rejected request', { rest_method: method, path, statusCode, reason: err?.message, correlationId });
    }
    return requestError(statusCode, clientMessageFor(err), null, event, correlationId);
  }
};
```

`preflightResponse(event)` returns 200 with CORS headers that reflect `event.headers.origin` when it is in the configured allow-list, with the old handler's fallback origin otherwise. Copy the allowed methods from the old handler.

Auth varies by handler. Keep whatever auth the handler already uses. The web layer may call auth or permission services directly. That is the only service use allowed in `index`.

REST API (v1) events use `event.path` and `event.httpMethod` instead of `rawPath` and `requestContext.http.method`.

## Orchestrator

```js
'use strict';

const { success, requestError, correlationHeaders } = require('../response');
const { TagService } = require('tag-service');

const tagService = new TagService();

/**
 * GET /tags/:id
 *
 * @param {string} correlationId
 * @param {string} id
 * @param {object} event
 * @returns {Promise<object>} HTTP response
 */
async function handleGetTag(correlationId, id, event) {
  const tag = await tagService.getById(id);
  if (!tag) return requestError(404, 'Tag not found', null, event, correlationId);

  return success(200, tag, event, correlationHeaders(correlationId));
}

module.exports = { handleGetTag };
```

For multi-service workflows (write-backs, conditional service selection, or error-driven path changes), comment each phase, let each service write only its own data, and keep the flags that connect them in the orchestrator.

## `response.js`

If the handler lacks `requestError` or `correlationHeaders`, add them. Exports: `success(status, data, event, extraHeaders)`, `error(status, message, details, event, extraHeaders)`, `noContent`, `requestError(status, message, details, event, correlationId)` and `correlationHeaders(correlationId)`. Keep the handler's existing response body shape if clients depend on it.

## `util/logger.js`

```js
'use strict';

const { createLogger } = require('logger');

const logger = createLogger({ service: '<handler>-handler', environment: process.env.STAGE });

module.exports = { logger };
```

## Service layer

`package.json`:

```json
{
  "name": "<domain>-service",
  "version": "1.0.0",
  "main": "<domain>-service.js",
  "peerDependencies": { "data-layer": "*", "utils": "*", "logger": "*" }
}
```

`<domain>-service.js`:

```js
'use strict';

const { getOrdersTable } = require('data-layer');
const { httpError } = require('utils');
const { createLogger } = require('logger');

const logger = createLogger({ service: 'orders-service', environment: process.env.STAGE });

class OrdersService {
  constructor({ table } = {}) {
    this.db = table || getOrdersTable(); // injectable for tests
  }

  async getOrder(orderId) {
    if (!orderId) throw httpError(400, 'orderId is required');
    return this.db.get({ PK: `ORDER#${orderId}`, SK: 'DETAIL' });
  }

  async updateOrder(orderId, changes, correlationId) {
    const existing = await this.getOrder(orderId);
    if (!existing) throw httpError(404, 'Order not found');
    // ...validate, build expression, this.db.update(...)
    logger.info('Order updated', { orderId, correlationId });
  }
}

module.exports = { OrdersService };
```

`data-layer`, `utils` and `logger` stand for the project's own data wrapper, error helpers and logger. Rename them to match. The table methods take params without `TableName`.
