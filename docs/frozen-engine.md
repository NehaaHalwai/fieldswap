# Frozen engine baseline

27 December 2026 · [PR #1](https://github.com/NehaaHalwai/fieldswap/pull/1) merged as [ebca8435e23ee12343b8aacd8f6d8191a8ee7b0c](https://github.com/NehaaHalwai/fieldswap/commit/ebca8435e23ee12343b8aacd8f6d8191a8ee7b0c). The second parent is approved head c3b273cca839ba9abda149275ffc8548ab1d9b69. The source tree matches that head. [CI passed](https://github.com/NehaaHalwai/fieldswap/actions/runs/52132843376).

No external Codex review arrived before merge. GitHub showed zero submitted reviews, zero inline comments and only the [review request](https://github.com/NehaaHalwai/fieldswap/pull/1#issuecomment-8123247638) in conversation.

| Frozen file | Git blob |
|---|---|
| src/detect.ts | 59343f73986ffc5d0f3b38a98144d9e45a6d04f6 |
| src/scan.ts | 11d2586ce6c9210dc18064f597e664f9f5f973be |
| src/observe.ts | 65d83c4d8cf2217ea08cf92f79dd129be29044f4 |

Verify with git diff --exit-code ebca843 HEAD -- src/detect.ts src/scan.ts src/observe.ts. The independent evaluation starts on validation/independent-app after this record. Keep any subsequent runner changes separate.

## New frozen baseline after PR #2

27 December 2026 · [Merge 3b1551329893290123d6c26f587d56896fd33a18](https://github.com/NehaaHalwai/fieldswap/commit/3b1551329893290123d6c26f587d56896fd33a18) incorporates [PR #2](https://github.com/NehaaHalwai/fieldswap/pull/2) head d2395bd after [green CI](https://github.com/NehaaHalwai/fieldswap/actions/runs/52138580791). All three engine files match the approved head.

| Frozen file | Git blob |
|---|---|
| src/detect.ts | 59343f73986ffc5d0f3b38a98144d9e45a6d04f6 |
| src/scan.ts | 1362601ec7d0721513cb1ff3285e83a2c994bc6b |
| src/observe.ts | 65d83c4d8cf2217ea08cf92f79dd129be29044f4 |

The [first app failure and reruns](independent-app.md) and [inconclusive second app](independent-expenses.md) remain part of the evidence. Do not change the engine without owner approval.
