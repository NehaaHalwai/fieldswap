# Local FieldSwap scans

Use Node 24, installed Chrome and `npm ci`. The [loopback runner](../src/local.ts) is a programmatic API. Use a trusted local app with synthetic data. Run `npm run test:fixtures` for a complete two-API example that starts its own HTTP server.

## Confirm and export on your own page

From the repository root, use a local terminal so you can see the numbered CSS selectors. Use synthetic inputs only. The config is developer-supplied and cannot be checked automatically for private content.

```sh
npm run scan -- .fieldswap/config.json --confirm --export binding.spec.ts
```

Choose a followed row and then an expected field by number. For nested templates the field list uses JSON pointers. Type `yes` only if the selection is correct. The CLI reports Match or Mismatch with both fields. A mismatch is a completed scan. The generated Playwright assertion supplies the failing exit code for CI. An invalid selection, an unsure or constant row, or declining confirmation produces no test and exits with code 2. Existing files are never overwritten. The output directory must exist.

The spec bundles the scanner and its GET restrictions. It imports only Node built-ins and `@playwright/test`. It reads the same synthetic JSON file at runtime, so no local URL, response body, field name, selector, credentials or browser state needs to travel in the export. Salted fingerprints match the selector, observed identity context and expected field. Regenerate older exports to pick up the [review fixes](runner-review.md). They are not encryption and guessable names can be inferred. Keep tests private for sensitive projects. Use a clean Playwright project with no additional tracing, private storage or custom reporters.

Run from the project root with the app running. Install Playwright Test if copying the spec to another project. The default config path is `.fieldswap/config.json` relative to the working directory. Override it with `FIELDSWAP_CONFIG` when using another path. Asset directories are relative to the JSON file.

```powershell
$env:FIELDSWAP_CONFIG = '.fieldswap/config.json'
npx playwright install chromium
npx playwright test binding.spec.ts
```

Correct the app and run the same test again. A missing field, missing target or inconclusive scan fails separately from a confirmed wrong binding. Reconfirm after changes to selectors or field names. A different display that reuses both the selector and its observed context can still be mistaken for the original. Run `npm run test:local-export` to reproduce the two-endpoint order example, including blocked requests and an unchanged spec on both versions.

## Example

The page below is assumed to fetch the exact paths /cart and /settings?lang=en. Change the URL, fixtures and static assets to fit the local app. No remote API is needed.

```ts
import { chromium } from 'playwright'
import { scanLocal } from './src/local.ts'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const { findings, blocked } = await scanLocal(browser, {
    url: 'http://127.0.0.1:3000/',
    endpoint: '/cart',
    template: {
      items: [{ sku: '007', price: 99 }, { sku: 'B', price: 99 }],
      shipping: { enabled: true, note: null }
    },
    probes: {
      '/items/0/price': [115, 140],
      '/items/1/price': [75, 81]
    },
    fixtures: {
      '/settings?lang=en': { region: { name: 'East' }, rates: [42] }
    },
    assets: ['/app.js', '/styles.css']
  })
  // Inspect in memory. Do not save selectors, paths or raw page data.
  console.log(findings.length, blocked)
} finally {
  await browser.close()
}
```

**Result change.** The runner now returns an object with findings and blocked requests. Existing callers that iterate over the return value should iterate over its findings property instead. The old flat numeric baseline option still accepts bare field names. Supply either baseline or template.

## Inputs and interpretation

- Use a JSON object or array for template. A path begins with a slash. Array indices start at zero. Encode a literal tilde as ~0 and a slash as ~1. For example, the key a/b~c is /a~1b~0c.
- Supply exactly two distinct finite alternatives different from the original for every numeric leaf. Choose values that remain meaningful in the app. Numeric strings stay strings. Pricing rules, derived fields and cross-field constraints are not inferred.
- With N numeric leaves the runner makes 2N + 3 isolated page loads. Two unchanged controls come first and one last. Each intervening response changes only one leaf of a fresh copy. Fixed fixtures are never probed. The observer checks the entire primary JSON response against the intended body.
- Followed means exact agreement under these probes. Never moved describes this scan only. Neither establishes developer intent. Check blocked dependencies before trusting results. A fallback screen can look stable if a required resource was blocked.
- On the page, the current observer looks for rendered main-document HTML text. It cannot reliably resolve identical unkeyed rows, late changes beyond the sampling window, arbitrary number formats, computed values indistinguishable from direct bindings, canvas, shadow DOM, frames or form controls.

## Network boundaries and diagnostics

The only live requests permitted by the Playwright HTTP route are the initial page GET and explicitly listed same-origin script, stylesheet, font or image GETs. Use exact URLs including queries, relative to the page. Each URL can have only one role. The primary endpoint and other fixture GETs are fulfilled locally as JSON. Declare each query variant separately. Responses have fixed status 200. Use synthetic content only.

Other intercepted requests are denied. The blocked list groups by destination, method, resource type and reason. Each entry contains a scan-local target label, method, type, reason and count. Unrecognized HTTP methods appear as OTHER. Reasons are method, origin, unlisted, redirect or websocket. No destination URLs, queries, cookies, headers or bodies appear in this list. To locate a missing resource, supply an optional onBlocked callback. It receives one event per group including a query-free pathname. Pathnames themselves may be private. Keep callback data and findings in memory and out of logs or exports.

Supported page origins are HTTP localhost, 127.0.0.1 and [::1]. No cross-origin API mocks, authentication, redirects, live API passthrough, GraphQL POST, other writes, streaming, service workers or WebSockets. Playwright routing is not a security sandbox. Browser-internal requests outside its routing layer cannot be counted. Top-level navigation failures reject the scan. No remote URLs should be submitted for inspection.

## Verification commands

Run `npm run test:all` for type checking, multi-target and loopback regressions, fixture and routing tests, the post-fix warehouse check, all now-known cases and the dense-page scan. The warehouse case runs in both its isolated check and the known suite. Neither changes the original blind score in the [review report](whole-page-review.md).
