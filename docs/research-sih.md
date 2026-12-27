# SIH 2026 shortlist for Build with Codex

27 December 2026 · One developer · Three build days · Free deployment

**Pick SIH26134, curriculum alignment. Build LabSwap.** Give a placement trainer a concrete answer to “We have two hours before placement week. Which lab should we replace, and what would we lose?” Every recommendation must point back to the supplied job descriptions and syllabus. The useful output is a revised teaching plan a colleague can review.

## Screen and source

I used the [requested repository](https://github.com/Rajkumar-Porandla/SIH-2026-Problem-Statements) and its [full JSON at revision fafe618](https://github.com/Rajkumar-Porandla/SIH-2026-Problem-Statements/blob/fafe618c5b46e2afc79173a9652774d9f128bed7/sih2026_problem_statements.json). The snapshot contains 231 records, 176 Software and 55 Hardware. The repository is a third-party collection. I did not verify it against an official SIH release. IDs below use the numeric repository field with the SIH prefix. Product names are proposed adaptations.

I screened the software titles and checked detailed descriptions for promising candidates. I favoured defined problems over open Student Innovation themes. Each finalist must run without special equipment, have obtainable or credible simulated inputs, have a direct route to actual users, and complete a useful workflow in three solo days. Reachability means a plausible recruiting channel, not a confirmed interview. Three days applies to the core workflow. None claims to implement every agency deliverable.

Examples of exclusions include 26229, which explicitly calls for field research with two working collectors and a recycler interface, and 26101, which depends on access to the target government training ecosystem. I would not substitute classmates for those users. The five below need no privileged system, paid API or model inference.

## Five that pass

| Rank and source ID | Software only | Data available for a test | Real users and route | Three-day core |
|---|---|---|---|---|
| 1 · 26134 | Browser text analysis | One course outline, five to ten pasted job ads, a small lab library | College placement trainers or coding-club workshop leads through department and alumni groups | Compare lab swaps under a fixed time budget, approve and export |
| 2 · 26076 | Mobile web page | Hourly forecast for a chosen city or a dated replay | Outdoor event organisers through college fest committees and running groups | Rank feasible windows, save a backup and recheck |
| 3 · 26156 | Local browser processing | Synthetic gateway events in two documented formats | Developers who maintain service logs through open-source or DevOps groups | Normalise, reconcile every input row, export and reuse a mapping |
| 4 · 26044 | Browser matching | Real internship descriptions and student-entered evidence | Final-year students through placement groups | Assess, match, complete a gap task and reassess |
| 5 · 26043 | Browser intake and handoff | Consented campus issues or simulated reports and mentor profiles | Campus residents, student project teams and alumni mentors through an NSS or engineering club | Consolidate reports, route a brief and return a proposal |

All five can use a static site with local history and downloadable files. Cross-person handoffs use an explicit share or file import. There is no implied multi-device sync. Search covered SIH IDs, public GitHub implementations and the product categories linked below. Competitor claims are based on public descriptions, without hands-on trials. Rankings are judgments, not verified demand or originality claims.

### 1 · SIH26134 · LabSwap

**Brief.** Maharashtra’s skill-development challenge asks how training programmes can respond to changing job requirements. Focus on one cohort and one role, initially entry-level web development.

**Build.** Paste the existing lab outline and a small batch of job descriptions. Identify skills using a visible alias list. Let the trainer confirm matches, distinguish required from preferred skills and remove duplicate ads. Compare replacing one unlocked lab with a same-length alternative from six prepared labs. Count each required skill once per posting. Show newly covered and lost requirements side by side, with source sentences. Protect prerequisites and locked labs. Save approved versions and export a teaching brief with an exercise and assessment checklist. Next batch, compare demand with the last run.

**Existing solutions.** [Lightcast Skillabi](https://lightcast.io/solutions/software/skillabi) already maps curricula to labour demand. [Curriculum Intelligence Engine](https://github.com/jainamsethia/Curriculum-Intelligence-Engine) analyses syllabi and overlap. The switch case is a small, inspectable timetable decision using the trainer’s own postings. A skills chart alone would be weak.

**Biggest risk.** A small sample can mislead, and a syllabus mention does not prove proficiency. Label results as coverage of this sample only. Require human confirmation of lab outcomes. If no feasible swap improves coverage, keep the plan and explain why. Cut scraping, district forecasts, placement predictions and full curriculum generation.

### 2 · SIH26076 · Rain Plan

**Brief.** IMD’s personalised Mausam homepage explicitly includes event planners. Choose that one audience.

**Build.** An organiser sets city, outdoor duration, allowed hours and rain or wind preferences. Rank continuous windows, save a primary and alternative, and generate a message for attendees. On return, compare the new forecast with the saved one and show what changed before the organiser decides to move the event. Label stale data and never present a replay as live.

**Existing solutions.** [GenWeather](https://genweather.com/outdoor-activity-planner/) ranks hours for activities. [An existing SIH26076 implementation](https://github.com/optimusprime123x/SIH2026-Mausam) targets the same brief. The reason to return is to review a prior commitment and prepare a revised group message. [Open-Meteo](https://open-meteo.com/en/terms) offers non-commercial access subject to terms. Use a labelled fixture if unavailable.

**Biggest risk.** A weather app may already be enough. Reject this if organisers never revisit a backup plan. Cut native Mausam integration, safety advisories, other personas and push notifications.

### 3 · SIH26156 · Log Receipt

**Brief.** NTRO requests a universal log pre-processing framework that retains raw events and links them to normalised output.

**Build.** Import two small gateway exports, one JSON Lines and one CSV. Map timestamps, source, action and severity to one schema. Select a normalised row to see the exact original. Quarantine malformed rows with reasons. Export the clean data, rejects and reconciliation report. Reopen a saved mapping against tomorrow’s file and flag changed headers.

**Existing solutions.** [Vector](https://vector.dev/guides/getting-started/transformation/) already transforms logs. [ULPF](https://github.com/YUVRAJ-SINGH-3178/ULPF) directly addresses this statement. The narrow value is a local, inspectable acceptance test for a new export before adopting a pipeline.

**Biggest risk.** Two formats are far from universal. Silent parsing errors would be worse than rejection. Require every input record to appear exactly once as accepted or rejected, preserve raw bytes separately and test replay. Cut live ingestion, enterprise scale and SIEM connectors. Use fictional data in the public demo.

### 4 · SIH26044 · Internship Evidence Pack

**Brief.** The academia–industry portal asks for skill assessment and matching to internships. Focus on the applicant’s side.

**Build.** A student selects three internships, completes a short skills assessment and associates project evidence with requirements. Separate self-ratings from demonstrated work. Suggest a small task for the most common missing requirement. Save the result, attach the completed task and export a role-specific evidence sheet. Flag unverified evidence and expired listings.

**Existing solutions.** [AICTE’s National Internship Portal](https://internship.aicte-india.org/about) covers discovery. [An SIH26044 project](https://github.com/ChandanKarlekarV/Portal-for-academic-industry) includes automated skill mapping. The reason to use another tool is to leave with a concrete work sample tied to several roles.

**Biggest risk.** Self-reported progress can look like a verified credential. Make evidence inspectable and avoid employability scores. Cut employer accounts, live listings, application submission and credential verification.

### 5 · SIH26043 · Campus Challenge Relay

**Brief.** Jharkhand’s statement connects citizen problems with university teams and industry partners.

**Build.** Pilot one campus. Residents submit location-tagged descriptions of issues such as inaccessible entrances. A coordinator reviews suggested duplicates, merges only confirmed matches, and routes a brief to a student team and alumni mentor by topic. The team returns a proposal file with a measurable acceptance criterion. Save the original reports and decision history so the reporter can accept or reopen the proposal.

**Existing solutions.** [Unnat Bharat Abhiyan](https://unnatbharatabhiyan.gov.in/introduction) connects institutions with community development. [SolveSetu](https://sih.thisisnavneet.in/) explicitly targets SIH26043. A small club could trial a complete handoff before seeking institutional adoption.

**Biggest risk.** A working intake form proves little without a team willing to act. Require a real handoff before presenting any impact. Preserve separate reports on uncertain matches. Cut public maps, state-wide administration, funding, real-time collaboration and government integrations.

## Why LabSwap gets the three days

Unlike the campus relay, one trainer can complete the loop. Unlike the internship tool, the proposed change can be checked directly against a fixed timetable and source text. Weather planning has stronger consumer substitutes. Log processing has a much larger gap between a working pilot and the original universal claim.

**One-minute demo.** Start with a full six-hour workshop and five fictional job ads. Four require automated testing. One requires CSS Grid. A two-hour Grid lab is the only coverage of that skill. Replace it with testing and show four requirements gained and one lost, with the original sentences. Lock Grid and rerun. If the other labs are protected, show no feasible swap. Unlock, approve, export and reload the saved plan. Never imply that four jobs became attainable.

**Validation before building.** Ask a placement trainer or student workshop lead for one past outline and five relevant openings. Have them choose a change independently. Show the supporting and displaced requirements. Stop if they cannot change the agenda, do not trust the confirmed matches or see no reason to reuse it for the next cohort. No interview has been conducted.

**Day 1** · Validate the input and workshop constraint. Build local import, correction and source references. **Day 2** · Compare swaps, lock prerequisites, save versions and export the revised plan. **Day 3** · Use Codex to generate adversarial examples for duplicated ads, negated skills, empty inputs, ties and impossible swaps. Independently check the results, test reload and export on a second device with a backup file, automate regressions and ship a free static demo with synthetic examples. Keep actual postings private.

The most credible judge objection is that this is keyword matching dressed up as curriculum advice. The answer has to be a trainer who changes or deliberately retains a real lesson after inspecting the trade-off. That remains unverified.
