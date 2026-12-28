# FieldSwap delivery plan

Approved 27 December 2026 · Solo build 28–31 December · Submission target 1 January 2027

## Understand

**Decision.** We chose FieldSwap because two equal API values can conceal a wrong binding even in a passing test. Changing each independently makes the mistake visible and gives a developer a regression test they can keep. This is directly testable on our own pages without a paid service or a partner organisation.

The [developer research](research-round-3.md) contains the pain reports and competing tools. Preserve [round one](research.md), [round two](research-round-2.md), [cross-domain comparison](research-final.md) and [SIH screening](research-sih.md) as dated alternatives. Their recommendations are historical.

## Plan and first experiment

Start 27 December. Before interface work, use a real browser and a synthetic read-only JSON endpoint. Repeat a baseline, vary one numeric field at a time with two distinct probes per field, auto-discover visible numeric text across the page after each response and repeat the baseline. Keep field selection independent of the expected answer.

| Observation | Report |
|---|---|
| Matches one field directly across every trial and responds only to that field | Followed, with the observed field |
| Stable throughout valid trials | Never moved under these probes |
| Calculation, ambiguity, missing data, instability or incomplete trial | Unsure, with reason |

Test equal initial values, wrong and correct bindings, constants, calculations, unstable and duplicated elements, slow rendering, missing responses and formatting. Record every mismatch. A stable display does not prove hardcoding. Limited probes cannot establish intent or distinguish every function from a direct binding. If confidence fails, narrow supported formats and report the boundary.

## Original build and test schedule

- **28 Dec** · Keep the classifier unfrozen until review and repeatable browser trials are complete. Add a Node.js and Playwright local runner for a developer-owned loopback app. Start with one read-only endpoint, automatic discovery of visible numeric text and finite direct numeric fields. Require a developer-confirmed expected field before reporting a bug.
- **29 Dec** · Build a dark React, Vite, Tailwind and Lucide playground for checkout and inventory. Show the actual field changes, observed labels and reasons. Use the shared engine with an in-browser adapter over synthetic responses. Export a standalone Playwright regression test and verify failure before correction and success after. No paid APIs, server-side URL fetching or uploaded repositories.
- **After engine freeze** · Choose a small independently authored open-source app. Pin revision, license, setup, configuration, patches including zero-change results, failures and timing. Preserve the frozen result before any fixes. Time manual mock editing and FieldSwap on equivalent tasks from the same initial state. Separate setup, elapsed time and operator work. Report the raw observations even if manual editing wins. An automated baseline cannot substitute for human timing.
- **30 Dec** · Test delays, hidden nodes, changed order, ambiguous bindings, missing data, unsupported formats and export privacy. Use synthetic fixtures only in CI. Keep fitness and IndexedDB history out until all required work is verified.

## Original review, documentation and release plan

Open a pull request, request @codex review, verify the actual response and record findings and fixes separately. README should include setup, supported inputs, a one-minute walkthrough, privacy, limitations and evidence links. Check the GitHub publication inventory before pushing. Ship the static playground via Pages and test the public link signed out. On 31 December run the final smoke test and collect the PR, CI, review, live URL and demo evidence. Confirm the contest deadline separately.

Use GitHub Actions for type checks, unit tests, browser regressions and build on PRs. Schedule a regression health check that verifies planted errors, controls and the exported test on both broken and corrected fixtures. Fail visibly on drift. Keep minimal permissions and no private inputs. Record completed work and actual model metadata in [the model log](model-log.md).

## Delivery status · 28 December 2026

[PR #2](https://github.com/NehaaHalwai/fieldswap/pull/2) froze the engine at 3b15513. [PR #3](https://github.com/NehaaHalwai/fieldswap/pull/3) shipped the playground code and [PR #4](https://github.com/NehaaHalwai/fieldswap/pull/4) enabled Pages. The signed-out check confirmed both planted errors and verified both exported tests against broken and fixed live pages. The local runner now supports [confirmation and standalone tests](local-runner.md). The [initial 0/4 and known rerun](independent-app.md) and [inconclusive expense chart](independent-expenses.md) remain distinct. Manual timing was incomplete. No speedup is claimed.

## Lifecycle evidence map

The model columns report local turn metadata for work performed so far. Unknown means the future task has no session evidence yet. A local test run does not establish CI, deployment or remote review success.

| Stage | Evidence or outstanding proof | Codex capability used or planned | Model | Effort |
|---|---|---|---|---|
| Understand | [Developer pain and alternatives](research-round-3.md), decision above | Web search and comparison of existing tools | gpt-6.3-astra | low |
| Plan | This plan and [contributor rules](../AGENTS.md) | Repository inspection and editing acceptance criteria | gpt-6.3-astra | low |
| Build | [Scanner](../src/scan.ts), [loopback runner](../src/local.ts), [classifier](../src/detect.ts) | TypeScript editing and shell execution | gpt-6.3-astra | low |
| Test | [First blind run and separate regressions](whole-page-review.md) | Fresh-context subagent for unseen cases, Playwright through the shell | gpt-6.3-astra | low |
| Review | [Local false-verdict review](whole-page-review.md). No external review arrived before PRs #1 and #3 merged. See [frozen baseline](frozen-engine.md) | Inspect code and run counterexamples locally. Request @codex review on GitHub | gpt-6.3-astra locally, unknown remotely | low locally, unknown remotely |
| Document | [Experiment record](detection-experiment.md), [model log](model-log.md), [README](../README.md) | Write reproducible evidence and limitations from test output | gpt-6.3-astra | low |
| Ship | [Live site](https://nehaahalwai.github.io/fieldswap/), [deployment](https://github.com/NehaaHalwai/fieldswap/actions/runs/52277549202) | Signed-out Playwright scans and downloaded regression tests via shell | gpt-6.3-astra | low |
| Automate | [PR workflow](../.github/workflows/engine.yml) and [PR checks](https://github.com/NehaaHalwai/fieldswap/pull/1/checks). [Weekly workflow](../.github/workflows/product.yml) and [successful manual run](https://github.com/NehaaHalwai/fieldswap/actions/runs/52277659715) | Edit PR workflow and inspect checks via shell | gpt-6.3-astra | low |

The blind examples are now known. New claims of generalisation require a new independent evaluation.
