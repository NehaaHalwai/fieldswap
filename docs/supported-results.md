# Independent product list · 30 December 2026

**Both direct prices were correctly identified on the first scan.** The separate planted challenge produced a binding failure and an unchanged passing test after restoration. This is a two-price example with synthetic responses. It does not establish general accuracy or a speed advantage.

## Before execution

- [Eligibility rules](supported-protocol.md) and medium-effort rationale were committed at 924d0c8 before selection. The narrower scope follows the [attached-unit failure](unseen-results.md). No earlier result was rescored.
- A fresh subagent with no engine or report access searched GitHub for `frontend mentor product list with cart license:mit language:javascript` sorted by stars. It selected the first result, [Angela J Holden’s Product List with Cart](https://github.com/angelajholden/product-list-with-cart/tree/a004a66c0d09a0a9121f7f81b6eedf1fb946a4de), [MIT](https://github.com/angelajholden/product-list-with-cart/blob/a004a66c0d09a0a9121f7f81b6eedf1fb946a4de/LICENSE.md). Other candidates were inspected while clarifying that optional Google Fonts could remain blocked. The app has a local sans-serif fallback. No external API or font was required.
- [Original source](https://github.com/angelajholden/product-list-with-cart/blob/a004a66c0d09a0a9121f7f81b6eedf1fb946a4de/js/main.js#L259-L302) renders each numeric price with a dollar sign and two decimal places. All synthetic values were integers, so formatting preserved the value. No click, arithmetic or unit parsing was needed.
- Commit e255463 pinned the [manifest](../experiments/supported.json) and [harness](../experiments/supported.ts). No browser preflight. The clean upstream page and six local assets were served on loopback with one mocked GET. The fixture used two synthetic products instead of the full catalog. Engine files matched 3b15513 and runner files matched 441ffa6. No source edits or tuning.

## Single pristine run

Chrome 159.0.8154.113 on Windows. Two baseline loads, four one-field changes and one closing control. Both prices began at $7.00. First-price alternatives were 11 and 13, second-price alternatives 17 and 19.

| Row | Display | Expected direct field | Observed |
|---|---|---|---|
| 1 | Maple Waffle | /0/price | Followed /0/price |
| 2 | Citrus Cream | /1/price | Followed /1/price |
| 3 | Cart count in prose | Outside denominator | Unsure, ambiguous or unsupported number |
| 4 | Copyright year | Outside denominator | Never moved during these probes |

The first two selectors were declared before execution. Extra labels are inferred from source order. No missing targets, false direct matches or false constants observed. **2/2 direct bindings, 1/4 observations unsure.** All seven pages reached DOM ready with seven successful JSON responses, zero local serving failures and zero uncaught page errors. Seven cross-origin stylesheet GETs and seven unlisted GETs of type other were blocked. There were 14 console errors. Only counts were recorded, so their specific causes are unverified. Scan time 12.708 s excluding browser launch and setup.

## Separate challenge and export

The in-memory substitution made the first product read the second price. Rows 1 and 2 both followed /1/price. Rows 3 and 4 remained unsure and never moved respectively. The CLI again blocked seven stylesheet and seven other requests. The harness supplied row 1, field 1 and yes from the locked source mapping. This was automated confirmation, not a human timing trial.

| Same exported spec | Exit | Playwright |
|---|---:|---|
| Planted source | 1 | Failed specifically on Binding mismatch |
| Pristine source restored | 0 | Passed |

The challenge scan and two replays served 21 documents with zero local serving failures. No separate console counts were collected in this phase. The harness compared the spec bytes after each execution. SHA-256 was `eef455286118f1deef966d17bcedb3f02fc6e1ff11f71704f4f709de6058e502`. Fresh exports use random salts. The upstream checkout stayed clean. No setup failures or retries occurred.

## Reproduce as a known case

Use a full FieldSwap checkout with Node 24, Chrome and `npm ci`. The upstream directory must be absent before cloning. This experiment is separate from routine CI.

```sh
git clone --no-checkout --no-tags https://github.com/angelajholden/product-list-with-cart.git .fieldswap/supported-app
git -C .fieldswap/supported-app checkout --detach a004a66c0d09a0a9121f7f81b6eedf1fb946a4de
node experiments/supported.ts first
node experiments/supported.ts challenge
```
