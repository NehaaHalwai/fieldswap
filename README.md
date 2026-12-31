# FieldSwap

[Open the live playground](https://nehaahalwai.github.io/fieldswap/) | [All results, including failures](docs/JUDGES.md#validation-ledger)

**Local demo** — With Node 24 and Chrome, run `npm ci` once, then `npm run demo`. Enter **1**, **2**, **yes**.

**Unseen app** — [2/2 direct prices](docs/supported-results.md) on the first scan with synthetic data. The exported test failed on a planted wrong binding and passed unchanged when the original code was restored.

[One-page judges’ guide](docs/JUDGES.md) · [Codex skill](.agents/skills/fieldswap/SKILL.md)

Which API field does that number actually display? A checkout can show ₹999 even when **Pay now** reads the subtotal by mistake. FieldSwap moves one numeric field at a time and watches the page.

## 30-second demo

1. Open [FieldSwap on GitHub Pages](https://nehaahalwai.github.io/fieldswap/) and click **Scan**.
2. **Pay now** follows **subtotal**. If it should show the order total, click **No**, select **total** and **Confirm**. The red row records your decision.
3. Export the test, then switch on **Fixed version** and scan again. **Pay now** now follows **total**. Try the same experiment with **Available** in [Inventory](https://nehaahalwai.github.io/fieldswap/#inventory).

## First local scan in one command

Use Node 24 and installed Google Chrome. Clone this repository and run `npm ci` once from its root. In PowerShell use `npm.cmd` if script execution is restricted.

```sh
npm run demo
```

Enter **1** for Pay now, **2** for total, then **yes**. FieldSwap starts a private loopback server with a [broken sample](examples/demo.html) and [synthetic config](examples/demo.json), scans it, exports a Playwright spec and runs it twice. Expect a binding failure on the original page and a pass after the sample switches to total. The command stops the server afterward. Each run creates a fresh ignored `.fieldswap/demo-*` directory. Repeating the command starts a new session. No personal config or running app is needed.

## Try the browser playground locally

Use Node 24, npm and Google Chrome. From the repository root run

```sh
npm ci
npm run dev
```

Open [the local playground](http://127.0.0.1:5173/) and follow the demo above.

## Reading results and limits

- **Followed** means the visible number matched a single field through both changes and the controls. Only your confirmation of a different expected field turns the row red and replaces Followed with Bug.
- **Never moved** means constant during these probes. Other inputs could still affect it.
- **Unsure** means the evidence did not establish a reliable direct match. Shipping subtracts subtotal from total. Reserved subtracts available stock from stock on hand. Each depends on two fields.

Only **directly visible numbers** are supported. Numbers with attached units such as `3hrs` are unsupported. Calculated, hover-only and ambiguous values are outside scope. Hidden figures may be absent. Calculations that happen to equal a field throughout the probes can fool the scanner. The experiment cannot prove how source code is written.

The playground fetches a bundled synthetic sample, then replays probe JSON through its renderer and samples the live DOM. The local runner instead opens a fresh browser context per trial and intercepts real GET requests. Both use the [same frozen engine](docs/frozen-engine.md) for discovery and verdicts. No AI service, account or upload is needed.

## Scan your app

This separate workflow requires your own running app and a config file. For the bundled example use `npm run demo`. Start a trusted app on HTTP loopback. Copy [examples/scan.json](examples/scan.json) to `.fieldswap/config.json` (create the directory first). Set your page URL, primary endpoint, synthetic template and two distinct alternatives for each numeric leaf. Add required GET fixtures and optionally set `assetDirectory` to the static build root. Then run

```sh
npm run scan -- .fieldswap/config.json
```

For a regression test, run the interactive version instead. Choose a numbered **followed** value, choose its intended field, then type **yes**. A mismatch prints both field names. The command writes a new spec only after confirmation.

```sh
npm run scan -- .fieldswap/config.json --confirm --export binding.spec.ts
npx playwright install chromium
npx playwright test binding.spec.ts
```

Keep the local app running. The standalone spec uses Playwright Test and your existing synthetic JSON config, with no FieldSwap import. It should fail on a confirmed mismatch. Fix the app and rerun the same test. Omit `--export binding.spec.ts` to confirm without writing a file. See the [runner guide](docs/local-runner.md) for config paths, privacy and limits.

## Run a playground download

After confirming a field, click **Export Playwright test**. Save the download in the repository root. Run `npm ci` first. Downloads from Pages target the public site automatically. For local downloads keep the dev server running. The file needs only Playwright Test and a running sample page. In another terminal run

```sh
npx playwright install chromium
npx playwright test fieldswap-checkout.spec.ts
```

The test and its error name the visible label, such as **Pay now**. The original checkout should fail for **Pay now → total**. Set `FIELDSWAP_VERSION=fixed` in the test terminal and repeat the same command. In PowerShell use `$env:FIELDSWAP_VERSION='fixed'`. For inventory substitute `fieldswap-inventory.spec.ts`. Override `FIELDSWAP_URL` with a playground root ending in a slash if needed. The version switch in the UI affects only that preview. Exports regenerate public synthetic probes and omit edits, browser state and local configuration.

## What the tests found

| Evidence | Result | Limitation |
|---|---|---|
| [Blind cases](docs/whole-page-review.md) | 14/15 on the first run | The warehouse case failed. Its post-fix rerun was a known case. |
| [Independent results summary](docs/independent-app.md) | 0/4 direct fields initially, 11 unsure. After fixes, 4/4 on the same app. | Repeated elements and nested text defeated the first scanner. No manual timing winner. |
| [Independent expense chart](docs/independent-expenses.md) | Four unsure, zero visible direct bindings to score | Hover-only amounts made direct accuracy inconclusive. |
| [Unseen time dashboard](docs/unseen-results.md) | 0/2 direct fields. Both were unsure on the original and planted pages. | Attached hours were unsupported. Confirmation was refused and no test was exported. |
| [Dense synthetic scan](docs/model-log.md) | 40/40 found, 13 expected unsure, zero false followed or never moved | Controlled page only. A separate navigation timeout could not be reproduced. |
| [Playground CI](https://github.com/NehaaHalwai/fieldswap/actions/runs/52276238108) | Both exported tests failed on their planted errors and passed unchanged on corrected pages | Two synthetic scenarios. |

[PR #3](https://github.com/NehaaHalwai/fieldswap/pull/3) passed [engine CI](https://github.com/NehaaHalwai/fieldswap/actions/runs/52276237935). No external Codex review arrived before merge.

## Verification

- `npm run test:all` runs type checks and the existing engine, browser, routing and [local export regressions](tests/local-export.ts).
- `npm run build` followed by `npm run test:product` tests the production build on port 4173 with installed Chrome. It downloads both tests, requires the two specific failures and checks both fixes. It also tests the CLI against a temporary loopback server.
- [Product CI](.github/workflows/product.yml) runs on PRs. The [health check](https://github.com/NehaaHalwai/fieldswap/actions/workflows/product.yml) also checks the signed-out live site every Monday at 05:17 UTC and on manual dispatch. Run `npm run test:product -- --live` to check Pages locally. It has read-only repository permissions and no deploy step.

[Pages deployments](https://github.com/NehaaHalwai/fieldswap/actions/workflows/pages.yml) · [Plan](docs/PLAN.md) · [Model log](docs/model-log.md) · [Original blind results](docs/whole-page-review.md) · [First app, including 0/4](docs/independent-app.md) · [Inconclusive second app](docs/independent-expenses.md)

## License

[MIT](LICENSE) · Copyright 2026 NehaaHalwai. Third-party projects retain their own licenses.
