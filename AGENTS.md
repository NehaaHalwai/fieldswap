# FieldSwap contributor instructions

Read docs/PLAN.md before changing scope. Preserve the research trail. FieldSwap is the selected product.

- Keep classification deterministic and shared between local runner and public playground. Adapters supply observations only. Never use fixture names, expected fields or hidden answer keys to decide what moved.
- Probe one field at a time. Validate baseline stability, response completion, visibility and target identity. Return unsure with an explanation when observations conflict. Never moved is limited to the actual probes. Require explicit developer intent before calling anything a bug.
- Run only against authorised local apps with synthetic inputs and isolated browser contexts. Avoid writes to the target service. Never persist response bodies, headers, cookies, tokens, raw DOM, private URLs or user values in reports, exports, traces or CI artifacts. Prefer allowlisted synthetic output.
- Keep tests for correct, wrong, constant, calculated, unstable, delayed and ambiguous displays. Record failed cases and limitations. Verify exported tests fail on a broken fixture and pass after correction. Check the independent app only after recording the frozen engine revision.
- Before a public push inspect all outgoing files, history and identity metadata for private material. Show the inventory and findings to the owner. Never publish private author details or session logs. Keep commits focused.
- Keep docs/model-log.md current per task. Use only local session records for model and reasoning effort, otherwise write unknown. Record actual results, commands and remaining gaps. A requested review, planned test or configured workflow is not proof of success.
- Dark only. Checkout and inventory are required. Defer fitness and saved history. Use free tooling and hosting. No paid APIs.
