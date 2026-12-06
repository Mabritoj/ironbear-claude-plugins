# Packaging shared code with the function

Read this only if the project builds functions with a Makefile (SAM `BuildMethod: makefile`) or otherwise copies shared packages into each function artifact. With a bundler such as esbuild, none of this applies.

## Why bundle instead of attaching layers

Lambda allows at most 5 layers per function. If the project already attaches shared layers through a `Globals` section, adding more can hit the limit. Bundling the domain service packages into the function artifact avoids it. Also avoid adding new functions, layers or routes as part of a conversion: each one adds infrastructure resources.

## Handler `package.json`

Depend on each shared package with a `file:` path, including transitive peers (the data layer, error helpers, logger). Add a `test` script, jest as a devDependency and a `jest` block whose `moduleNameMapper` resolves those package names to their source.

```json
{
  "scripts": { "test": "jest" },
  "dependencies": {
    "uuid": "^10.0.0",
    "logger": "file:../../shared/logger",
    "data-layer": "file:../../shared/data-layer",
    "utils": "file:../../shared/utils",
    "orders-service": "file:../../shared/orders-service"
  },
  "devDependencies": { "jest": "^29.7.0" },
  "jest": {
    "testEnvironment": "node",
    "testMatch": ["**/__tests__/**/*.test.js", "**/orchestrators/**/*.test.js"],
    "moduleDirectories": ["node_modules", "<rootDir>/node_modules"],
    "moduleNameMapper": {
      "^(utils|data-layer|logger|orders-service)$": "<rootDir>/../../shared/$1/$1.js"
    }
  }
}
```

Adjust the `../` depth to where the handler sits. Run `npm install` in the handler directory so the `file:` links resolve for jest.

## Handler `Makefile`

```makefile
SHARED_ROOT := $(shell cd "$(ARTIFACTS_DIR)" && cd ../../.. && pwd)/shared

# Shared packages bundled into the function artifact.
BUNDLED := logger data-layer utils orders-service

build-OrdersFunction:
	@echo "Building OrdersFunction..."
	cp index.js package.json response.js "$(ARTIFACTS_DIR)/"
	cp -r util "$(ARTIFACTS_DIR)/util"
	cp -r orchestrators "$(ARTIFACTS_DIR)/orchestrators"
	@for pkg in $(BUNDLED); do \
	  echo "  bundling $$pkg"; \
	  mkdir -p "$(ARTIFACTS_DIR)/lib/$$pkg"; \
	  cp -r "$(SHARED_ROOT)/$$pkg/." "$(ARTIFACTS_DIR)/lib/$$pkg/"; \
	done
	node -e "\
	  const fs = require('fs');\
	  const pkg = JSON.parse(fs.readFileSync('$(ARTIFACTS_DIR)/package.json', 'utf8'));\
	  const deps = pkg.dependencies || {};\
	  Object.entries(deps).forEach(([name, spec]) => {\
	    const match = /^file:(?:\.\.\/)+shared\/([^/]+)$$/.exec(spec);\
	    if (match) deps[name] = 'file:./lib/' + match[1];\
	  });\
	  delete pkg.jest;\
	  delete pkg.devDependencies;\
	  fs.writeFileSync('$(ARTIFACTS_DIR)/package.json', JSON.stringify(pkg, null, 2));\
	"
	cd "$(ARTIFACTS_DIR)" && npm install --production --install-links --legacy-peer-deps
```

Notes:
- The target name `build-<LogicalId>` must match the function's logical ID in the infrastructure template, and the function needs `Metadata: BuildMethod: makefile`.
- The regex in the `node -e` step must match the `file:` prefix used in `package.json`, including its depth. A mismatch leaves a `file:../..` path that does not resolve inside the build directory.
- To verify, run `sam build <FunctionName>` and check that every shared dependency in `.aws-sam/build/<FunctionName>/package.json` points at `file:./lib/...`.
- If an older shared package is also attached as a published layer elsewhere, keep that attachment until every consumer has moved.
