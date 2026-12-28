# FieldSwap

Which API field does that number actually display? A checkout can show ₹999 even when **Pay now** reads the subtotal by mistake. FieldSwap moves one numeric field at a time and watches the page.

## Try it locally

Use Node 24, npm and Google Chrome. From the repository root run

```sh
npm ci
npm run dev
```

Open [the playground](http://127.0.0.1:5173/). Choose **Checkout**, click **Scan** and look at the first row, **Pay now**. Answer **Yes** to accept the observed field in one click. If the amount should show the total, choose **No**, review the nine observations, select **total** and click **Confirm** if that is the intended binding. Switch on **Fixed version** and rescan. In **Inventory**, try **Available** against **available**. Edit a number or reset to start over.

- **Followed** means the visible number matched a single field through both changes and the controls. Only your confirmation of a different expected field turns the row red and replaces Followed with Bug.
- **Never moved** means constant during these probes. Other inputs could still affect it.
- **Unsure** means the evidence did not establish a reliable direct match. Shipping subtracts subtotal from total. Reserved subtracts available stock from stock on hand. Each depends on two fields.

Only **directly visible numbers** are supported. Calculated, hover-only and ambiguous values are outside scope. Hidden figures may be absent. Calculations that happen to equal a field throughout the probes can fool the scanner. The experiment cannot prove how source code is written.

The playground fetches a bundled synthetic sample, then replays probe JSON through its renderer and samples the live DOM. The local runner instead opens a fresh browser context per trial and intercepts real GET requests. Both use the [same frozen engine](docs/frozen-engine.md) for discovery and verdicts. No AI service, account or upload is needed.

## Scan your app

Start a trusted app on HTTP loopback. Copy [examples/scan.json](examples/scan.json) to `.fieldswap/config.json` (create the directory first). Set your page URL, primary endpoint, synthetic template and two distinct alternatives for each numeric leaf. Add required GET fixtures and optionally set `assetDirectory` to the static build root. Then run

```sh
npm run scan -- .fieldswap/config.json
```

The CLI reports observations and blocked request groups. Intent confirmation and test downloads are playground features. No live API passthrough. Read the [runner guide](docs/local-runner.md) for restrictions and privacy.

## Run a downloaded test

After confirming a field, click **Export Playwright test**. Save the download in the repository root. Keep the dev server running. The file needs only Playwright Test and a running sample page. In another terminal run

```sh
npx playwright install chromium
npx playwright test fieldswap-checkout.spec.ts
```

The test and its error name the visible label, such as **Pay now**. The original checkout should fail for **Pay now → total**. Set `FIELDSWAP_VERSION=fixed` in the test terminal and repeat the same command. In PowerShell use `$env:FIELDSWAP_VERSION='fixed'`. For inventory substitute `fieldswap-inventory.spec.ts`. Override `FIELDSWAP_URL` with a playground root ending in a slash if needed. The version switch in the UI affects only that preview. Exports regenerate public synthetic probes and omit edits, browser state and local configuration.

## Verification

- `npm run test:all` runs type checks and the existing engine, browser and routing regressions.
- `npm run build` followed by `npm run test:product` tests the production build on port 4173 with installed Chrome. It downloads both tests, requires the two specific failures and checks both fixes. It also tests the CLI against a temporary loopback server.
- [Product CI](.github/workflows/product.yml) repeats this on PRs and weekly on the default branch. It has read-only repository permissions and no deploy step.

[Plan](docs/PLAN.md) · [Model log](docs/model-log.md) · [Original blind results](docs/whole-page-review.md) · [First app, including 0/4](docs/independent-app.md) · [Inconclusive second app](docs/independent-expenses.md)
