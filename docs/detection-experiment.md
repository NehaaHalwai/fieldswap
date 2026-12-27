# Detection experiment · 27 December 2026

**Result** · Continue with explicit numeric targets and bounded observations. The default experiment matched 17 of 17 synthetic cases after tuning on the failures. This is a development set, not independent validation.

## Reproduce

Use Node 24, npm ci and installed Chrome. Run **npm run experiment** for the final settings. Set BROWSER_CHANNEL to msedge to try Edge. Run **npm run experiment -- --short** to exercise the narrower probes and timing from run 2. That mode should expose the two false positives and exit nonzero when it does. Browser timing can vary.

Chrome 159.0.8154.113, Playwright 1.66.1. A fresh browser context loads a synthetic page per trial. Playwright fulfils both HTML and JSON locally and blocks other URLs. Each case gets seven page loads, including three unchanged controls. The baseline has subtotal and total equal to 999. Subtotal takes 949 and 812. Total takes 1049 and either 1136 or 1598. The fixture signals readiness. The observer samples the single visible output three times. The classifier receives numbers and input fields only. No expected field is provided to it. A label of followed describes an observation and does not declare a bug.

| Run | Matched | Elapsed | All mismatches |
|---|---:|---:|---|
| 1 · original HTML | 14/15 | 24.816 s | Currency expected followed total, got unsure |
| 2 · UTF-8 and two harder cases | 15/17 | 25.222 s | Capped total and late update both expected unsure, got followed total |
| 3 · wider probe and longer sampling | 17/17 | 53.532 s | None |

Times cover the browser trial loop, excluding browser launch and dependency installation. The final direct case took 3.087 s. No human manual-edit timing has been collected. There is no measured speedup.

| Case | Expected and observed in run 3 |
|---|---|
| Direct binding | Followed total |
| Wrong binding | Followed subtotal |
| Constant | Never moved |
| Calculated fee | Unsure |
| Scaled | Unsure |
| Changing text | Unsure |
| Two visible targets | Unsure |
| Hidden duplicate | Followed total |
| Delayed render | Followed total |
| Rupee currency | Followed total |
| Missing response | Unsure |
| Missing target | Unsure |
| Two numbers | Unsure |
| Rounded total | Unsure |
| Capped total | Unsure |
| Late change | Unsure |
| Inconsistent controls | Unsure |

## Review

1. The original HTML lacked a charset declaration. Adding UTF-8 resolved the currency mismatch. The original malformed fixture is not retained as a mode.
2. The cap at 1200 was invisible below 1136. A probe at 1598 crossed it. A higher cap could still escape. Widening probes requires valid application-specific bounds.
3. A label initially displayed total, then switched to subtotal after 250 ms. Sampling over roughly 110 ms missed it. Extending to 350 ms caught it and increased runtime. Later changes can still escape.

The harness relies on a fixture-specific readiness marker and a known output selector. It does not discover targets on arbitrary pages. A calculation identical to a direct binding across every observed input cannot be distinguished by these trials. Keep scope to direct numeric displays. Mark known derivations and uncertainty explicitly in the eventual runner. Next gates are independent readiness detection, repeatability, a frozen revision, an unrelated licensed app, export red/green verification and a human manual comparison. No live deployment, PR or independent app test is claimed.
