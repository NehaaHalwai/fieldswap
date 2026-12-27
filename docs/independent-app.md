# Independent validation · results summary

27 December 2026 · [Frozen reference](frozen-engine.md) · [Reproduction harness](../experiments/independent.ts)

## Selection before execution

After recording the merge baseline, I selected [lixandro96/Results-summary-component at 8a3dea3](https://github.com/lixandro96/Results-summary-component/tree/8a3dea3a59d66ea6b370985c9ac5ab779f830504). The [MIT license](https://github.com/lixandro96/Results-summary-component/blob/8a3dea3a59d66ea6b370985c9ac5ab779f830504/LICENSE) credits lixandro96, 2023. No upstream code or design files are included in this PR.

Selection criteria were an independently authored, unbundled browser page, an explicit license and a numeric JSON GET at runtime. The [script](https://github.com/lixandro96/Results-summary-component/blob/8a3dea3a59d66ea6b370985c9ac5ab779f830504/js/main.js) loads a static JSON resource by HTTP GET when the document is ready. This exercises browser fetch and rendering without an external service. It does not cover a production API. I inspected candidates for licensing and loading strategy before picking one. No other app was scanned.

## Reproduce on a clean checkout

Use Node 24, Git and installed Chrome. From the repository root run the following once, with an empty destination directory.

```sh
npm ci
git -c core.autocrlf=false clone --no-tags --no-checkout https://github.com/lixandro96/Results-summary-component.git .fieldswap/upstream
git -C .fieldswap/upstream -c core.autocrlf=false checkout --detach 8a3dea3a59d66ea6b370985c9ac5ab779f830504
node experiments/independent.ts pristine
```

For the first run I initially cloned under ignored node_modules, then made a separate local clone at the path above so package installs cannot remove the experiment. An initial archive command used a nonexistent output directory and a sandboxed local clone failed. The host clone succeeded. Both were setup errors before page testing.

**Application edits for the pristine run: zero.** No IDs, labels, endpoint rewrites, readiness hooks, response transformations, dependencies or builds were added to the app. No engine or runner edits. The harness verifies the pinned clean checkout and the five baseline source blobs before launching. It serves only explicit files on a random HTTP loopback port, sets MIME types, no-store and a restrictive resource policy. The page request is for the site root. The template is the unchanged upstream data.json array. The runner intercepts /data.json, supplying three controls and two alternatives per score. For zero-based index i the probes are 31+i and 91-i. Setup and browser launch are excluded from scan timing.

The seven manually declared paths are /js/main.js, /assets/css/style.css, /assets/images/favicon-32x32.png and the reaction, memory, verbal and visual SVGs under /assets/images/icon-NAME.svg. These were straightforward to enumerate from index.html and data.json. No broad allow rule or asset auto-discovery was needed.

## First frozen run · failed to identify the bindings

Chrome 159.0.8154.113 · one page · 11 navigations completed · zero page-load failures · 13.719 seconds. The scanner returned 11 findings. All reported “Missing or ambiguous target”.

| Original page element | Source checked in upstream code | Verdict |
|---|---|---|
| Main score | Static 76 | Unsure |
| Main scale | Static of 100 | Unsure |
| Comparison text | Static 65% inside prose | Unsure |
| Reaction score | /0/score | Unsure |
| Reaction denominator | Static / 100 | Unsure |
| Memory score | /1/score | Unsure |
| Memory denominator | Static / 100 | Unsure |
| Verbal score | /2/score | Unsure |
| Verbal denominator | Static / 100 | Unsure |
| Visual score | /3/score | Unsure |
| Visual denominator | Static / 100 | Unsure |

- Direct fields identified: **0/4**. Unsure: **11/11 (100%)**. No followed or never moved calls were made, so precision for either class is undefined.
- Blocked GETs: 11 cross-origin stylesheet requests and 11 unlisted requests of type other. The report does not prove the identity of the latter. The results still rendered.
- Review after the run: the two numeric sections and repeated unkeyed rows trigger the frozen positional-identity guard. Each live score also has a numeric denominator child. Even allowing more assets would not resolve those ambiguities. No fixes or reruns were made to improve this result.

## Blinded timing protocol

The separate local comparison is not part of the pristine run. A fresh subagent copied the upstream page and license, equalised all four scores to 70 in data.json and changed exactly one binding in js/main.js. It verified one mismatch on distinct inputs. All other app files used are unchanged. The challenge source, answer and automated result remain ignored and outside the PR. Neither the planted row nor its automated outcome is disclosed here.

The automated run starts with the equal-score copy and uses the same probe plan. It excludes setup. For the human trial have the page and mock open before timing. Start at the first edit. Change a single score, save, refresh, observe, and restore it before probing another. Stop as soon as the wrong category and actual source are identified. Report elapsed time, answer and any failed attempts. Do not inspect the implementation or answer. Compare task completion as well as elapsed time. If either method fails to identify the mismatch, do not claim a speedup.

Manual host setup initially timed out from another process in the sandbox. A host restart refused the first connection while starting up. After startup, page, script and data returned HTTP 200, all four scores were equal, and the answer and result paths returned 404. These setup issues are separate from the pristine scan.
