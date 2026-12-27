# Everyday problems worth four days

27 December 2026 · Solo build · Decision before implementation

**Pick 1, School Notice Changes.** A parent should be able to answer “What changed for my child, and what still goes in the bag?” after three almost identical notices. The strongest demo changes one instruction for one class while preserving an earlier instruction that the latest message never repeats.

The [parent who reported 51 school emails in 30 days](https://www.reddit.com/r/UKParenting/comments/1ym5gbt/) described essential information buried in a third message. That specific failure gives us a realistic acceptance test. Validate it today before investing four days.

## Evidence and limits

I used the supplied everyday theme, weights, solo and new public repo rules, free hosting, no paid APIs and 1 Jan 2027 deadline as constraints. I could not independently confirm the contest terms or cutoff time zone. Target a working public link by 31 December. This local repo started empty with no remote. Public visibility remains unverified.

The linked discussions are anecdotal evidence of the problem or workaround. They do not establish prevalence, local demand or willingness to switch. Product links describe advertised features I have not tested. All proposed gaps, demos, time estimates and scores are **unverified hypotheses**. Examples are fictional. Each concept assumes a single-device demo on free hosting with no paid services. Codex would assist development. None depends on a live AI service.

## Ten candidates

### 1. School Notice Changes

**Who and evidence.** Parents juggling several classes who [skim apparent duplicates](https://www.reddit.com/r/UKParenting/comments/1ym5gbt/). They reread threads or use tools like [Calendar Go](https://app.calendargo.ai/school-calendar-app/) for schedule updates.

**Gap and demo.** Compare selected instructions across pasted notices for one event. A trip moves to Friday for 4B only. Show Thursday unchanged for 4A, retain both classes’ packed lunches, and let a parent open the exact line behind each item.

**Codex fit.** Ask Codex to turn synthetic corrections into expected outcomes, challenge class boundaries in review and exercise the compare-and-confirm flow in a browser.

### 2. Shift Swap Check

**Who and evidence.** [Nurse couples arranging childcare around rotating shifts](https://www.reddit.com/r/nursing/comments/1rgecer/) use opposite workdays or shared planners. [HomeShift](https://homeshiftapp.com/) already advertises coverage gaps.

**Gap and demo.** Test one proposed swap privately before changing the family plan. Add a 25-minute commute and watch a seemingly covered pickup turn into a 15-minute gap. Reject the swap and recover the original plan.

**Codex fit.** Generate midnight and touching-interval tests, compare calculations with a minute-by-minute reference and inspect the timeline on a narrow screen.

### 3. Knit Checkpoint

**Who and evidence.** [Knitters lose their place even with markers](https://www.reddit.com/r/knitting/comments/1ljoj3c/). [Multiple counters](https://www.reddit.com/r/knitting/comments/1nacwl2/) and [tap histories](https://play.google.com/store/apps/details?id=com.teamexit.rowcounter) already exist.

**Gap and demo.** Recover from undoing actual fabric across overlapping repeats. Rip back five rows and see both the cable and increase instructions return to their correct positions in one action.

**Codex fit.** Generate independent row-by-row examples for two repeat lengths, test rollback after reload and review large controls for one-handed use.

### 4. One Oven, Late Start

**Who and evidence.** [Home cooks coordinating dishes](https://www.reddit.com/r/Cooking/comments/1u1lvtw/) start the longest first or cook ahead. [ServeTogether](https://apps.apple.com/gb/app/servetogether-cooking-planner/id6847476139) advertises backward planning and appliance conflicts.

**Gap and demo.** Recover mid-meal with fixed user-entered durations. Delay the first tray by 12 minutes, keep completed tasks fixed and show the earliest achievable dinner time for the chosen order.

**Codex fit.** Check small schedules by exhaustive enumeration and test that a delay never shortens a cooking step.

### 5. Flatmate Basket

**Who and evidence.** [Housemates sharing only some staples](https://www.reddit.com/r/Frugal/comments/16fubes/) buy separately or split common goods equally.

**Gap and demo.** Explain exceptions on a mixed shop. Remove one person from milk and show exactly how a basket discount and the last paisa move while the total stays fixed.

**Codex fit.** Generate uneven splits and verify every allocation sums to the receipt under a documented rounding rule.

### 6. Move-In Match

**Who and evidence.** [Renters documenting pre-existing damage](https://www.reddit.com/r/LifeProTips/comments/1b4x9d9/) take photos before unpacking and save them in albums.

**Gap and demo.** Make repeat photos easy to match by room and angle. Overlay the old doorway view on a new one, then reveal the same scratch in a paired report.

**Codex fit.** Test orientation and missing pairs with synthetic images and review exported files for unintended personal metadata. Make no claims about legal proof.

### 7. Return Run

**Who and evidence.** [Shoppers accumulating forgotten clothing returns](https://www.reddit.com/r/ADHD/comments/1g9yjb4/) rely on order emails, visible piles or reminders.

**Gap and demo.** Match user-entered deadlines to actual errands. Cancel Saturday’s outing and show which parcel now needs to leave today, even though its deadline is Sunday.

**Codex fit.** Build boundary cases around same-day cutoffs and test the explanation when no trip fits. Exclude retailer policy lookup.

### 8. Freezer Map

**Who and evidence.** [Bulk shoppers managing several drawers and freezers](https://www.reddit.com/r/CostcoCanada/comments/1y980f2/) sort by category or maintain inventories.

**Gap and demo.** Reduce the effort of locating duplicates. Tap “tomato sauce” on a shopping list, reveal three portions in the bottom drawer and remove one with a tap.

**Codex fit.** Test rapid taps, undo and persistence, then audit how many interactions a routine update takes.

### 9. Water Duty

**Who and evidence.** [Indian households describing morning vessel filling and tanker dependence](https://www.reddit.com/r/india/comments/167wx5q/) rely on routines and storage. The thread supports the chore. Missed handoffs need separate validation.

**Gap and demo.** Divide a short supply window among household members. Mark the usual person unavailable and produce a revised handoff showing which containers still need filling.

**Codex fit.** Generate partial-completion cases and verify a reassignment never counts a vessel twice. Exclude supply prediction.

### 10. Family Errand Rota

**Who and evidence.** [Siblings coordinating care for a parent](https://www.reddit.com/r/AgingParents/comments/z4zqjr/) discuss calls and schedules while one person can inherit most tasks.

**Gap and demo.** Count remote contributions and expose unclaimed chores. When a local helper cancels, split groceries into remote ordering and local collection, leaving collection visibly open.

**Codex fit.** Test cancellation and reassignment histories and review the printable handoff for private details. Limit scope to household errands.

## Comparative scoring

These are potential points assuming strong execution, not earned marks. L rewards meaningful evidence across eight stages. C rewards distinct useful Codex tasks. M rewards opportunities to justify and verify different reasoning choices. The same disciplined workflow is possible for every idea, so M stays constant. W estimates achievable polish and O weighs evidence and differentiation. F is a separate four-day estimate, with 10 meaning ample margin, 8 one material risk and 6 several dependencies. Rank by rubric total, breaking ties with F. Differences of a few points are judgment calls.

| Rank | Idea | L /30 | C /25 | M /20 | W /15 | O /10 | Total /100 | F /10 | Main delivery risk |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
|1|School Notice Changes|29|24|18|13|9|93|8|Ambiguous corrections|
|2|Shift Swap Check|28|24|18|14|6|90|8|Overnight boundaries|
|3|Knit Checkpoint|27|22|18|14|8|89|9|Access to knitters|
|4|One Oven, Late Start|27|23|18|13|6|87|7|Scheduling scope|
|5|Flatmate Basket|26|22|18|14|5|85|9|Tedious entry|
|6|Move-In Match|26|21|18|12|7|84|6|Mobile image handling|
|7|Return Run|25|20|18|14|6|83|9|Keeping trip data current|
|8|Freezer Map|24|19|18|14|6|81|9|Inventory drift|
|9|Water Duty|24|19|18|12|7|80|8|Unproven coordination need|
|10|Family Errand Rota|25|19|18|11|6|79|6|Shared state expectations|

## How the finalists lose

1. **School Notice Changes.** A polished calendar already handles rescheduling. If a parent has to retype every fact, rereading wins. Worse, applying a 4B correction to 4A could destroy trust. Give parents an unseen three-message thread and compare time and errors against their usual method. Reject the demo if any silent cross-class change occurs.
2. **Shift Swap Check.** A judge can point straight to HomeShift. A visually precise result also misleads if travel or handoff assumptions are invisible. Ask a shift worker to reconstruct a real swap and manually verify both plans. Drop it if the existing planner already answers the question as quickly.
3. **Knit Checkpoint.** A counter cannot infer how much fabric someone actually removed. Without a knitter demonstrating two simultaneous repeats, rollback looks like ordinary undo. Have one independently identify the next two actions after a rollback. A mismatch or reliance on our coaching undermines the pitch.

## Four days for the recommended idea

Keep the first version to one event, two classes and short pasted English notices. Parents select relevant lines and confirm class, date and required items. Show conflicting instructions side by side until resolved. Omission alone never deletes an item. Exclude inbox access, image reading, automatic translation and accounts. Use invented notices in all public materials and Codex sessions.

| Date | Stage | Evidence to save |
|---|---|---|
|28 Dec|Understand, Plan|Anonymized interview findings, baseline task time, one rejected feature and a parent-checked table of expected changes.|
|29 Dec|Build, Test|A working comparison from paste to checklist. Record a failing case before the fix for a duplicate, a scoped correction and an unresolved contradiction.|
|30 Dec|Review, Document|Ask Codex for a separate review of privacy, stale details and keyboard navigation. Verify each finding manually. Save the changes, limitations and a short judge walkthrough.|
|31 Dec|Ship, Automate|Publish the new repo and free demo, verify both signed out, rerun the sample on a phone and automate the regression cases on each change. Save a run link and submission receipt.|

For model discipline, record actual model and effort per task when visible. Use low effort for fixture formatting, medium for ordinary implementation and high for conflicting rules or an independent review when warranted. Log why any escalation helped, what was rejected and what check settled it. Never infer a setting from output quality.

## Five questions for parents today

Ask three parents separately. Let them paraphrase private messages. Avoid collecting names, screenshots or school identifiers.

1. Walk me through the last time a school message changed something you had already planned. What happened next?
2. How did you decide which details still applied and which children were affected?
3. What did you actually check before leaving home that morning, and how long did it take?
4. When did your current system last let you down, and what did that cost you in time, money or inconvenience?
5. Using this fictional thread, can you show me how you would work out what each child needs tomorrow and point to anything you are unsure about?

**Interview prop.** Today is Wednesday. First notice says both classes visit the museum Thursday and need lunch. Second says only 4B moves to Friday. Third says 4A must also bring a cap. Keep the answer hidden until the parent finishes. Thursday means lunch and cap for 4A, no museum trip for 4B. Friday means lunch for 4B.

**Decision rule proposed for today.** Proceed if at least two of three parents recall a recent correction that required rechecking or caused a mistake. Otherwise revisit the runner-up with shift workers. This tiny sample guides a build decision and cannot estimate market demand.
