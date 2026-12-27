# Whole-page scanner review · 27 December 2026

## Held-out evidence

A fresh-context subagent received the numeric contract and fixture interface, without the engine or existing tests. It supplied [13 cases](../experiments/held-out.ts). The operator ran **node experiments/blind.ts** exactly once on Chrome 159.0.8154.113 before any fixes. Commit fa2ce68 preserves that implementation. The isolated trial HTML used precomputed synthetic fragments rendered after the request. This tests identification and classification, not production data wiring.

| Case | Target ID | Expected | First observation |
|---|---|---|---|
| Invoice footer | balance | followed total | followed total |
| Packing slip | grand | followed subtotal | followed subtotal |
| Warehouse badge | stock:east | followed subtotal | absent in scorer, failed |
| Credit limit | limit | never moved | never moved |
| Handling included | delivered | unsure | unsure |
| Blended estimate | estimate | unsure | unsure |
| Price range | range | unsure | unsure |
| Rolling inventory | remaining | unsure | unsure |
| Reordered summary | goods | followed subtotal | followed subtotal |
| Reordered summary | due | followed total | followed total |
| Conditional breakdown | quote | unsure | unsure |
| Collapsed drawer | drawer | absent | absent |
| Print copy | print | absent | absent |
| Print copy | pay | followed total | followed total |
| Changing promotion | offer | unsure | unsure |

**14/15 scored targets, 12/13 complete cases.** One extra unscored observation was recorded as `#stock\:east` following subtotal. The observer escaped the colon correctly for CSS. The scorer compared it to the raw ID. Results were reported to the owner before changes. The scorer now uses CSS.escape. The original failure stands. Only the failed case was subsequently selected for a post-fix rerun. A separate loopback regression exercises a different colon-containing ID.

## Local review of false verdicts

| Problem | Action and remaining limit |
|---|---|
| Positional selectors can follow a different row after sorting, even if its number stays the same. | Prefer escaped IDs, reject duplicate IDs and repeated unkeyed numeric peers, check label and format continuity. A reused ID with an unchanged label can still defeat identity checks. |
| A failed or duplicated request can look like a constant. | Require one completed matching GET with the supplied numeric payload. Missing controls, missing targets, repeated requests or too few frames yield unsure. Confirming bytes does not prove a component consumed them. |
| A late correction or a capped result can mimic a direct binding. | Sample across a bounded window after response completion. Require two different probes per field and a final baseline. A later update or a cap above all probes remains indistinguishable. Followed means observed equality only. |
| An unchanged number may be boilerplate, a cached value, a rounded calculation or unrelated to the endpoint. | Never moved describes only this probe series. It cannot trigger a bug. Conflicting labels, mixed numbers, ambiguous nodes and inconsistent controls yield unsure. |
| A strong numeric match can still be semantically correct. | assess requires an explicitly confirmed expected field before a direct mismatch can become a bug. No intent is inferred from names or markup. |

## Verification after review

Run **npm ci** then **npm test** with Node 24 and installed Chrome. The script runs TypeScript checks, a multi-target browser regression and a local HTTP test. It excludes held-out cases. The old single-output harness and readiness flag have been retired. The [earlier experiment](detection-experiment.md) describes commit 5bada4d only.

The first combined fixture had an incorrectly escaped interpolation, so all 21 expected targets were absent and the target-count assertion failed. After correcting the fixture, all 21 checks passed, including changed labels, unkeyed siblings, hidden and duplicated elements, direct bindings, formatting, conditional nodes and calculations. A value that first appears partway through observed frames is conservatively unsure. Missing-response and intent assertions passed. The separate local HTTP smoke test passed for two direct bindings and a difference, plus rejection of a non-local endpoint, request isolation and missing closing controls. This smoke fixture is our own test, not the independent post-freeze app.

## Use and scope

Call scanLocal from src/local.ts with a Playwright Browser and options containing a local HTTP page URL, same-origin endpoint, synthetic flat numeric baseline object, and two distinct valid probe numbers per field. It replaces that GET response with the synthetic object. The test in [experiments/local.ts](../experiments/local.ts) is an executable example. Use trusted developer-owned pages only. No account state is imported. Only same-origin static GET resources are allowed through the route handler. Do not use the runner as a sandbox for untrusted code.

Discovery scans rendered HTML text in the main document, including below the fold. It does not cover canvas, cross-frame text, form values, shadow trees or every locale. Observed selectors and label context stay in memory. Do not persist selectors or raw page data in exports. No claim of full coverage, independent-app success, manual speedup, deployment or engine freeze.

## PR #1 verification · 27 December 2026

**Post-fix rerun** · Only Warehouse badge ran via `npm run rerun:warehouse`. Chrome 159.0.8154.113 found stock:east following subtotal, as expected (1/1). This checks the CSS selector fix on known data. The first blind score remains **14/15**.

**Dense page** · Run `npm run test:dense`. An eight-row table renders 32 numeric cells from a mocked response and fixed counts. Four footer numbers and four unkeyed list rows bring the visible total to 40. A hidden amount follows total. Subtotal and total both start at 999, also shown by unrelated constants. The oracle is separate from the scanner. It compares every key and verdict, including which field was followed.

| Local Chrome observation | Result |
|---|---:|
| Visible elements found | 40/40 |
| Hidden elements reported | 0/1 |
| False followed, including wrong field | 0/18 followed |
| False never moved | 0/9 never moved |
| Unsure | 13/40 (32.5%) |
| Unexpected unsure | 0 |
| One full scan, browser already launched | 6.763 seconds |

Timing includes context creation, seven page loads, observations, classification and context cleanup. Nine calculations (eight fees and one midpoint) and four unkeyed list entries account for all unsure results. This is a controlled repeated-layout test, not an estimate of accuracy across real apps. No detection code was adjusted for this page.

Initial GitHub check on PR head e48fa3f found no submitted reviews or inline comments. The only conversation comment was the [review request](https://github.com/NehaaHalwai/fieldswap/pull/1#issuecomment-8123247638). Check the [live PR](https://github.com/NehaaHalwai/fieldswap/pull/1) for later activity.

## PR #1 follow-up · nested data and GET routing

The earlier flat-runner description and timings above are historical. See [current runner contract](local-runner.md) for template paths, response format, explicit asset access and unsupported cases.

Test-only commit 38efb2f preceded the implementation. Three separate failures were observed on the previous runner.

| Test | Before | After |
|---|---|---|
| Nested cart and settings GETs | Template input had no flat baseline. Object.keys threw TypeError. | Both item prices and an escaped property name followed their individual paths. The secondary rate stayed fixed. |
| Explicit request boundaries | Five undeclared pixel GETs reached the test server instead of zero. | Zero unexpected requests reached the server. Blocked image, query variant and POST were reported. |
| Required secondary GET with flat primary | No rendered finding for n. | Display followed n. |

The expanded fixture suite passed 6/6 locally, including exact asset access, redirect blocking, alias-safe one-leaf mutation, immutable template checks, invalid input rejection and diagnostic privacy. The new test uses a developer-controlled synthetic page on loopback. It does not count as the post-freeze independent app.
