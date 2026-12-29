# Unseen app · 28 December 2026

**0/2 direct fields identified. The separate planted challenge could not export a test.** This is a failure to establish useful coverage, even though neither value received an incorrect confident verdict.

## Selection and setup

The [protocol](unseen-protocol.md) was committed as 8fbeb6f before the fresh picker started. The picker received no conversation history or scanner files. Its instructions included example categories such as time tracking. The picker reported screening out two Vite builds and one remote API app by source inspection. It selected [hrong1's Time Tracking Dashboard](https://github.com/hrong1/Time-tracking-dashboard/tree/5bebf01dabf14b4f9bf6542ac6a998e5e9513fd8) under the [MIT license](https://github.com/hrong1/Time-tracking-dashboard/blob/5bebf01dabf14b4f9bf6542ac6a998e5e9513fd8/LICENSE). No upstream assets are redistributed.

Commit 1e4a6ae pinned the [manifest](../experiments/unseen.json) and [harness](../experiments/unseen.ts) before any browser run. The harness checks the upstream revision and clean state, and verifies the scanner, runner and template files against bc83a87. The three engine files remain identical to 3b15513. Chrome 159.0.8154.113 ran on Windows. No setup failures, upstream edits, live API calls, account, credentials or package installs for the dashboard.

The local server served the original HTML, module, CSS and three declared images. Playwright intercepted the JSON GET with one synthetic Work record rather than the upstream dataset. Current and previous weekly values started equal at 17. Six numeric leaves received two alternatives each, with three baseline controls. Only the two weekly values are visible by default. No switching tabs. See [upstream rendering code](https://github.com/hrong1/Time-tracking-dashboard/blob/5bebf01dabf14b4f9bf6542ac6a998e5e9513fd8/src/main.js).

## First scan · once, pristine

| Display in source order | Expected | Observed | Reason |
|---|---|---|---|
| Work current hours | /0/timeframes/weekly/current | unsure | Ambiguous or unsupported number |
| Work previous hours | /0/timeframes/weekly/previous | unsure | Ambiguous or unsupported number |

15/15 document requests served, 15 DOM-ready events, 15 successful synthetic API responses, zero local file errors, zero uncaught page errors, 30 console errors. Two blocked groups comprised 15 cross-origin stylesheet GETs and 15 unlisted GETs of type other. Console messages were counted without capturing their contents. Scan time 14.356 seconds excluding setup and browser launch. No missing or extra results. Two unsure (100%), zero followed, zero never moved. Precision is undefined for both confident verdicts.

The source appends hours as an attached unit and adds a previous-week caption. The [number parser](../src/detect.ts) does not accept trailing units. This explains the observed rejection without needing a retry. No stripping units, tuning or second pristine scan.

## Separate planted challenge

The harness served a single in-memory substitution of weekly previous for weekly current in the current display. The upstream checkout remained clean. Both results again returned unsure with the same unsupported-number reason. All 15 document requests were served, no local file errors. The CLI reported the same two blocked groups, 15 each. The challenge did not separately count browser console or response events.

The CLI rejected row 1 before accepting the intended weekly current field (option 3), exited 2 and produced no spec. The harness failed its confirmation assertion and exited 1. Neither a planted Playwright failure nor a restored-page pass was demonstrated. The successful bundled demo and earlier synthetic order checks are separate evidence.

## Reproduction for later known-case checks

Use Node 24, Chrome and npm ci. Only run these commands with a fresh ignored upstream directory. A future run is a known-case replay.

```sh
git clone --no-checkout --no-tags https://github.com/hrong1/Time-tracking-dashboard.git .fieldswap/third-party
git -C .fieldswap/third-party checkout --detach 5bebf01dabf14b4f9bf6542ac6a998e5e9513fd8
node experiments/unseen.ts first
node experiments/unseen.ts challenge 1 3
```
