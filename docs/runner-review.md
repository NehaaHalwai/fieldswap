# Runner and export review · 29 December 2026

Reviewed the local adapter and both generated test formats against controlled synthetic loopback pages. The engine and parser remain at 3b15513. Run `npm run test:adversarial` with Node 24, installed Chrome and project dependencies. See the [browser cases](../tests/adversarial.ts).

| Before the fix | Regression requirement |
|---|---|
| An arbitrary HTTP method appeared verbatim in the blocked report. | Reduce unknown methods to OTHER. |
| The local runner accepted a 404 page that fetched the expected data. | Reject unsuccessful top-level responses and report the status. |
| A different labelled value reused the selected ID and passed the local export. | Fingerprint the observed identity context along with the selector. Changed context requires confirmation again. |
| A hidden playground number passed. | Require a visible target at the text check. |
| Rendered text appeared in Playwright assertion output. | Compare booleans and keep unexpected text and response bodies out of the assertion. Disable default capture in the spec. |
| An unrelated numeric field could enter generated source. | Allow only scenario-specific sample keys and labels. |
| A POST was fulfilled as a synthetic GET and passed. | Reject the wrong method. |
| A 404 fixture with matching text passed the playground export. | Require successful navigation to the intended fixture. |

The first six reproductions were committed at c16d3c4 before 4fd5621. The initial hidden case lacked a UTF-8 declaration and failed on currency decoding. With that fixture corrected the old test incorrectly passed a hidden amount. The last two false passes were committed at bf0a066 before their fix.

## FieldSwap skill trial

Followed the [repository skill](../.agents/skills/fieldswap/SKILL.md) manually on a disposable copy of the [checkout](../examples/demo.html) using [synthetic data](../examples/demo.json). This tests the consent and repair workflow, not automatic skill discovery or independent-app accuracy.

1. Two attempts to reach a separately started server failed navigation. Running the server and CLI in one process tree resolved setup. Pay now followed subtotal.
2. The developer explicitly confirmed total and authorized a change only to the copy. The CLI reported expected total, observed subtotal and exported a standalone Playwright spec.
3. Chrome reported one failed test, exit 1. The binding assertion expected consistent and received bug. Changed only `order.subtotal` to `order.total` in the disposable HTML.
4. The same spec passed in 8.1 seconds, exit 0. Each session used a fresh loopback port and the same synthetic values. The checked-in demo remains broken intentionally.

Spec SHA-256 before and after the edit was `0C7EF2597149337C0C9BF3D5FB5674EC624168DE478A2A122A985B8647001756`. The private trial files were excluded. A new export uses a fresh random salt, so its digest will differ.

## Limits

Regenerate older exports to receive these changes. Identical visible context can still conceal a different component. Sampling cannot rule out changes after the observation window. Use trusted synthetic apps and a clean test project. Custom reporters, debug logging, CLI capture overrides and terminal recording can reveal data outside FieldSwap’s control.
