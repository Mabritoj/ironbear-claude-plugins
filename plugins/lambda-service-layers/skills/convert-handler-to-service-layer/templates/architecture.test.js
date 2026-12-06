/**
 * Executable form of the layering rules (references/architecture.md) for the
 * __HANDLER__ handler.
 *
 * These assertions are deliberately structural rather than behavioural: they
 * fail when a change violates a layering rule, so drift is caught in review
 * instead of during a production incident.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ORCHESTRATORS = path.join(ROOT, 'orchestrators');

// Directory that holds the shared domain service packages, relative to this
// handler. Adjust the depth to the project layout. Each service is a folder
// <SHARED_ROOT>/<name>/ with its package.json and <name>.js, either directly
// or under a nodejs/ subfolder (set SERVICE_SUBDIR to '' if there is none).
const SHARED_ROOT = path.join(ROOT, '..', '..', '..', 'layers');
const SERVICE_SUBDIR = 'nodejs';

// Domain services this handler depends on. Each name is both the folder name
// and the package name the handler requires it by.
const SERVICE_LAYERS = [__SERVICE_LAYERS__];

// Package names of the data layer. Only services may require these.
const DATA_LAYER_PACKAGES = ['data-layer'];

// Services a service may legitimately depend on: the data layer, any shared
// identity service, and any constructor-injected Domain Facade subordinates
// (references/architecture.md, "Domain services").
const ALLOWED_SERVICE_DEPS = [...DATA_LAYER_PACKAGES, 'auth-service'];

// Matches a require of the data layer, with or without an /opt/nodejs/ prefix.
const dataLayerPattern = new RegExp(
  String.raw`require\(['"](/opt/nodejs/)?(${DATA_LAYER_PACKAGES.join('|')})['"]\)`
);

// True while a large handler is converted slice by slice and index.js still
// carries legacy route bodies. Flip to false on the final slice.
const LEGACY_IN_PROGRESS = false;

const read = (p) => fs.readFileSync(p, 'utf8');
const jsFiles = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js')).sort()
    : [];

const layerDir = (name) => path.join(SHARED_ROOT, name, SERVICE_SUBDIR);
const layerSources = (name) =>
  jsFiles(layerDir(name)).map((file) => [`${name}/${file}`, read(path.join(layerDir(name), file))]);

const orchestratorFiles = jsFiles(ORCHESTRATORS);
const utilFiles = jsFiles(path.join(ROOT, 'util'));
const indexSrc = read(path.join(ROOT, 'index.js'));
const handlerBody = indexSrc.slice(indexSrc.indexOf('exports.handler'));

// it.each throws on an empty list (for example a util/ with only logger.js).
const eachOf = (list) => (list.length ? it.each(list) : () => {});

const itFinal = LEGACY_IN_PROGRESS ? it.skip : it;

// TypeScript: run under ts-jest, change the `.js` filters in jsFiles() and the
// require(...) patterns below to also match `.ts` files and `import ... from`.

describe('web layer (index.js)', () => {
  it('exports a handler', () => {
    expect(typeof require('../index').handler).toBe('function');
  });

  itFinal('never touches the data layer directly', () => {
    expect(indexSrc).not.toMatch(dataLayerPattern);
    expect(indexSrc).not.toMatch(/@aws-sdk\/(client-dynamodb|lib-dynamodb)/);
    expect(indexSrc).not.toMatch(/\.send\(\s*new\s+\w+Command\(/);
  });

  itFinal('defines no handle* function bodies', () => {
    expect(indexSrc).not.toMatch(/(async\s+)?function\s+handle[A-Z]/);
    expect(indexSrc).not.toMatch(/const\s+handle[A-Z]\w*\s*=\s*(async\s*)?\(/);
  });

  it('logs through the structured logger', () => {
    expect(indexSrc).not.toMatch(/console\.(log|error|warn|info)\(/);
  });
});

describe('orchestration layer', () => {
  it('exists', () => {
    expect(orchestratorFiles.length).toBeGreaterThan(0);
  });

  eachOf(orchestratorFiles)('%s exports exactly one async fn named after the file', (file) => {
    const expected = file.replace(/\.js$/, '');
    const mod = require(path.join(ORCHESTRATORS, file));
    expect(Object.keys(mod)).toEqual([expected]);
    expect(mod[expected].constructor.name).toBe('AsyncFunction');
  });

  eachOf(orchestratorFiles)('%s does not reach into the data layer', (file) => {
    const src = read(path.join(ORCHESTRATORS, file));
    expect(src).not.toMatch(dataLayerPattern);
    expect(src).not.toMatch(/@aws-sdk\//);
  });

  eachOf(orchestratorFiles)('%s imports domain services by package name', (file) => {
    // A relative path to a service would mean a handler-local copy crept back in.
    const src = read(path.join(ORCHESTRATORS, file));
    expect(src).not.toMatch(/require\(['"]\.\.?\/[a-z0-9-]*-service['"]\)/);
  });

  eachOf(orchestratorFiles)('%s does not import another orchestrator', (file) => {
    const src = read(path.join(ORCHESTRATORS, file));
    expect(src).not.toMatch(/require\(['"]\.\/handle[A-Z]/);
  });

  it('is wired 1:1 with index.js: every file imported and invoked', () => {
    const imported = [...indexSrc.matchAll(/require\(['"]\.\/orchestrators\/([A-Za-z0-9_]+)['"]\)/g)]
      .map((m) => m[1])
      .sort();
    expect(imported).toEqual(orchestratorFiles.map((f) => f.replace(/\.js$/, '')));

    const uninvoked = imported.filter((name) => !new RegExp(`\\b${name}\\s*\\(`).test(handlerBody));
    expect(uninvoked).toEqual([]);
  });
});

describe('service layer', () => {
  const serviceSources = SERVICE_LAYERS.flatMap(layerSources);

  it('leaves no domain service behind in the handler', () => {
    expect(jsFiles(ROOT).filter((f) => f.endsWith('-service.js'))).toEqual([]);
  });

  eachOf(SERVICE_LAYERS)('%s resolves by package name and exports a surface', (name) => {
    expect(Object.keys(require(name)).length).toBeGreaterThan(0);
  });

  eachOf(SERVICE_LAYERS)('%s declares an entry point named after the layer', (name) => {
    const pkg = JSON.parse(read(path.join(layerDir(name), 'package.json')));
    expect(pkg.name).toBe(name);
    expect(pkg.main || `${name}.js`).toBe(`${name}.js`);
    expect(fs.existsSync(path.join(layerDir(name), `${name}.js`))).toBe(true);
  });

  eachOf(serviceSources)('%s never depends on a handler', (_file, src) => {
    expect(src).not.toMatch(/require\(['"][^'"]*handlers\//);
    expect(src).not.toMatch(/require\(['"]\.\.\//);
  });

  eachOf(serviceSources)('%s does not shape HTTP responses', (_file, src) => {
    // Services raise domain errors; only orchestrators build HTTP responses.
    expect(src).not.toMatch(/require\(['"][^'"]*\/response['"]\)/);
    expect(src).not.toMatch(/statusCode:\s*\d{3}\s*,\s*headers/);
  });

  eachOf(serviceSources)('%s does not call another domain service', (_file, src) => {
    // Cross-service coordination belongs in the Orchestration Layer.
    const deps = [...src.matchAll(/require\(['"](?:\/opt\/nodejs\/|\.\/)?([a-z0-9-]+-service)['"]\)/g)]
      .map((m) => m[1])
      .filter((name) => !ALLOWED_SERVICE_DEPS.includes(name));
    const ownLayer = _file.split('/')[0];
    // Files inside one layer may share a base class or re-export each other.
    const siblings = jsFiles(layerDir(ownLayer)).map((f) => f.replace(/\.js$/, ''));
    expect(deps.filter((name) => !siblings.includes(name))).toEqual([]);
  });
});

describe('util layer', () => {
  eachOf(utilFiles)('util/%s loads and exports something', (file) => {
    const mod = require(path.join(ROOT, 'util', file));
    expect(Object.keys(mod).length).toBeGreaterThan(0);
  });

  eachOf(utilFiles.filter((f) => f !== 'logger.js'))('util/%s stays pure (no data layer, no AWS clients)', (file) => {
    const src = read(path.join(ROOT, 'util', file));
    expect(src).not.toMatch(dataLayerPattern);
    expect(src).not.toMatch(/new\s+\w*Client\(/);
  });
});
