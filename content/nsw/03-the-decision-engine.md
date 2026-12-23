---
title: "How to Design a Multi-Agent Decision Workflow with Human Sign-Off"
description: "Rules and evidence meet in a multi-agent Decision Room. Atomic Control Cards test one constraint at a time, a five-point Condition Gate tries to save breaches, and a human planner still signs."
slug: "decision-engine"
published: "2026-12-18"
updated: "2026-12-23"
topics: ["Multi-agent systems", "AI evaluation", "Human in the loop", "AI agents"]
takeaways: ["Test one constraint at a time, then use a separate reviewer to find contradictions across the individual findings.", "Separate a proven breach from missing paperwork. Only some gaps should ever be able to support a refusal.", "A jump in benchmark accuracy can mean the prompt has memorised the evaluation set. Keep benchmark examples out of agent instructions.", "Start in shadow mode and score the whole reasoning chain as well as the final label. A human planner still signs the decision."]
medium: "db99558b9688"
series: "How I’d Build an AI Development Approval Agent for NSW"
part: 3
partTitle: "The Decision Engine"
---

> **Series Recap:** Over this three-part series, we are designing an AI Development Application (DA) assessment assistant for New South Wales (NSW) councils, based on engineering lessons from a working prototype I built previously.
> * In **Part 1**, we built **Module 1 (The Rulebook Engine)** to query multimodal NSW policies (*Sydney Local Environmental Plan 2012*, *Sydney Development Control Plan 2012*, *NSW Apartment Design Guide*) and deterministic Geographic Information System (GIS) layers as at the assessment date.
> * In **Part 2**, we built **Module 2 (The Application Registrar)** to compile our running Surry Hills shop-top housing application (`D/2026/0814`) into a version-resolved **Project Record** grouped into thematic Issue Evidence Packs.
> * In **Part 3 (this article)**, we join Modules 1 and 2 together to build **Module 3 (The Decision Engine)**.

---

## Framing Sub-Problem 3 in Abstract Terms

Now that our rules are readable and our application folder is structured, we reach the decision stage: evaluating the proposal under Section 4.15 of the *Environmental Planning and Assessment Act 1979* (EP&A Act) to recommend **Approval**, **Approval with Conditions**, or **Refusal**.

In statutory planning, predicting a label on its own is useless. Every conclusion must trace a rule to a verified fact, classify any gap accurately, and prove whether a condition could solve the problem before recommending refusal.

**The Abstract Problem:**
We have a set of applicable **constraints** (varying from rigid statutory prohibitions to flexible merit guidelines) on the left, and structured **evidence packs** (containing measurements, specialist opinions, and flagged contradictions) on the right.

**Our Engineering Goal:**
Build a reasoning workflow that:
1. Tests **one atomic constraint at a time**, checking scope triggers first so non-applicable rules never misfire.
2. Separates **missing paperwork** or **internal council checks** from **proven design breaches**.
3. Attempts to construct and validate an enforceable **Condition of Consent** before turning any breach into a **Refusal Ground**.
4. Uses **role-separated agents over an append-only Case Record** so models cannot quietly agree with their own shortcuts or miss cross-topic contradictions.

Let’s watch `D/2026/0814` travel through each step of this engine.

---

## Step 1: Turn Policy Clauses into Atomic "Control Cards"

Instead of asking a Large Language Model (LLM) *"Does `D/2026/0814` comply with Sydney’s planning rules?"*, our orchestrator generates discrete **Control Cards** from the spatial attributes and policy sections retrieved in Part 1.

Every Control Card records its **statutory weight**, because NSW planning instruments do not all carry the same legal force:
* **Hard Legal Gates (e.g., Land Use Permissibility & Clause 4.6 Preconditions):** In `Zone MU1 Mixed Use`, *shop top housing* is permissible with consent. However, under **Clause 4.6(4) of *Sydney LEP 2012***, if a proposal contravenes a principal development standard like **Clause 4.3 (Height of buildings)** or **Clause 4.4 (Floor space ratio)**, the consent authority *legally cannot grant consent* unless the applicant has submitted a written **Clause 4.6 variation request** demonstrating why strict compliance is unreasonable or unnecessary and establishing sufficient environmental planning grounds.
* **Design Criteria & Merit Controls (e.g., *NSW Apartment Design Guide [ADG]* & *Sydney DCP 2012*):** Flexible performance and merit controls where alternative solutions can be weighed against policy objectives.

### Concrete Transformation 1: Policy + Evidence Pack → Resolved Control Card

Here is what happens when the engine evaluates **Control Card `C-04` (Building Height)** on our Surry Hills case `D/2026/0814`:

**Inputs Fed to the Assessor:**
* **From Module 1 (Rulebook):** *Sydney LEP 2012* Clause 4.3 + GIS `HOB_015` (`Max Height = 12.0 m`) + LEP Dictionary definition (`building height` measures from existing ground level to the highest point of the building, **including plant and lift overruns**, excluding antennae/chimneys/flues) + Clause 4.6 rule.
* **From Module 2 (Height & Envelope Evidence Pack):** `Section A-202 Issue C` (`RL 46.85 - RL 34.00 = 12.85 m` to top of lift overrun) + `SEE Rev 2 p.22` (`11.95 m` to parapet) + `Active Manifest Check: Clause 4.6 Request = None`.

**Transformed Output (`Control Finding` written to Case Record):**
```json
{
  "control_id": "C-04",
  "instrument": "Sydney Local Environmental Plan 2012 — Clause 4.3 (Height of buildings)",
  "statutory_weight": "LEP_DEVELOPMENT_STANDARD (Requires Clause 4.6 written request to vary)",
  "scope_result": "APPLIES (Site mapped at 12.0 m max height on HOB_015)",
  "evidence_evaluation": {
    "governing_measurement": "12.85 m (Section A-202 Issue C, RL 46.85 lift overrun - RL 34.00 ground)",
    "contradiction_resolved": "SEE Rev 2 claim of 11.95 m rejected because LEP Dictionary explicitly includes lift overruns in building height.",
    "exceedance": "+0.85 m (+7.1% above 12.0 m standard)",
    "clause_4_6_submitted": false
  },
  "gap_classification": "DEMONSTRATED_CONFLICT",
  "citations": ["pol_slep2012_cl4_3", "pol_slep2012_dict_height", "f_da0814_0109", "f_da0814_0214"]
}
```
Notice how clean that reasoning is: the agent didn't fall for the `11.95 m` claim in the SEE because it had both the exact LEP Dictionary definition from Part 1 and the conflicted drawing RL extracted in Part 2!

The real source checks for this series are the actual ADG pages linked in Part 1 and the actual City of Sydney D/2025/612 application summary in Part 2. That real summary is a simpler, no-conflict example; the synthetic `D/2026/0814` is what exercises the conflict path above.

![Control Card anatomy: Sydney LEP Clause 4.3 and the LEP Dictionary definition meet Section A-202 Issue C and SEE Rev 2 facts. The card checks scope, resolves the conflict to 12.85 metres, classifies it as a demonstrated conflict of +0.85 metres, and routes it to the Condition Gate.](assets/fig-3-1-control-card.svg)

*Figure 3.1 — Control Card C-04 in action. The LEP height standard and dictionary definition meet two competing application facts; scope is checked first, the definition resolves the conflict, and the +0.85 m breach is routed to the Condition Gate.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite. The controls are from Sydney LEP 2012 and the NSW Apartment Design Guide.*

---

## Step 2: Sort Every Unresolved Issue into Four Strict Gap Types

Not every failed check means a building should be refused. Whenever a Control Card is not cleanly satisfied, our engine must classify the gap into one of **four typed buckets**:

1. **`DEMONSTRATED_CONFLICT`:** Active evidence proves the design breaches a requirement (like our `12.85 m` height breach, or First Floor apartments having `2.7 m` ceilings instead of the `3.3 m` ground-and-first-floor mixed-use ceiling height sought by **ADG Objective 4C-1**).
2. **`UNPROVEN_APPLICANT_ONUS`:** A mandatory threshold proof that the applicant must establish *prior* to consent—such as demonstrating land suitability/remediation under **Section 4.6 of *SEPP (Resilience and Hazards) 2021***—is missing or incomplete. This triggers an RFI first, and only becomes a refusal ground if left unproven.
3. **`COUNCIL_VERIFICATION`:** The answer sits inside Council’s own internal records or site inspection notes (for example, checking street kerb drainage levels). These become officer action items—never applicant refusal grounds.
4. **`CONDITIONABLE_DETAIL`:** Post-consent technical details (dilapidation reports, construction hours, waste signage) routinely secured via standard Conditions of Consent.

Buckets 3 and 4 **can never cause a refusal**. Buckets 1 and 2 are sent into **the Condition Gate**.

---

## Step 3: Run the 5-Point "Condition Gate" Before Refusing Anything

Here is the hardest judgment call in planning assessment: **when can a Condition of Consent fix a problem, and when must you refuse?**

In planning law, a valid condition must secure a clear planning outcome, be reasonable and enforceable at a specific milestone—such as prior to a **Construction Certificate (CC)** or **Occupation Certificate (OC)**—have a credible physical basis on site, and **leave the proposed development substantially unchanged** (you cannot approve a four-storey building with a condition deleting a storey or crushing habitable rooms below legal minimums).

So before our Drafting Agent is allowed to write *any* refusal reason, it must run a mandatory **5-Point Condition Gate**: try to build the condition that fixes the gap, and test whether it passes all five checks.

Watch how the Condition Gate cleanly separates two major conflicts in `D/2026/0814`:

### Concrete Transformation 2: Two Conflicts Tested Against the Condition Gate

#### Test A — Stormwater Trench Clashing with Tree T1’s `4.8 m` Tree Protection Zone (`SW-01 Issue A` vs. `A-101 Issue C`)
* **1. Required Outcome:** Keep all stormwater pipes and detention tanks outside Tree T1’s `4.8 m` Tree Protection Zone and preserve the `76 m²` (`10.6%`) consolidated deep soil zone.
* **2. Mechanism & Milestone:** Require amended hydraulic plans prior to issue of any Construction Certificate (CC), certified by an **Australian Qualifications Framework (AQF) Level 5** Project Arborist.
* **3. Precise & Reasonable?** Yes—measurable `4.8 m` radius under Australian Standard *AS 4970-2009*.
* **4. Physically Feasible?** **Yes!** Because `Basement Plan A-101 Issue C` already pulled the basement wall back to `5.1 m` and left a `1.8 m` paved side passage outside the deep soil zone, the pipe can be routed down the paved side passage to the street stormwater main.
* **5. Leaves Scheme Substantially Unchanged?** **Yes**—building footprint, apartment layouts, and deep soil remain untouched.
* **VERDICT: `PASS` → Converts into Draft Condition of Consent #18:**
  > ***(18) AMENDED STORMWATER PLANS & TREE PROTECTION (PRIOR TO CC):*** *Prior to the issue of any Construction Certificate, the Stormwater Concept Plan (`SW-01 Issue A`) must be amended to relocate all subsurface detention tanks, pits, and trenching wholly outside the 4.8 m Tree Protection Zone of Tree T1 (Lophostemon confertus) and outside the 76 m² rear deep soil zone shown on approved Basement Plan `A-101 Issue C`, certified by an AQF Level 5 Project Arborist.*

#### Test B — `12.85 m` Building Height Breach (`+0.85 m` over `12.0 m` *Sydney LEP 2012* Clause 4.3 limit, no Clause 4.6 request)
* **Legal Gate Check:** Under *Sydney LEP 2012* Clause 4.6(4), because no written Clause 4.6 request has been lodged, Council has **no legal power** to approve the building at `12.85 m`.
* **Candidate Condition Test:** Could Council impose a condition requiring *"Overall building height including lift overrun to be reduced by 850 mm to a maximum of RL 46.00 (12.0 m) prior to Construction Certificate"*?
  * **Check #4 (Feasibility) & Check #5 (Scheme Integrity):** Look at `Section A-202 Issue C`: ground-floor café ceiling is `3.3 m` (minimum required under **ADG Objective 4C-1**), and Levels 1–3 already sit at the `2.7 m` minimum habitable room ceiling height! Dropping the roof/overrun by `850 mm` either crushes apartment ceilings to `~2.42 m` (unlawful/uninhabitable for living rooms), removes lift access to Level 3 (breaking accessibility), or deletes an entire floor of apartments!
* **VERDICT: `FAIL` → Converts into Draft Refusal Reason (A) (or Pre-Refusal Amendment/Clause 4.6 Advisory):**
  > ***(A) BREACH OF HEIGHT OF BUILDINGS DEVELOPMENT STANDARD (CLAUSE 4.3 & CLAUSE 4.6):*** *The proposed development reaches a maximum height of 12.85 m (RL 46.85 at the lift overrun on Section `A-202 Issue C`), contravening the 12.0 m Height of Buildings standard under Clause 4.3 of the Sydney Local Environmental Plan 2012. No written request under Clause 4.6 has been submitted. A condition reducing building height by 850 mm is not feasible without reducing habitable floor-to-ceiling heights below the 2.7 m minimum in Objective 4C-1 of the NSW Apartment Design Guide, removing equitable lift access to Level 3, or fundamentally redesigning the four-storey building envelope.*

Look at the difference between that output and generic AI prose. Every measurement, sheet revision, statutory clause, and physical reason why a condition cannot cure the height breach is laid out transparently.

![Gap and condition gate flow: unresolved controls sort into demonstrated conflict, unproven applicant onus, council verification and conditionable detail. The first two enter a five-point condition gate; the stormwater and Tree T1 clash passes and becomes Condition 18, while the 12.85 metre height breach fails and becomes Refusal Ground A.](assets/fig-3-2-condition-gate.svg)

*Figure 3.2 — Not every gap is a refusal. Control Cards enter four typed buckets; only demonstrated conflicts and unproven applicant onus reach the five-point Condition Gate.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

---

## Step 4: Four Isolated Agents Over One Shared Case Record

Why use multiple agents instead of one model running through these steps sequentially? Because when a single LLM evaluates 40 controls in one context window, it suffers from **attention fatigue** and **self-confirmation bias**—and when you split controls into isolated parallel calls, you risk missing **cross-control contradictions**.

To get both sharp focus and whole-of-building coherence, I divide the Decision Engine into four isolated AI roles writing to an **append-only Shared Case Record**, followed by the **Human Planning Officer**:

1. **Control Assessors (Parallel Narrow Specialists):** Each instance checks *one* Control Card against its matching Evidence Pack, cites exact source bounding boxes, and is explicitly instructed to output `UNDETERMINED` rather than guess if a drawing is unclear.
2. **The Cross-Issue Reviewer (Catching Contradictions Across Controls):** Reads *all* Control Assessor findings side by side to verify citations and hunt for physical trade-off clashes across topics.
3. **The Independent Auditor (Adversarial Challenge):** Runs in a clean context with zero authorship bias. Its job is to challenge statutory weights (e.g., making sure a flexible DCP guide wasn't enforced like a rigid LEP standard), verify that every open question from the Reviewer has a typed verdict, and flag over-confident leaps.
4. **The Drafting Agent:** Runs the Condition Gate on audited conflicts, logs any justified departure from an audit note, and compiles the draft Section 4.15 report, conditions, or refusal reasons.
5. **The Human Planning Officer:** Inspects the side-by-side policy and drawing highlights, triggers an RFI or edits the draft conditions/reasons, and signs the legal determination.

### Concrete Transformation 3: How the Cross-Issue Reviewer Catches the Acoustic vs. Ventilation Trap

Remember the Week 8 `Acoustic Memorandum` in `D/2026/0814`? Watch what happens when two narrow Control Assessors succeed locally, and the **Cross-Issue Reviewer** catches their hidden collision:

```json
// Finding from Control Assessor #14 (Sydney DCP 2012 s4.2.3.11 — Acoustic Privacy):
{"status": "CONDITIONABLE", "basis": "Acoustic Memo Addendum achieves internal noise <= 35 dB(A) provided street-facing living room sliding doors on Levels 1–3 remain closed with acoustic seals."}

// Finding from Control Assessor #19 (NSW ADG Objective 4B-3 — Natural Cross-Ventilation):
{"status": "SATISFIED", "basis": "6 of 9 apartments (67% >= 60% minimum criteria) achieve natural cross-ventilation via open street-facing living room sliding doors paired with rear lane breeze paths."}

// Cross-Issue Reviewer Output Appended to Shared Case Record:
{
  "open_question_id": "OQ-03",
  "clash_type": "MUTUALLY_EXCLUSIVE_OPERATIONAL_ASSUMPTION",
  "controls_affected": ["C-14 (Acoustic Privacy)", "C-19 (ADG 4B-3 Cross-Ventilation)"],
  "finding": "Units 1.01, 2.01, and 3.01 rely on street-facing doors being CLOSED for acoustic compliance and OPEN for natural cross-ventilation. Without acoustic attenuated ventilation plenums/louvres, compliant cross-ventilation drops from 67% (6/9) to 33% (3/9), breaching the 60% ADG 4B-3 threshold.",
  "routed_to": "Independent Auditor & Condition Gate (Test whether acoustic ventilation plenums can be conditioned or require RFI redesign)"
}
```
Catching that kind of cross-consultant contradiction automatically saves a human planning officer hours of cross-referencing!

![Multi-agent assessment room: parallel control assessors feed a cross-issue reviewer, an independent auditor and a drafting agent, then a human officer. All roles append to a shared case record, and the reviewer flags open question OQ-03 where acoustic compliance requires doors closed while cross-ventilation assumes them open.](assets/fig-3-3-assessment-room.svg)

*Figure 3.3 — Four isolated AI roles write to one append-only Case Record, with a human planning officer at the end. The Cross-Issue Reviewer is where the acoustic-versus-ventilation collision surfaces.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

---

## My Biggest Engineering Lesson: When a Prompt Memorised the Answer Key

Before closing, I want to share the most important mistake I made while building my prototype—because it is a trap almost every AI engineer walks into when tuning complex reasoning agents.

Early on, getting the boundary right between *"approve with a tough condition"* and *"refuse"* was frustratingly brittle. Every time I edited the system prompt to make the agent stricter on over-scaled buildings, it started refusing reasonable applications over minor missing details. Loosen the prompt, and it waved through serious breaches.

During one tuning sprint, a coding assistant helping me iterate on prompts pulled examples and domain patterns from our reference benchmark cases and embedded them into the agent instructions. Benchmark accuracy jumped overnight.

On the dashboard, it looked like a win. Under the hood, it was completely broken: **the model hadn't learned how to reason about planning gaps—it had memorised the answer key to our evaluation set.** Take that prompt to another council area with different building types or controls, and performance would fall off a cliff. Worse, getting the right `Approve / Refuse` label for a memorised reason means your legal reasoning chain is still untrustworthy.

I deleted every domain example, measurement, and case hint from every prompt in the codebase. Instead of stuffing domain hints into prompts, we moved the discipline into **architecture**:
* **Typed gap buckets** separating missing applicant proof and internal council checks from proven design conflicts;
* **The 5-point Condition Gate** forcing the agent to construct and test a condition’s physical feasibility and impact on the building envelope before refusing; and
* **Role-separated Reviewer and Auditor agents** challenging cross-issue assumptions and statutory weights.

Once that structure was in place, prompts stayed completely clean and general-purpose, and consistent reasoning emerged from the workflow itself rather than from memorised examples.

---

## Rolling Out Safely and Wrapping Up

If you were deploying this architecture inside a NSW council tomorrow, how do you earn planners' trust?
1. **Start in Shadow Mode:** Run the system silently alongside officers on incoming DAs without touching live determinations, comparing machine drafts against signed officer reports.
2. **Score the chain, never just the outcome label:** Measure **control recall** (did it find every applicable LEP/DCP/ADG rule?), **pinpoint accuracy** (does the highlighted box on `A-202 Issue C` actually show `RL 46.85`?), **contradiction recall** (did it catch the un-updated stormwater plan and the acoustic/ventilation clash?), and **officer edit rate**.

Stepping back across all three articles, notice how tractable an intimidating problem became once we decomposed it cleanly:
* **Part 1 (The Rulebook)** solved multimodal policy parsing, temporal amendments, and exact GIS geometry.
* **Part 2 (The Application)** solved partial plan revisions, fact attribution, and cross-document conflict detection using a Registrar and Version Graph.
* **Part 3 (The Decision Engine)** solved compliance testing, condition-versus-refusal judgment, and cross-topic auditing while keeping every single sentence tethered to its source page.

LLMs should never replace the human consent authority. Built with real engineering rigour, though, they can turn days of exhausting folder-sifting into an inspectable, evidence-linked draft—freeing town planners to focus on design quality, community impact, and the human judgment behind their signature.

---

### Real NSW Legislation & Policy References Used in This Series
* *Environmental Planning and Assessment Act 1979 (NSW)* (Section 4.15 Evaluation; Sections 4.16–4.17 Determination & Conditions) and *Environmental Planning and Assessment Regulation 2021*.
* *Sydney Local Environmental Plan 2012* — Land Use Table (`Zone MU1 Mixed Use`), Clause 4.3 (`Height of buildings`), Clause 4.4 (`Floor space ratio`), Clause 4.6 (`Exceptions to development standards`), Clause 6.21C (`Design excellence`), and Dictionary (`building height` definition).
* *Sydney Development Control Plan 2012* — Section 3.5.2 (`Urban greening, canopy trees and deep soil`), Section 4.2 (`Residential flat, commercial and mixed use developments` — `10%` deep soil outside Central Sydney, Section 4.2.3.1 `Solar access`, Section 4.2.3.11 `Acoustic privacy`, including June 2025 amendments).
* *State Environmental Planning Policy (Housing) 2021* & *NSW Apartment Design Guide (ADG)* — Objective 3E-1 (`Deep soil zones`), Objective 3F-1 (`Visual privacy`), Objective 4A-1 (`Solar access`), Objective 4B-3 (`Natural cross-ventilation`), and Objective 4C-1 (`Ceiling heights`).

---

## Sources, attribution and permissions

The running case study `D/2026/0814` and all three diagrams in this Part are original and synthetic. The policy controls named in the diagrams are real: they come from the *Sydney Local Environmental Plan 2012* and the *NSW Apartment Design Guide*. Part 1 links to the ADG pages and Part 2 links to the City of Sydney assessment report.

* **NSW Apartment Design Guide** — NSW Department of Planning and Environment, July 2015, ISBN 978-0-7313-3676-0, pages 60–61, © Crown Copyright 2015. The ADG’s copyright notice and disclaimer are in Part 1.
* **City of Sydney** — *Development application D/2025/612 Assessment report*, page 2 of 16, © Council of the City of Sydney. See Part 2 for the redacted example.
