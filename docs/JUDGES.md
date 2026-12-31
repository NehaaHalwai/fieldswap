# FieldSwap · Judge’s guide

[Open the live playground](https://nehaahalwai.github.io/fieldswap/) | [All results, including failures](#validation-ledger)

**Local demo** — With Node 24 and Chrome, run `npm ci` once, then `npm run demo`. Enter **1**, **2**, **yes**.

**Unseen app** — [2/2 direct prices](supported-results.md) on the first scan with synthetic data. The exported test failed on a planted wrong binding and passed unchanged when the original code was restored.

**Two fields say ₹999. Which one drives Pay now?** **Press Scan first.** Open **Pay now**, select **No → total → Confirm**, export the test, then scan **Fixed version**.

## Eight stages, eight ways to check the work

| Stage | Evidence |
|---|---|
| Understand | [Developer pain and adjacent tools](research-round-3.md) explain why equal values conceal mistakes. |
| Plan | [Acceptance criteria](PLAN.md) and [agent rules](../AGENTS.md) separate observed movement from intent. |
| Build | [One classifier](../src/detect.ts) serves the [playground](../web/main.tsx) and [local runner](../src/local.ts). |
| Test | [Blind cases](whole-page-review.md), [frozen revisions](frozen-engine.md) and [unseen protocol](unseen-protocol.md) preserve first attempts. |
| Review | [Runner and export findings](runner-review.md). [False-verdict review](whole-page-review.md#local-review-of-false-verdicts) was local. [PR 1](https://github.com/NehaaHalwai/fieldswap/pull/1) and [PR 3](https://github.com/NehaaHalwai/fieldswap/pull/3) requested Codex review. Neither received one before merge. |
| Document | [Runner guide](local-runner.md) covers synthetic inputs, confirmation, privacy and export. |
| Ship | [Pages workflow](../.github/workflows/pages.yml) and [deployment record](https://github.com/NehaaHalwai/fieldswap/actions/runs/52531063388) link to signed-out evidence. |
| Automate | [PR regressions](../.github/workflows/engine.yml) and [Monday health check](../.github/workflows/product.yml) exercise both test exports. [Manual run](https://github.com/NehaaHalwai/fieldswap/actions/runs/52277659715) passed. |

**Where Codex changed a decision.** The [early experiment](detection-experiment.md) falsely accepted a capped value and a late update. Codex widened the probes and sampling window. After the first independent failure it added [identity tests](../experiments/identity.ts) and used structure plus nearby labels instead of requiring IDs. Later, a fresh picker exposed the attached-unit limit. We published the failure and kept the engine frozen.

**Model and effort.** The [log](model-log.md) records `gpt-6.3-astra` at `low` through PR #9, including the review that requested High. The local export reused tested routing and relied on executable checks. The [next holdout](supported-protocol.md) used `medium` to cross-check eligibility, source mapping and whether the test failed for the right reason. No cost or performance comparison is claimed.

## Validation ledger

| Test | Outcome, including failures |
|---|---|
| [Development](detection-experiment.md) | 14/15 (currency), 15/17 (two false matches), then 17/17 after tuning. |
| [Blind and synthetic](whole-page-review.md) | 14/15 targets, 12/13 cases. Warehouse scorer missed an escaped ID. Known reruns 1/1 and 15/15. Fixture error 0/21 → 21/21. Three routing failures → 6/6. Dense page 40/40, 13 unsure, zero false confident calls, hidden value omitted. |
| [Results summary](independent-app.md) | 0/4, all 11 unsure. Missed planted Memory → Reaction. Five of eight identity groups failed → 8/8 passed. Known rerun 4/4 and planted error found. No human time or speedup evidence. |
| [Expenses](independent-expenses.md) | 17 loads, 17 caught upstream errors, four unsure. Hover-only fields left zero direct bindings to score. |
| [Time dashboard](unseen-results.md) | 15/15 loads, 30 console errors, 0/2. Attached units like `3hrs` are unsupported. Both planted rows remained unsure. No export or fix proof. |
| [Supported product list](supported-results.md) | First scan 2/2 prices, seven loads, 14 console errors. Extra cart count unsure, year never moved. Planted first price followed the second. Automated confirmation produced a binding failure, then an unchanged pass on restoration. |
| [Product and runner CI](https://github.com/NehaaHalwai/fieldswap/actions/runs/52530545015) | Checkout, inventory and local order specs failed as intended and passed unchanged on fixes. [Work log](model-log.md) records setup, fixture, keyboard and build failures, one unreproduced timeout, passing mobile and signed-out checks, clean Windows demo and ten diagnostics. |
| [PR #9 review](https://github.com/NehaaHalwai/fieldswap/pull/9) | [Eight test-first fixes](runner-review.md) cover error pages, POST, hidden or relabelled targets and data exposure. [Engine CI](https://github.com/NehaaHalwai/fieldswap/actions/runs/52564601295) and [product CI](https://github.com/NehaaHalwai/fieldswap/actions/runs/52564601261) passed. |
| [FieldSwap skill](../.agents/skills/fieldswap/SKILL.md) | Manual skill trial declined confirmation and exited 2. In [PR #9’s repair](runner-review.md#fieldswap-skill-trial), the developer confirmed total. Changing subtotal to total only in a disposable copy took the identical spec from a binding failure to a pass (8.1 s). |
