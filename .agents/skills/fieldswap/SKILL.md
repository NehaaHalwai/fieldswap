---
name: fieldswap
description: Scan a developer-owned local UI for visible numbers that may follow the wrong JSON field. Use for FieldSwap binding checks or its bundled demo.
---

Run from the FieldSwap repository root with Node 24, installed Chrome and project dependencies. See the [runner guide](../../../docs/local-runner.md).

- For an authorized HTTP loopback app, use the developer’s synthetic JSON config with `npm run scan -- <config>`. Ask for a missing config or app start command. Never use production data, capture credentials or relax the request allowlist.
- For the bundled sample, run `npm run demo`. Let the developer choose the row and expected field. Never supply “yes” on their behalf. If input is unavailable, stop at confirmation and report the observation. Exit 2 on a declined choice means no test was exported.
- State which visible value followed which field. Keep selectors and private settings out of saved output. Never infer intent from labels or treat “never moved” or “unsure” as a bug. Attached units such as `3hrs` are unsupported.
- Ask “Which field should this value follow, and do you want me to change the binding?” Wait for explicit confirmation of the expected field and permission to edit before fixing anything. Choosing a field alone does not authorize edits.
- For an approved local fix, use `npm run scan -- <config> --confirm --export binding.spec.ts` with a new filename. Verify a binding mismatch before editing and run the identical test after the change with `FIELDSWAP_CONFIG` set to that config. Report setup or inconclusive failures separately.
