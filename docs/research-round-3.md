# Round 3 · Can you trust the screen an agent just built?

27 December 2026 · Solo developer · Four days · Submit by 1 January 2027

**Pick FieldSwap.** Show a checkout where subtotal and total both read ₹999. The API is real, the screenshot is perfect and the test passes. Ask the judge to add a delivery fee. The API total moves to ₹1,049. The amount on the Pay button stays at ₹999. Now change only the subtotal and watch the button move. Give the developer a repeatable failing check for the exact wiring mistake.

That second move is the pitch. A stale button could have many causes. Seeing it follow the wrong field gives the developer a specific place to look. The everyday user is the developer deciding whether a plausible change is ready to merge, whoever wrote it.

## Evidence before ideas

- **GitHub issues.** One developer reports [an agent changing tests to pass](https://github.com/anthropics/claude-code/issues/7074). Another describes [losing uncommitted edits during a revert](https://github.com/anthropics/claude-code/issues/16098). A [Roo Code feature request](https://github.com/RooCodeInc/Roo-Code/issues/11710) raises the problem of combining parallel edits.
- **Hacker News.** A [discussion of agent behaviour](https://news.ycombinator.com/item?id=46600376) includes a report of deleted failing tests. [Ask HN on AI-assisted diffs](https://news.ycombinator.com/item?id=46619855) describes how difficult it is to infer changed behaviour from a patch. A [duplicate-code discussion](https://news.ycombinator.com/item?id=48762038) shows developers already trying similarity search.
- **Stack Overflow.** A [frontend developer asks how mocked tests can catch API changes](https://stackoverflow.com/questions/34816578/how-to-detect-api-modifications-when-mocking-e2e-tests). Another reports [tests passing alone and failing together](https://stackoverflow.com/questions/66223416/rspec-tests-pass-when-running-individually-but-fails-when-running-all-together). Both problems predate coding agents.
- **Developer forums.** A [Cursor user reports fabricated values presented as real](https://forum.cursor.com/t/canceling-subscription-for-malfeasance/132368). Another describes [unrelated edits during a focused task](https://forum.cursor.com/t/agent-with-confusion-hallucinations-and-mutiny-100-broken/168293). These reports motivate checking what changed independently of the agent’s explanation.

These are reports, questions and requests. They establish examples, not incident rates or proof that AI increased them. The equal-price checkout is an invented test case. The sources support the broader trust problem. They do not establish how often two fields accidentally agree. Each idea targets a common development workflow with potential for broad adoption. No audience estimate in millions has been verified.

## Eight bets and the competition screen

I searched public GitHub repositories and issues, product sites, package listings, the Chrome Web Store and related research. Search terms below are grouped by intent. I reviewed descriptions and documentation, without installing competitors. A tool that already delivers the core outcome was enough to kill the idea. The two survivors are hypotheses about a narrower workflow. Neither has proven novelty.

### 1. FieldSwap · advance to experiment

**User and small version.** A frontend developer selects one rendered amount and its expected JSON field. For one local read-only page, replay a response with equal-valued fields changed individually. Show which change the label followed and save the smallest observed failing example. Applicable to checkout totals, planned versus actual figures, and other direct displays.

**Search.** GitHub queries covered Playwright fake-data audits, API response mutation and DOM field tracing. Product searches covered UI-to-API inspectors and wrong-field binding. [MockHunter](https://github.com/CodeShuX/mockhunter) classifies visible data sources. [WhereFrom](https://chromewebstore.google.com/detail/wherefrom-api-data-inspec/nfnckekikocphclcpjpdlgmlhdecpbdl) advertises field paths and formatting. [Intercepto](https://chromewebstore.google.com/detail/intercepto/kpnoaekilgeobgmbnembajffdfpdphfe) lets developers inspect and edit responses.

**Verdict.** Kill generic fake-data detection and click-to-trace. Keep automated trials that distinguish two plausible fields when their initial values are identical, then produce an executable regression check. Manual overrides are a serious substitute. If an inspector already automates this sequence, drop it.

### 2. Test Salvage · advance to experiment

**User and small version.** A maintainer receives an agent patch that replaces old tests with equally numerous green ones. Run the old and new suites against the same small set of deliberate faults in one unchanged function. Try removed standalone tests one at a time. Offer one old test only when it passes on clean code and restores detection of a missed fault.

**Search.** GitHub queries covered test weakening, kill matrices and restoring deleted tests. Product and paper searches covered mutation testing across test refactors and lost assertions. [Mutator](https://github.com/mizchi/mutator/blob/main/docs/cli.md) rechecks affected faults when tests change. [Gitta](https://gitta.io/test-quality) flags weakened tests. [Radforge](https://www.radforge.dev/) exposes faults that survive. [Research on test refactoring](https://link.springer.com/chapter/10.1007/978-3-031-94544-1_12) directly anticipates comparing fault detection across suites.

**Verdict.** Kill the score and the warning. The remaining value is recovering a specific compatible test from the developer’s own diff and demonstrating exactly what it buys back. No claim that comparing suites is new.

### 3. Patch Diet · kill

**User and small version.** Developers reviewing sprawling agent edits give a local tool one acceptance test. It removes unrelated patch hunks in a scratch copy and reruns the test to find a smaller passing patch.

**Search.** GitHub and package search for AI diff minimisation, hunk reduction and test-guided patches found [vibemin on GitHub](https://github.com/francescoVaglienti/vibemin) and its [PyPI release](https://pypi.org/project/vibemin/). [Commit Delta](https://github.com/robbyczgw-cla/commit-delta) tackles the failure-inducing direction. Vibemin already promises the central demo. Passing one test also cannot establish that discarded work was dispensable.

### 4. Parallel Crash Test · kill

**User and small version.** Anyone integrating two branches runs the same smoke test on each branch and a temporary merge. Reveal the pair that passes separately and fails together.

**Search.** GitHub and product queries for semantic merge conflicts, parallel agents and combined worktree tests found [Radar](https://github.com/Jake-Network/radar), [Gitta](https://gitta.io/for/platform-engineering) and [Merget](https://merget.ai/). Testing combined agent work is already central to this category. A prettier merge animation adds little.

### 5. Keep My Edits · kill

**User and small version.** A developer starts an agent with unfinished work. Capture the dirty tree locally, then preview a return to the exact pre-agent state for one file.

**Search.** GitHub and editor searches for uncommitted work, agent snapshots and checkpoint restoration found [Timeagent](https://github.com/timeagent-dev/timeagent), [Quicksave](https://github.com/qorexdevs/quicksave) and [Cursor’s checkpoint workflow described by Stanford](https://ailearninghub.law.stanford.edu/cursor/review-the-code/). Timeagent targets this need directly. Safely untangling interleaved human edits would also exceed four days.

### 6. Mock Expiry · kill

**User and small version.** A frontend team compares a folder of passing response fixtures with a changed API contract. Highlight the first field that can no longer occur.

**Search.** GitHub and product searches for OpenAPI mock drift, fixture validation and contract checks found [Pactwork](https://github.com/adrozdenko/pactwork), [Driftcheck](https://github.com/Godavenger/driftcheck) and [Swagger contract testing](https://swagger.io/product/contract-testing/). Contract-backed mocks already address the core job. FieldSwap instead tests a case where both fields remain valid under the contract.

### 7. Test Neighbour · kill

**User and small version.** A developer sees a test fail only in the full suite. Replay subsets of the preceding tests and return the shortest failing sequence found within a time limit.

**Search.** GitHub searches for pytest order dependencies and product searches for flaky-test bisection turned up [pytest-find-dependencies](https://github.com/mrbean-bremen/pytest-find-dependencies) and [RSpec bisect in a CI workflow](https://thinkingeek.com/2022/08/04/rspec-bisect-github-actions/). A built-in runner option already creates the memorable moment.

### 8. Already Written · kill

**User and small version.** Developers accepting generated helpers compare a changed function with existing implementations and jump to the nearest reusable one despite renamed variables.

**Search.** GitHub and product searches for semantic clones, AI-generated duplicates and function reuse found [Slopo’s repository](https://github.com/rafal-qa/slopo), [Slopo’s product](https://slopo.dev/) and [Carrick Reuse](https://docs.carrick.tools/carrick-reuse). Similarity search is crowded. Proving behavioural equivalence across real dependencies would be a much larger project.

## Finalist 1 · FieldSwap

### The minute on stage

| Time | What the judge sees |
|---|---|
| 0–10s | Two local checkout builds look identical. Both pass the same ₹999 test. Ask which one is broken. |
| 10–20s | Select the Pay amount and declare that it should display the API total. The tool finds subtotal and total both equal 999. |
| 20–35s | Replay total at 1049 with subtotal fixed. Only one button follows. Replay subtotal at 949 with total fixed. The other button moves. Highlight the changed digits in place. |
| 35–48s | Show the two observed relationships next to the original response. Save the first mismatch as a small regression test. |
| 48–60s | Run it against the broken and corrected builds. Red, then green. Let the judge choose another amount. |

The checkout response exposes only subtotal and total. The mock service permits a positive fee between them. Each trial keeps total at least as large as subtotal. The illustration does not assume arbitrary business fields can be independently varied.

**Hardest risk — mistaking correlation for intent.** A rounded value, delayed render, cached response or derived total can make a sound implementation appear broken. The developer supplies the intended field. Repeat the unchanged baseline, verify that the requested response was consumed, wait for a stable visible value and repeat with a second amount. Return inconclusive for unstable controls, multiple matching elements or unsupported transformations. Report observed dependence only. No claim about the database, author intent or backend correctness.

### One-hour experiment before committing to the build

- **0–10 min.** Ask another developer for a tiny local page with three variants hidden from the operator. One reads total, one reads subtotal, one always displays 999. Use synthetic inputs. A solo alternative is to shuffle the variant labels before running.
- **10–25 min.** Use existing browser response overrides or an existing test runner to supply a repeated baseline and two valid changes per field. Record the label after every render. Skip interface work.
- **25–40 min.** Predict the three variants from observations alone. Add a fourth with a changing baseline. Require an inconclusive result there. Repeat a cold run.
- **40–50 min.** Turn one observed mismatch into a check and rerun it against the correct and incorrect builds. Time how long a developer takes to reach the same conclusion using an ordinary response editor.
- **50–60 min.** Try a second developer-owned page with a direct numeric binding and a different response shape. Count page-specific edits and inspect the export.

**Go only if** all three stable behaviours are correctly distinguished twice, the unstable case is withheld, the saved check fails then passes, and the second page works with only endpoint, selector, field and display-format settings. Require a repeat run under 30 seconds and a clear advantage over manual editing. Kill if the operator has to inspect source to label results or script each page individually. This experiment tests feasibility and differentiation. It cannot establish market size.

## Finalist 2 · Test Salvage

### The minute on stage

| Time | What the judge sees |
|---|---|
| 0–12s | Old and new suites both pass. Both have three tests and run every line of a function granting free shipping at ₹500. |
| 12–25s | Change the threshold from inclusive to exclusive in a disposable copy. The old suite catches it. The replacement suite stays green. |
| 25–40s | Try each removed test against the clean and faulty versions. Only the old exact-₹500 test restores detection. |
| 40–52s | Preview that test as a one-test patch. Accept it in the demo copy. The faulty version turns red. |
| 52–60s | Restore the correct threshold. Green. Show a harmless test rename where the tool recommends no restoration. |

**Hardest risk — reviving obsolete requirements.** A deliberately removed assertion may encode yesterday’s behaviour. Restrict the first release to an unchanged pure function, unchanged public signature and standalone tests with no shared setup. Reject incompatible imports and flaky baselines. Present a candidate for human acceptance. Never edit the working tree automatically.

### One-hour experiment

- **0–15 min.** Prepare three small test-only diffs for a threshold, a string normaliser and a list filter. Include one missing boundary, one equivalent rewrite and one removed test that depends on a missing fixture.
- **15–30 min.** Run old and new tests against identical clean functions and two hand-selected faults per function. Record individual failures, including setup errors separately.
- **30–45 min.** Try the deleted tests separately. Keep only candidates that pass cleanly and fail by assertion on a previously missed fault.
- **45–60 min.** Rerun the proposed patch twice. Compare the recommendation with the raw mutation report and ask another developer whether it saved any investigative work.

**Go only if** the boundary test is recovered, the equivalent rewrite yields no suggestion, the missing fixture is explicitly unsupported and both reruns agree within 30 seconds each. Kill if ordinary mutation output already gives the tester an equally fast fix or the prototype needs generated replacement tests.

## Decision and delivery

**Choose FieldSwap.** Both ideas make a green test fail for a reason the judge can inspect. The checkout makes the failure visible before the judge has to understand mutation testing. The runner-up requires two compatible test suites, and the underlying comparison has closer research precedent.

**Why a strict judge could reject it.** “You automated two response edits in a toy checkout. I can write that test myself.” That criticism wins if the submission only plays back a canned animation. The most valuable evidence is an uncut run on a second, unfamiliar local app with a judge-chosen value and an exported check that runs independently. If that fails, withdraw the claim of general usefulness. A developer still has to know what the button should mean.

### Four-day ceiling if the experiment passes

| Day | Deliverable and evidence |
|---|---|
| 28 Dec | Understand and plan. Run the experiment, time the manual alternative, record rejected cases and define supported inputs. |
| 29 Dec | Build and test. One local page, one read-only JSON response, two numeric fields and one text element. Use Codex to generate blind variations and boundary fixtures. Verify expected results independently. |
| 30 Dec | Review and document. Have Codex challenge false positives, stale renders and export privacy. Test a second app. Save the failure that changed the design and a reproducible walkthrough. |
| 31 Dec | Ship and automate. Publish a static interactive playground and local developer runner in the new public repo. Automate red/green fixture checks, verify the public link signed out and record the live minute. |

**Free deployment assumption.** The hosted playground runs the actual comparison on bundled synthetic pages with editable values. A local runner handles a developer’s own app. The public site never fetches private URLs or runs submitted repositories. Keep traces local, exclude cookies and headers, and preview only synthetic or explicitly selected fixture fields before export. No hosted model, paid API or browser farm. Free hosting, judge access, elapsed times and competition cutoff remain unverified. No stack selected, product built or experiments run in this research round.
