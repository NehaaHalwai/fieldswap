# Round 2 · Would I use it before the demo ends?

27 December 2026 · Decision for a solo four-day build in India

**Build Which Night?** Open a train ticket. See the evening you need to get ready, even when the departure falls just after midnight. Tap once to prepare a pickup message for family without forwarding the whole ticket.

The most persuasive evidence is a [traveller who read 00:40 on 11 December as the following night](https://www.reddit.com/r/indianrailways/comments/1yg5s7g/). They caught it before missing the train. That is the precise mistake the demo should prevent. The bet is that people who book for relatives will use it on ordinary journeys too. That second claim needs testing.

## What got cut

| Discarded pitch | Why I would give it no originality credit |
|---|---|
| Summarise school WhatsApp messages | [SuperMae](https://www.supermae.ai/en) accepts forwards and handles several children. [Calendar Go](https://app.calendargo.ai/school-calendar-app/) advertises event changes. |
| Reassemble shuffled scans | [ShamsPDF](https://shamspdf.com/combine-scanned-pages-in-order) already advertises page-number ordering, rotation and duplicate handling. |
| Spot reused UPI screenshots | [OrderMatrix](https://www.ordermatrix.in/en/utr-duplicate-check) checks repeated references. |
| Find train berths together | [EzySeat](https://ezyseats.com/) markets group reunion and berth swaps. |
| Find my locality in a power-cut notice | [Current Hogide](https://currenthogide.in/alerts/) already offers area alerts in Bengaluru. |
| Remove animation duplicates from lecture PDFs | [Orbit PDF](https://orbit.nexonauts.com/tools/strip-pdf) targets this exact print problem. |

These are public product claims reviewed via web search, without hands-on testing. A credible direct substitute was enough to cut a pitch. No search proves novelty. Discussion posts illustrate incidents, not demand. All timings, product gaps, deployment feasibility and user access below are unverified. No interviews or prototype benchmarks have been run.

## Five finalists, ranked

Start the clock at a cold page open on the tester’s phone, with ordinary source files already on the phone or messages visible in chat. Count file hunting, copying, loading and corrections. Stop only when the tester can act correctly. A sample button alone cannot pass. Every proposal targets a free static site with on-device processing, no account, no backend and no paid API. No hosted AI tier is needed. Avoid sending tickets, chats or home photos to a model. Test with fictional or consented inputs.

### 1 · Which Night? — family travel

**First value, target 12 seconds.** Pick one supported text-based railway ticket PDF. A two-day strip shows Thursday 31 Dec 2026 leading into Friday 1 Jan 2027. “Get ready Thursday evening. Scheduled departure Friday, 12:40 am IST.” Tap to see the original boarding line. Zero typing.

**60-second demo.** First ask the judge which night they would leave for a 00:40 departure. Drop in the fictional ticket and watch the timeline cross New Year. Switch to pickup view. The recipient sees only the train number, destination station and scheduled arrival with full date. Open the outgoing text beside the original to show everything left out. Finish with a ticket missing an arrival date. The app withholds the pickup message.

**Competition.** [IRCTC already shares tickets](https://contents.irctc.co.in/en/UserGuideIRCTC.pdf#page=29) and [TrainMate](https://trainmate.in/) offers live journey features. [Travellers question PNR exposure](https://www.reddit.com/r/indianrailways/comments/13686wo). The opening is a plain-language night check and a newly composed, recipient-specific message. A prettier ticket loses.

**Test today.** Give someone in India who books for family a fictional ticket and ask them to tell a relative when to get ready and what to send the person meeting them. Compare with a hand-drawn strip on a second equivalent trip. Swap order for the next person.

**Four-day boundary.** One verified layout, explicit boarding and arrival timestamps, IST and English. No tracking, ticket validation or departure-from-home estimate. Use the boarding point even when it differs from the origin. If fields conflict, show the source and block affected output. Keep the original on device, omit analytics and construct new text from allowed fields only. Even that text reveals travel plans. Preview before sharing. It is neither a ticket nor a live update.

### 2 · Exam Change Check — find the one paper that moved

**First value, target 20 seconds.** Open one published university amendment already bundled in the demo. Tap semester and subject. Show the original and revised slot beside the highlighted source row. No roll number or typing.

**60-second demo.** Two similar papers appear. One changed dates, the other only changed its code. Toggle between them and show why only one calendar event should move. Export the selected revised slot after confirmation.

**Competition and evidence.** A [real MDU amendment](https://dpgitm.ac.in/wp-content/uploads/2026/12/MDU-Notification-ENN-3-2026-UG-Date-Sheet-Modification-12-Dec-2026.pdf) contains both kinds of edits. [IGNOU date-sheet tools](https://play.google.com/store/apps/details?id=com.aistudio.ignoudatesheet.kxmpzq) compete on finding exams. The bet is distinguishing administrative edits from actual time changes with visible evidence.

**Test today.** Give an Indian college student a paper code and the public notice. Time their answer with the PDF and a paper mock-up. Ask them to point to the supporting row.

**Four-day boundary.** One university format, a few verified notices and a repeatable import check. Show publication date and original link. Flag unmatched rows for review. Never imply the archive is current. Kill if each new notice needs hand transcription or the only users available attend unrelated institutions.

### 3 · Same Flat? — compare two brokers’ photo sets

**First value, target 25 seconds.** Select two small batches of downloaded room photos. See the strongest cross-batch matches aligned side by side. No addresses or typing.

**60-second demo.** Two listings start with different bedrooms. Slide between a mirrored, watermarked kitchen and the original. Reveal a second matched balcony. Show a similar-looking but unrelated kitchen that the tool refuses to pair.

**Competition and evidence.** [A renter reports different rents for the same flat](https://www.reddit.com/r/UnfilteredonNoBroker/comments/1yn1xhc/). [iXam](https://www.ixam.net/en/tools/duplicate-photo-finder/) already finds similar photos. [UpHomes](https://uphomes.in/blogs/verify-no-broker-rental-listing-before-deposit-india) recommends cross-checking listings. Only the two-listing comparison and visible alignment justify this build. A match indicates reused imagery. It cannot identify a property or prove misconduct.

**Test today.** Ask a recent flat hunter to compare two sets made from your own room photos with permission. Include a similar room as a decoy. Would they skip a duplicate call, or simply use their gallery?

**Four-day boundary.** Six photos per set, reduced resolution, mirrored copies and modest crops only. No scraping or address search. Keep images local. Show no confident match when alignment fails. Kill if selecting both sets consumes the time budget or a generic finder gives the same answer just as fast.

### 4 · School Notice Changes, revised — what changed for 4B?

**First value, target 18 seconds.** Select two or three related WhatsApp text messages together, copy once, paste once and tap a detected class. No tagging lines, dates or items. Show the changed instruction and the earlier one that still applies, each linked to the exact sentence.

**60-second demo.** An earlier notice says both classes need lunch on Thursday. A correction moves only 4B to Friday. A final note adds a cap for 4A. Tap 4B to reveal “Friday · bring lunch”, then 4A to reveal “Thursday · lunch and cap”. Add “Trip postponed” without a class and watch the app ask for clarification instead of silently moving both.

**Competition and evidence.** [Kolkata reporting on parent WhatsApp groups](https://www.telegraphindia.com/my-kolkata/news/impact-of-whatsapp-groups-on-kids-parents/cid/2009360) establishes the channel. [A parent describes crucial follow-ups](https://www.reddit.com/r/UKParenting/comments/1ym5gbt/). SuperMae and Calendar Go above kill the general assistant. The remaining question is whether parents value seeing exactly which earlier instructions survived.

**Test today.** Ask an Indian parent to select the fictional messages in their usual chat app without coaching. Compare their packing decision against direct reading. Count every selection. Kill if they need to curate the thread, or most notices are images or voice notes.

**Four-day boundary.** One event, chronological English text, explicit class labels, dates and a small vocabulary of changes. Local rules only. Unrecognized wording stays visible for review. Never mark the result complete if scope is unclear. Private chat content may remain on the system clipboard. The narrow language coverage is a serious weakness in India.

### 5 · Wrong Pack? — show the delivery mismatch

**First value, target 25 seconds.** Select an order-line screenshot and snap the printed net quantity. Highlight both quantities in their original images. No typing. If multiple weights appear, tap the relevant pair.

**60-second demo.** Show an order for 500 g next to a 250 g pack. Generate a side-by-side image for support with unrelated details cropped out. Now show “2 × 250 g” on the order and two packs. The app asks for count confirmation before claiming a mismatch.

**Competition and evidence.** [An Indian shopper describes checking delivery weights](https://www.reddit.com/r/india/comments/1j76265/). [Blinkit offers issue resolution](https://blinkit.com/terms) and [Shrinkflated](https://play.google.com/store/apps/details?hl=en_IN&id=com.shrinkflated.app) tracks product size history. The proposed gap is preparing evidence for one delivery. Demand for that extra step is unverified.

**Test today.** Give a grocery buyer a mock order and two pantry packets. Compare the time to create usable evidence with ordinary camera and crop tools. Ask whether their usual support channel accepts an existing image.

**Four-day boundary.** One printed product, grams and kilograms only. Local optical character recognition may load slowly or misread glare. Fall back to two user-selected crops without a verdict. Preview for exposed addresses. Do not claim to weigh contents or guarantee a refund. Kill if support requires its own live camera or the label is already obvious.

## Final decision against idea 1

| Judge’s question | Which Night? | Revised School Notice Changes |
|---|---|---|
| How much work before the payoff? | Pick one PDF | Locate related messages, select, copy, paste, choose class |
| Can I verify the result myself? | Compare two timestamps and inspect outgoing text | Reconstruct which sentences override others |
| What survives beyond the demo? | A ready-to-send pickup message | A packing decision, potentially useful every week |
| What breaks first? | Different ticket layout or already clear departure | Mixed languages, images, implied scope and omitted details |
| Where can Codex add depth? | Generate synthetic boundary tickets, test date rollover, review exported fields | Generate conflicting updates, test class isolation, review ambiguity handling |

**Pick Which Night?** School wins on frequency. Travel wins on input friction, an objectively checkable outcome and a smaller failure surface. The original school idea required manual extraction. Even the improved version still asks a busy parent to find the right messages.

**The harshest objection** is that a relative can type the arrival in ten seconds and midnight trips are occasional. Today, recruit three people who have booked train travel for someone else. Use two matched fictional tickets per person, one ordinary journey and one just after midnight. Ask “Which evening would you prepare, and what would you send the person collecting you?” Record time, date errors, extra details shared and whether they actually use PDFs. Do not ask whether they like the idea.

**Proposed stop rule.** Require at least two of three to prefer the proposed workflow for a concrete reason and already have easy access to a PDF. Require correct dates from all three with the mock-up. Then repeat on the working build with a 30-second cap on each task. A paper test cannot establish load time or extraction accuracy. If it fails, test Exam Change Check before building further. No public repo should contain real tickets.

## Four days of evidence for the judges

- **28 Dec · Understand and plan.** Save anonymised results, discarded alternatives, a verified layout description and expected outputs. Decide whether to proceed before building.
- **29 Dec · Build and test.** Deliver file to timeline to share preview. Have Codex generate fictional cases for 00:00, 00:40, noon, month and year boundaries, changed boarding point and missing arrival. Check expected dates independently.
- **30 Dec · Review and document.** Ask Codex to find ways private fields could reach exports. Inspect actual outgoing text and network activity. Test on a phone with unfamiliar examples. Document unsupported files and one bug caught by review.
- **31 Dec · Ship and automate.** Publish the free demo and new public repo, verify signed out, automate date and privacy regression tests, and record an uncut minute including a refusal to guess. Log actual model, effort, reason and outcome for each stage.

No stack selected. Free deployment is a design target pending a real deployment. No runtime AI quotas or provider outages apply to this plan.
