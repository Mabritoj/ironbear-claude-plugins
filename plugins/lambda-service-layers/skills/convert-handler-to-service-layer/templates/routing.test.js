/**
 * Route parity tests for the __HANDLER__ web layer.
 *
 * Every orchestrator is replaced with a stub that echoes its own name, so each
 * case asserts precisely which workflow a given method + path dispatches to.
 * The ROUTES table mirrors the pre-refactor routing table 1:1. It is the
 * regression net for the index.js rewrite.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ORCHESTRATOR_NAMES = fs
  .readdirSync(path.join(__dirname, '..', 'orchestrators'))
  .filter((f) => f.endsWith('.js') && !f.endsWith('.test.js'))
  .map((f) => f.replace(/\.js$/, ''));

const AUTH_USER = { email: 'tester@example.com', sub: 'user-1', role: 'admin' };

// Mutable per-test control over what the web layer depends on. The module graph
// is loaded once and these refs are flipped instead of re-mocking.
let authUserRef = AUTH_USER;
let orchestratorBehaviour = (name) => ({ statusCode: 200, body: name });

for (const name of ORCHESTRATOR_NAMES) {
  jest.doMock(`../orchestrators/${name}`, () => ({
    [name]: jest.fn(async () => orchestratorBehaviour(name)),
  }));
}

// __AUTH_MOCK__: mock whatever index.js uses to authenticate, driven by
// authUserRef (null means unauthenticated). Examples:
//
//   jest.doMock('viewer-access-service', () => ({
//     ViewerAccessService: class { getAuthUser() { return authUserRef; } },
//   }));
//
//   jest.doMock('/opt/nodejs/user-utils', () => ({
//     getUserFromCognito: () => authUserRef,
//     getUserByEmail: async () => authUserRef,
//   }), { virtual: true });

const { handler } = require('../index');
const { httpError } = require('utils');

beforeEach(() => {
  authUserRef = AUTH_USER;
  orchestratorBehaviour = (name) => ({ statusCode: 200, body: name });
});

// Builds an API Gateway HTTP API v2 event. For a REST API (v1) event, use
// `path` and `httpMethod` here and in index.js instead.
const req = (method, rawPath, { body, pathParameters, headers } = {}) => ({
  rawPath,
  requestContext: { http: { method } },
  pathParameters,
  headers: { 'x-correlation-id': 'corr-test', ...headers },
  body: body === undefined ? undefined : JSON.stringify(body),
});

/**
 * [method, path, expectedOrchestrator, pathParameters]
 *
 * One row per row of the step-2 inventory, in the original route order.
 * Every row must carry all four elements: jest-each treats a shorter row as a
 * `done`-callback test, which silently turns a missing value into a timeout.
 */
const ROUTES = [
  // __ROUTES__
  // ['GET', '/widgets', 'handleListWidgets', {}],
  // ['GET', '/widgets/w-1', 'handleGetWidget', { id: 'w-1' }],
];

// Routes reachable without authentication. Leave empty if there are none.
const PUBLIC_ROUTES = [
  // ['GET', '/widgets/public'],
];

// A sample of authenticated routes that must return 401 without a user.
const PROTECTED_SAMPLE = ROUTES.filter(
  ([m, p]) => !PUBLIC_ROUTES.some(([pm, pp]) => pm === m && pp === p)
).slice(0, 4);

describe('route dispatch', () => {
  it.each(ROUTES)('%s %s → %s', async (method, url, expected, pathParameters) => {
    const res = await handler(req(method, url, { body: {}, pathParameters }), {});
    expect(res.body).toBe(expected);
  });

  it('routes identically when the /api prefix is present', async () => {
    for (const [method, url, expected, pathParameters] of ROUTES) {
      const res = await handler(req(method, `/api${url}`, { body: {}, pathParameters }), {});
      expect({ url, body: res.body }).toEqual({ url, body: expected });
    }
  });

  it('covers every orchestrator', () => {
    // Guards against adding an orchestrator without a parity case.
    expect([...new Set(ROUTES.map((r) => r[2]))].sort()).toEqual([...ORCHESTRATOR_NAMES].sort());
  });
});

describe('web layer concerns', () => {
  it('answers OPTIONS preflight without auth', async () => {
    authUserRef = null;
    const res = await handler(req('OPTIONS', ROUTES[0]?.[1] || '/'), {});
    expect(res.statusCode).toBe(200);
  });

  if (PUBLIC_ROUTES.length) {
    it.each(PUBLIC_ROUTES)('allows unauthenticated %s %s', async (method, url) => {
      authUserRef = null;
      const res = await handler(req(method, url), {});
      expect(res.statusCode).toBe(200);
    });
  }

  if (PROTECTED_SAMPLE.length) {
    it.each(PROTECTED_SAMPLE)('rejects unauthenticated %s %s with 401', async (method, url, _e, pathParameters) => {
      authUserRef = null;
      const res = await handler(req(method, url, { body: {}, pathParameters }), {});
      expect(res.statusCode).toBe(401);
    });
  }

  it.each([
    ['GET', '/definitely-not-a-route'],
    // __UNMATCHED__: add method/path pairs that look close to real routes but are not
  ])('returns 404 for unmatched %s %s', async (method, url) => {
    const res = await handler(req(method, url, { body: {} }), {});
    expect(res.statusCode).toBe(404);
  });

  it('surfaces the status carried by a domain error', async () => {
    orchestratorBehaviour = () => {
      throw httpError(409, 'Conflict from domain');
    };
    const [method, url, , pathParameters] = ROUTES[0];
    const res = await handler(req(method, url, { body: {}, pathParameters }), {});
    expect(res.statusCode).toBe(409);
    expect(res.body).toMatch(/Conflict from domain/);
  });

  it('does not leak messages from unexpected errors', async () => {
    orchestratorBehaviour = () => {
      throw new Error('ResourceNotFound: table prod-secret key AKIA123');
    };
    const [method, url, , pathParameters] = ROUTES[0];
    const res = await handler(req(method, url, { body: {}, pathParameters }), {});
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toMatch(/prod-secret|AKIA123/);
  });

  it('echoes the correlation id on errors', async () => {
    orchestratorBehaviour = () => {
      throw httpError(400, 'Bad input');
    };
    const [method, url, , pathParameters] = ROUTES[0];
    const res = await handler(req(method, url, { body: {}, pathParameters }), {});
    expect(res.headers['x-correlation-id']).toBe('corr-test');
  });
});
