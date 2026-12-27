# Independent app 2 · single run before further changes

27 December 2026. A fresh-context selector subagent had no access to engine code, tests, documentation or prior results. It was asked for a small licensed static app outside results summaries with a same-origin numeric JSON GET at load time. It selected [Manjiri Gole’s expenses chart](https://github.com/manjirigole/expenses-chart-component-main/tree/c29d349737bbe6b83cf1c8f54241e19f6dec7d28), [MIT, 2025](https://github.com/manjirigole/expenses-chart-component-main/blob/c29d349737bbe6b83cf1c8f54241e19f6dec7d28/LICENSE). It inspected source only.

The engine was pinned at [8de78de](https://github.com/NehaaHalwai/fieldswap/commit/8de78de985e6a424535f010e0afbc162d6d0c9e9) before evaluating the app. The [harness](../experiments/expenses.ts) checks that src is unchanged and the app is clean. No upstream edits, dependencies, build, injected markup or engine changes. The harness adds a passive Playwright console listener to count one known application error. No page content or readiness signals were supplied to detection.

## Setup

Use Node 24, Git, installed Chrome and npm ci. From the project root the reproduction commands are below. Do not count a reproduction as a fresh independent run.

```sh
git -c core.autocrlf=false clone --no-checkout --no-tags https://github.com/manjirigole/expenses-chart-component-main.git .fieldswap/expenses
git -C .fieldswap/expenses -c core.autocrlf=false checkout --detach c29d349737bbe6b83cf1c8f54241e19f6dec7d28
node experiments/expenses.ts
```

The HTTP loopback page loads /styles.css, /script.js, /images/favicon-32x32.png and /images/logo.svg. The mock uses the original data.json array. Two probe values per /i/amount are 10+i and 70+i, with i from zero to six. Fourteen probes and three controls ran in one invocation. No hovering or other interactions.

## All observations

Chrome 159.0.8154.113. Setup within the script took 0.900 s including revision checks, browser launch and server startup. The scan took 15.763 s. Combined 16.663 s excludes upstream download, human configuration, Node startup and teardown.

| Display | Source | Observed |
|---|---|---|
| My Balance | Static currency | Unsure |
| Last 7 days | Number embedded in heading | Unsure |
| Total this month | Sum of seven amounts | Unsure |
| Change from last month | Static percentage | Unsure |

17/17 page loads, zero local file errors. On each load the app logged a caught reference error. The [upstream script](https://github.com/manjirigole/expenses-chart-component-main/blob/c29d349737bbe6b83cf1c8f54241e19f6dec7d28/script.js) calls undefined displayCurrentAmount after rendering the sum. Blocked requests were 17 cross-origin stylesheet GETs and 17 unlisted GETs of type other. No fixes or retries.

All four reasons were “Missing or ambiguous target”. The unkeyed container structure remains conservative. The sum warrants uncertainty but this does not demonstrate recognition of arithmetic. Two static values received no useful constant verdict. The seven individual amounts appear only on mouseenter, so there were **zero visible direct bindings to score**. This result is inconclusive for direct binding accuracy. It does not independently confirm the 4/4 known-app rerun. The original [0/4 result](independent-app.md) stands.
