# Final product decision · Make-Up Day

27 December 2026 | Solo | Three build days | Submit by 1 January 2027

**Build Make-Up Day for independent tutors who already promise replacement lessons.** A teacher offers a few openings in the family chats they already use. The app combines replies, fits as many students as possible, explains conflicts, produces individual offers and records which lessons actually happened. A cancellation reopens a slot without disturbing other promises. The next week starts with the students still owed a lesson.

The most important interaction is a refusal. When a parent says no, the teacher should be able to offer that time to the next eligible family in seconds, without checking the whole conversation again.

## How I screened the field

I read the model log and all three research rounds. I excluded the prior candidates and discarded pitches, including the earlier one-off checks. I searched Indian provider policies, user discussions, product sites, app stores and GitHub. Search terms and the closest alternatives are recorded below. Marketing pages establish advertised features. I did not test competitors. No claim of uniqueness, adoption, interview results or benchmark performance is implied. Demo inputs and timing are proposed. The deadline and rubric are supplied by the entrant.

All five designs use one operator, one device, local history, explicit export and recovery, and a free static site. [Cloudflare Pages documents free static asset requests](https://developers.cloudflare.com/pages/functions/pricing/) and publishes [plan limits](https://developers.cloudflare.com/pages/platform/limits/). Actual deployment is unverified. No paid APIs, messaging integration or hosted AI. These jobs depend on exact constraints and user confirmation. A model guessing a time, answer or meal change would add avoidable errors.

## 1. Make-Up Day · independent music and tuition teachers

**User and pain.** A teacher has five missed lessons and four free half-hours on Saturday. Giving openings to families in reply order can strand a student whose only opening went to someone flexible. [Music Central India](https://www.musiccentral.in/terms-and-conditions) describes limited teacher availability for rescheduling. [Shankar Mahadevan Academy](https://support.shankarmahadevanacademy.com/portal/en/kb/articles/what-happens-if-i-miss-a-class) gives students make-up entitlements. [A piano teacher describes the extra work when replacement lessons are missed again](https://www.reddit.com/r/pianoteachers/comments/1vfa88o). The frequency of simultaneous requests among independent Indian tutors still needs confirmation.

**Alternatives and switch case.** I searched for automatic lesson allocation, make-up credits, bulk availability matching, confirmed bookings and music studio waitlists. [YourFee](https://yourfee.in/solutions/music) advertises make-up tracking in India. [Appointy](https://www.appointy.com/online-tutoring-software-for-scheduling-tutoring-lessons/) and [mySymphony](https://mysymphony.net/smart-lesson-scheduling) offer self-service scheduling. [MuleScheduler](https://github.com/AgentQuantum/MuleScheduler) allocates student workers. [Maximum matching for appointments](https://www.baeldung.com/cs/appointment-scheduling-algorithm) is established. The reason to try this is a complete, occasional make-up round alongside an existing timetable, with no family accounts or migration. A teacher happy with self-booking has little reason to switch.

**Core flow.** Add nicknames for missed lessons or reopen outstanding ones. Set up to eight equal-length slots. Copy a dated, lettered poll for WhatsApp. Tap responses in a grid or paste simple lines such as “Ria A B”. Preview uncertain rows before applying. Find the largest feasible set of one-to-one assignments. Explain who had to move and who remains unmatched. Copy an individual offer, lock it when sent, record acceptance or decline, then mark attendance. Only attendance settles the missed lesson. Save original replies, offers, decisions and remaining credits for next time.

**60-second demo.** 0–12s · Show Saturday A, B and C. Ria can do A or B, Dev only A, Tara B or C, and Noor has yet to reply. A first-come allocation of Ria A and Tara B leaves Dev out. 12–25s · Move Ria to B and Tara to C so Dev gets A. 25–42s · Lock Dev and Ria, then have Tara decline C. Record Noor’s reply of C only and copy her replacement offer. 42–60s · Mark three attended, reload and open next week. Only Tara carries over. Show why she still has her credit.

**Failure handling and cuts.** Unknown nicknames, repeated names, outdated poll identifiers, overlapping slots and letters outside the poll require correction. No availability means no assignment. Never infer a reply or move an outstanding offer silently. One teacher, one week, one time zone, one lesson per person per round. Cut calendar sync, group classes, automated WhatsApp access, billing, variable durations and recurring timetable generation.

**Strict judge.** “You made a calendar with more typing.” That objection wins if most tutors get only one cancellation at a time, refuse make-ups, or receive long voice replies. The biggest risk is collecting usable availability. Test the poll before polishing the optimiser.

## 2. Lunch Revision · tiffin kitchens already packing orders

**User and pain.** A home kitchen has printed today’s lunch list. One order cancels and another is added. The box count stays at 24, but two delivery instructions are wrong. [An Indian tiffin implementation case study](https://www.triospheretech.com/casestudies/lichi-bringing-structure-to-home-style-tiffin-services) describes order confusion. [A discussion of late cancellations](https://www.reddit.com/r/Indian_Business/comments/1yu90mp/if_you_sell_food_on_whatsapp_what_do_you_do_when/) was started by a tool builder, so it is weak evidence of operator demand.

**Alternatives and switch case.** Searches covered tiffin packing changes, revised kitchen tickets and changes after printing. [TiffinManager](https://www.tiffinmanager.com/features) covers subscriptions and preparation. [PrepStation](https://app.prepstation.io/docs/production/production-day-and-kitchen-screen) explicitly handles edits after confirmation. The remaining switch case is a small kitchen that wants a paper correction slip without moving its customer records.

**Core flow.** Paste a recurring roster of short customer codes, meal variants and quantities. Freeze a packing sheet. Tap skips or extras, compare by customer and variant, and print only the corrections against that sheet. Mark each correction done. Save numbered sheets, acknowledgements and daily exceptions. Tomorrow inherits the standing roster, excluding one-day edits.

**60-second demo.** 0–15s · Print 24 lunches. 15–35s · Cancel one regular meal and add one extra large. The count stays 24 while the kitchen sees two named corrections. 35–50s · Mark one box already dispatched and route that change to manual follow-up. 50–60s · Reload the remaining work and open tomorrow’s restored roster.

**Failure handling and cuts.** Reject duplicate customer codes, negative amounts and edits against a superseded print version. Never rewrite dispatched work. Limit to one lunch service and two variants. Cut payments, routing, food substitutions, OCR and customer apps.

**Strict judge.** “PrepStation does most of this.” The operator must keep the app and physical sheet aligned while busy. Without evidence that a revision slip beats a pen, the product loses on both adoption and differentiation.

## 3. Second Attempt · Indian entrance-exam students using paper mocks

**User and pain.** A correct guess disappears from a wrong-answer list. [JEE students recommend retrying guessed answers](https://www.reddit.com/r/JEENEETards/comments/uss0r8) and [BITSAT candidates describe the same blind spot](https://www.reddit.com/r/BITSATPrep/comments/1ykmqti/heres_how_to_get_the_maximum_out_of_every_mock/).

**Alternatives and switch case.** I searched JEE confidence tagging, guessed-correct retests, paper OMR and mistake journals. [PadhoNa](https://www.padhona.com/features/mistakes-journal) offers a mistake journal and [JEEVisionary](https://jeevisionary.in/mock-notebook/) creates retests from missed questions. The target owns paper mocks from several sources and wants a blind retry across them without transcribing questions or switching coaching platforms.

**Core flow.** While solving, mark uncertain question numbers on a compact answer grid. Paste the answer key, then select only the pages or cropped images needed for retries. Mix lucky guesses with errors and hide the original outcome. Record the next answer and confidence before revealing the key. Export a printable retry set. Preserve attempts by paper and resurface an item until correctly solved with confidence on two separate days.

**60-second demo.** 0–15s · Grade a short paper with a perfect score and three guesses. 15–30s · Reopen the saved set on a simulated later date. 30–45s · Miss one previously correct question with the original answer concealed. 45–60s · Print tomorrow’s targeted practice and show why the item returned.

**Failure handling and cuts.** Stop on key-length mismatch or duplicate question IDs. Missing images retain source-page references. Editing a key invalidates affected results. Single-answer A–D only. Cut OCR, solutions, ranks, proprietary content libraries and cloud uploads.

**Strict judge.** “A mistake notebook with extra taps.” Logging and cropping can cost more than pencil marks. Remembering a letter can also fake mastery. Test one real mock before treating a growing history as evidence of learning.

## 4. Album Council · wedding photographers closing family selections

**User and pain.** A studio must turn competing shortlists into one approved album under a hard photo limit, repeatedly across clients. [One couple describes reducing 3,000 photos to roughly 250–300](https://www.reddit.com/r/DesiWeddings/comments/1lgjx3o). [An Indian wedding discussion](https://www.reddit.com/r/IndianWeddings/comments/1r8qxc4) describes dividing album space among family members.

**Alternatives and switch case.** Searches covered Indian wedding gallery voting, family quotas and merging multiple favourites lists. [Filmroll](https://www.filmroll.in/blog/family-photo-selection-without-duplicates) already merges family choices. [Vyavasth](https://vyavasth.in/blog/album-selection-software-for-photographers) supports album limits. The potential customer already has separate lists from other galleries and needs a negotiated allocation with explicit reasons for exclusions.

**Core flow.** Paste three lists of photo IDs, mark must-keeps and agree a cap. Deduplicate exact IDs, reserve locked picks, then alternate between families with the fewest represented selections. Count a shared image once toward the cap and toward each supporting group’s representation. Preview displaced choices before swaps. Save proposals, compare revisions and export the approved filename list and changes for the editor.

**60-second demo.** 0–15s · Import 18 votes for eight places. 15–30s · Show shared favourites freeing space. 30–45s · Lock a grandparent portrait and show which selection moves out. 45–60s · Undo, compare both proposals and export the agreed eight.

**Failure handling and cuts.** Stop when mandatory selections exceed capacity. Flag ambiguous filenames across folders. Never silently discard a locked photo. One operator and exact IDs only. Cut hosting originals, image similarity, invitations, face matching and album design.

**Strict judge.** “A spreadsheet cannot settle a family dispute, and neither can your algorithm.” The largest risk is that families reject the allocation rule. Repeat use belongs to the studio, which may already have a gallery contract.

## 5. Next Innings · volunteer cricket coaches running weekly nets

**User and pain.** A practice ends early. The same players who were last in line can miss out again next week. [Monash cricket club rules](https://clubsandvarsity.monash.edu/Clubs/Cricket-Club/Pages/493) explicitly address weekly batting opportunities. [Pavilion’s planning guide](https://pavilion-cricket.com/resources/cricket-net-session-planning) shows how player count affects batting time. Evidence here is international. Demand among Indian clubs remains unverified.

**Alternatives and switch case.** Searches covered cricket nets timers, late arrivals, automatic rotation and prior-session batting credit. [Cricket Training Timer](https://apps.apple.com/au/app/cricket-training-timer/id6821684872) already adjusts turns dynamically. [Cricket Copilot](https://cricketcopilot.com/help) manages training plans and rotations. The only credible opening is making last week’s lost opportunities change this week’s queue under an explicit club rule.

**Core flow.** Check in a saved squad, set a finish time and run one timed net. Record actual turns. On an early stop, compare actual minutes with an equal share of usable time while each player was present. Carry at most one turn of shortfall into next week’s ordering. Export the next batting order with explanations and retain editable session records.

**60-second demo.** 0–15s · Start a six-player session. 15–30s · Simulate rain after four turns. 30–45s · Close and reopen next week with a late joiner. 45–60s · Show the two missed players going first and explain why an absent player earned no priority.

**Failure handling and cuts.** Reconstruct elapsed time after reload from recorded timestamps. Require review after suspicious clock jumps. Prevent two simultaneous batters and allow correction of forgotten stops. Cut scoring, bowling, multi-net allocation, weather feeds and background alarms.

**Strict judge.** “This is a timer with a memory.” Unless coaches actually honour prior shortfalls, the existing timer wins. The most likely failure is a busy coach forgetting to record turns.

## Rubric decision

These are conditional estimates of what a strong three-day submission could demonstrate, with no points earned yet. Lifecycle rewards a complete loop and failure recovery. Codex fit rewards independently checkable tasks. Working result discounts setup friction and hardware dependencies. Originality discounts direct substitutes. Model discipline depends on the entrant, so its provisional score is identical across ideas.

| Product | Lifecycle /30 | Codex /25 | Model discipline /20 | Result /15 | Problem /10 | Total /100 |
|---|---:|---:|---:|---:|---:|---:|
| Make-Up Day | 28 | 23 | 17 | 13 | 7 | 88 |
| Lunch Revision | 27 | 21 | 17 | 12 | 5 | 82 |
| Second Attempt | 26 | 20 | 17 | 11 | 6 | 80 |
| Album Council | 25 | 20 | 17 | 11 | 6 | 79 |
| Next Innings | 24 | 19 | 17 | 11 | 5 | 76 |

**Why Make-Up Day wins.** A single teacher can finish the workflow without waiting for anyone to join the product. The outcome is measurable in lessons placed, promises kept and unpaid time spent coordinating. Saved history decides who still needs a slot. The hardest calculation is small enough to verify exhaustively. Lunch Revision has an equally visible demo but a much closer substitute and a harder physical handoff.

## The three-day contract

**Before building on day one.** Ask two tutors who offer make-ups to reconstruct their last round using aliases. Ask how many pupils competed for openings, what changed after a promise, and how they tracked lessons still owed. Hand them the lettered poll and time the reply entry. Proceed only if at least one has a real collision and can enter five replies in a minute without coaching. That is a proposed rejection test, not validation already obtained.

**Day 1 · Understand, plan, build.** Record the observed workflow and baseline. Write examples for conflicting availability, pending offers and attendance. Implement the smallest usable route from a saved credit through the poll to a copyable offer. Use one browser on one device. Cap a round at 12 students and eight non-overlapping slots. Among equally full schedules prefer older outstanding credits, then fewer changes to tentative assignments, then stable input order. Freeze sent offers before recomputing. Explain one displacement visually.

**Day 2 · Build, test, review.** Finish refusal, cancellation, no-show review, attendance and next-week carryover. Give each poll a dated ID. Handle unrecognised replies explicitly. Save after every decision. Verify no student or slot appears twice, sent offers stay fixed, attendance settles a credit exactly once and reloading preserves the plan. Ask Codex to create a separate exhaustive reference for small cases and compare the scheduler with it. Use browser checks for the live demo and have Codex review failures against the original acceptance examples.

**Day 3 · Document, automate, ship.** Test on a phone with a tutor using a fresh round. Record observed time, errors and one change made in response. Automate matching and state-transition checks on every change. Publish the new public repo and free site, smoke-test signed out, and record an uncut 60-second demo. Include supported inputs, sample data, failure recovery, evidence links and known limitations. Reserve 31 December for submission checks if starting 28 December. Confirm the official cutoff separately.

**Data and failure boundary.** Use aliases, no phone numbers and no pasted full chats. A family receives only its own offer. A copy action never means sent or accepted. Keep a visible unsaved warning on storage failure, export a backup, validate imports before replacing anything and allow clearing all data. Browser storage can be cleared and does not sync devices. Keep real student data out of public fixtures, screenshots and Codex prompts.

**Model discipline.** Record the actual selected model and effort before each task when visible. Use lower effort for copy and sample fixtures, medium for ordinary flows, and higher effort for assignment invariants or diagnosing a failed comparison when justified. Save outcomes, rejected suggestions and verification results. Do not claim a model switch or numeric benefit without evidence.
