---
title: "How to Resolve Conflicting Document Versions for AI Agents with a Version Graph"
description: "A DA folder is a moving target. Here is how a Registrar and a per-sheet Version Graph turn 38 contradictory files into a resolved, attributed Project Record before any rule is tested."
slug: "application-registrar"
published: "2026-12-18"
updated: "2026-12-23"
topics: ["Document versioning", "Information extraction", "AI agents", "Data modelling"]
takeaways: ["Work out which documents are current before any agent tests a rule. Doing both at once mixes superseded facts with live ones.", "Track drawings per sheet, because a partial amendment can leave Issue A current for one sheet and Issue C current for another.", "Record who stated each fact, whether it is existing or proposed, when it arrived and where it sits on the page.", "Surface contradictions between active documents as data. Don’t let the model quietly choose which one is right."]
medium: "91b1b5771812"
series: "How I’d Build an AI Development Approval Agent for NSW"
part: 2
partTitle: "The Application Registrar"
---

> **Series Recap:** We are designing an AI assessment assistant for New South Wales (NSW) council town planners, drawing on lessons from a working multi-agent prototype I built previously.
> * In **Part 1**, we broke the problem into three isolated modules and built **Module 1 (The Rulebook Engine)**: turning NSW planning policies, tables, diagrams, and Geographic Information System (GIS) maps into a versioned, source-linked rule service.
> * In **Part 2 (this article)**, we build **Module 2 (The Application Registrar)**: taking our running Surry Hills Development Application (`D/2026/0814`) and transforming a messy, mutating folder of PDFs into a clean, conflict-aware **Project Record**.

---

## Why a Real DA Folder Is a Moving Target

In Part 1, we met `D/2026/0814`: a proposal for a four-storey shop-top housing building (ground-floor café + nine apartments over a basement) on a `720 m²` lot in Surry Hills (`Zone MU1 Mixed Use`, `12.0 m` mapped height limit, `2.0:1` mapped Floor Space Ratio [FSR]).

If an application arrived on Day 1 as a perfectly consistent, frozen bundle of files, our job would be easy. In real life, a DA folder mutates across its assessment lifecycle. Watch what lands in council’s portal for `D/2026/0814` over eight weeks:

* **Week 1 (Lodgement):** The applicant uploads 26 files, including Architectural Plans `A-101` to `A-205` (all `Issue A`), a Statement of Environmental Effects (`SEE Rev 1`), a Registered Survey Plan, an Arboricultural Impact Assessment (`Arborist Report`) prepared under Australian Standard *AS 4970-2009*, an `Acoustic Report`, and a `Stormwater Concept Plan (SW-01 Issue A)`.
  * *What is inside Issue A:* In the rear courtyard sits **Tree T1**, a mature Brush Box (*Lophostemon confertus*) with a calculated **4.8 m Tree Protection Zone (TPZ)**. On `Basement Plan A-101 Issue A`, excavation cuts within `2.9 m` of Tree T1's trunk, and total deep soil is only `48 m²` (`6.7%` of the `720 m²` site).
* **Week 3 (Exhibition & Internal Referrals):** Four neighbours lodge objections raising overlooking from Level 2 rear balconies and late-night café exhaust noise. Internally, Council’s Urban Forest Officer uploads a referral memo objecting to the `2.9 m` basement encroachment into Tree T1’s `4.8 m` Tree Protection Zone and the shortfall against *Sydney Development Control Plan 2012 (Sydney DCP 2012)*'s `10%` (`72 m²`) deep soil target.
* **Week 5 (Request for Information — RFI):** The council planner pauses the clock and asks the applicant to pull the basement back out of Tree T1's root zone, meet the `10%` deep soil control, and resolve café mechanical noise.
* **Week 8 (The Messy Partial Amendment):** The applicant uploads an RFI response bundle containing four items—and inadvertently plants **three classic landmines** that break naive AI systems:
  1. **Partial sheet revisions:** The architect uploads `Basement Plan A-101 Issue C` (pulling the basement wall back to `5.1 m` from Tree T1 and increasing rear deep soil to `76 m²` / `10.6%` with a `4.2 m` minimum width) and `Section A-202 Issue C`. However, Floor Plans `A-102` to `A-105` were *not* re-issued—meaning **`Issue A` is still current for upper floors while `Issue C` is current for the basement and section!**
  2. **Un-updated consultant drawings:** The civil engineer forgot to update `Stormwater Concept Plan SW-01 Issue A`, which *still* routes an underground detention trench straight across the newly expanded deep soil zone and through Tree T1's `4.8 m` Tree Protection Zone.
  3. **Internal height contradiction + addendum side-effects:** On `Section A-202 Issue C`, the top of the lift overrun sits at **Reduced Level (RL) 46.85** (height in metres above Australian Height Datum) over existing ground **RL 34.00**—giving a true building height of **`12.85 m`**. Yet in `SEE Rev 2` (page 22), the town planning consultant writes that the building height is **`11.95 m` ("Compliant")** by measuring only to the roof parapet and ignoring the lift overrun! Meanwhile, an uploaded **Acoustic Memorandum (Addendum)** specifies acoustic seals requiring street-facing living room sliding doors to stay **closed** to block traffic and café noise—even though the architect's **Natural Cross-Ventilation Schedule** still counts those exact doors as **open**!

If you dump all 38 files into a Large Language Model (LLM) prompt or standard vector index, chaos ensues: chunks from `A-101 Issue A` (`48 m²` deep soil) mix with `A-101 Issue C` (`76 m²` deep soil), the model trusts the `11.95 m` prose claim in `SEE Rev 2` because prose embeds cleaner than drawing RLs, and nobody notices the stormwater trench slicing through the tree roots on a separate PDF.

---

## Framing Sub-Problem 2 in Abstract Terms

Let’s state what Module 2 has to solve in clean, abstract engineering terms.

**The Abstract Problem:**
We receive an **append-only, asynchronous stream of multi-author documents** over time. Later uploads may wholly replace, partially amend (sheet-by-sheet or section-by-section), or reply to earlier uploads—and two simultaneously "active" files can contradict one another on physical facts.

**Our Engineering Goal:**
Compile that noisy stream—*before* testing any planning rules—into a deterministic **Point-in-Time Project State** that provides:
1. **Attributed atomic facts** (recording *what* value is stated, whether it is *existing* or *proposed*, *who* authored it, and its exact visual coordinates on the page).
2. **Graph-based version resolution** (resolving currency at the individual sheet/document level while retaining superseded lineage).
3. **Explicit conflict surfacing** (flagging contradictions between active documents as first-class data rather than letting an LLM guess which one is right).
4. **Topic-centric bundling** (re-grouping facts by planning issue rather than by PDF filename).

Here is the three-stage pipeline I use to build this module, showing exact input-to-output transformations on `D/2026/0814`.

---

## Stage 1: Extract Multimodal Facts with Role and State Tags

We reuse the visual parsing tools from Part 1—rendering page PNGs, parsing tables, running Optical Character Recognition (OCR) on scanned neighbour letters, and using Vision-Language Models (VLMs) + title-block parsers on architectural drawings.

For application documents, however, every extracted fact gets four mandatory metadata tags:
* `state_type`: Is this measurement `existing`, `proposed`, or `demolished`? (So an existing `13.2 m` neighbour ridge height on a section drawing is never mistaken for our proposed building’s height.)
* `source_role`: Who said this? (`applicant_planner`, `registered_architect`, `accredited_consultant`, `council_referral_officer`, `council_assessment_report`, or `public_objector`.)
* `dates`: Both `document_printed_date` and `portal_received_date` (because consultants routinely forget to update title-block dates when exporting urgent PDFs).
* `pinpoint`: Exact file ID, sheet number, revision code, page, and bounding box.

### Concrete Transformation 1: Raw Drawing & Report Snippets → Attributed Fact Objects

**Raw Input A (Title Block & Callout on Architectural Section `A-202_Issue_C.pdf`, Page 1):**
> `SHEET A-202 | SECTION AA | ISSUE C | RECEIVED: 14 MAY 2026`
> `TOP OF LIFT OVERRUN: RL 46.85 | EXISTING GROUND LEVEL BELOW: RL 34.00 | LEVEL 1 CEILING: FFL 37.60 TO FCL 40.30 (2700mm)`

**Raw Input B (Prose Paragraph in `SEE_Rev_2.pdf`, Page 22):**
> *"5.3 Height of Buildings: The amended proposal achieves a maximum building height of 11.95m to the main roof parapet, complying with the 12.0m Clause 4.3 standard. Minor rooftop lift overrun elements do not contribute to perceived bulk."*

**Transformed Output (Two Distinct, Attributed `Fact Objects`):**
```json
[
  {
    "fact_id": "f_da0814_0109",
    "attribute": "building_height_overall_m",
    "value": 12.85,
    "derivation": "RL 46.85 (top of lift overrun) - RL 34.00 (existing ground directly below)",
    "state_type": "proposed",
    "source_role": "registered_architect",
    "doc_id": "A-202_Issue_C",
    "received_date": "2026-05-14",
    "bbox": [412, 118, 790, 604],
    "page_image_uri": "s3://da-store/D-2026-0814/A-202_Issue_C_p01.png"
  },
  {
    "fact_id": "f_da0814_0214",
    "attribute": "building_height_overall_m",
    "value": 11.95,
    "derivation": "Stated height to roof parapet (excludes lift overrun)",
    "state_type": "proposed",
    "source_role": "applicant_planner",
    "doc_id": "SEE_Rev_2",
    "page_number": 22,
    "received_date": "2026-05-14",
    "bbox": [88, 340, 515, 422],
    "page_image_uri": "s3://da-store/D-2026-0814/SEE_Rev_2_p22.png"
  }
]
```

![DA fact extraction: Section A-202 Issue C, SEE Rev 2 page 22 and a neighbour objection pass through a title-block and multimodal extractor and become role-tagged Fact Objects, including building-height values of 12.85 metres and 11.95 metres.](assets/fig-2-1-fact-extraction.svg)

*Figure 2.1 — The same extractor turns sections, reports and scanned objections into facts with the same four tags: state type, source role, received date and page pinpoint. Note two attributed values for the same height attribute.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

### Real source check: the same extractor on a real public DA document

The synthetic pair above is deliberately adversarial: two drawing sheets and a prose claim that disagree. To show the same typed extraction on a real, ordinary document, I used page 2 of the City of Sydney assessment report for a real public application, D/2025/612 at 10A–16 Martin Place. It is a council-authored application summary, not an applicant drawing, and the applicant, owner and officer names are redacted.

![The real City of Sydney D/2025/612 assessment report page 2, the application summary, with applicant, owner and officer names redacted.](source-pages/da-2025-612-p2-redacted.png)

*Figure 2.1a — A real DA application-summary page: City of Sydney D/2025/612 assessment report, page 2 of 16. Applicant, owner and officer names are redacted.*

*Source: City of Sydney, Development application D/2025/612 Assessment report, page 2 of 16 (application summary). © Council of the City of Sydney. Reproduced with permission.*

[Open City of Sydney assessment report · page 2](https://eplanning.cityofsydney.nsw.gov.au/Common/Integration/FileDownload.ashx?id=!!gRxgr4H8AyjFFpYUCwl4yuTlGuLE0a1X%2fOMvhA%3d%3d6NtLA%2bBt%2fNY%3d&ext=PDF&filesize=1944793&modified=2025-08-08T01:55:02Z)

**What the extractor returns from page 2:**
```json
{
  "document": "City of Sydney — Development application D/2025/612 Assessment report",
  "source_role": "council_assessment_report",
  "page_number": 2,
  "page_total": 16,
  "redacted_fields": ["applicant", "owner", "officer"],
  "facts": {
    "application_number": "D/2025/612",
    "site_address": "10A - 16 Martin Place, SYDNEY NSW 2000",
    "proposal": "Alterations and additions to Shop 4 including louvres and stair infill.",
    "date_of_lodgement": "2025-07-04",
    "applicant": "[redacted]",
    "architect_designer": "TKD Architects",
    "owner": "[redacted]",
    "cost_of_works": "$136,862.00",
    "development_contributions": "Not applicable",
    "zoning": "SP5 - Metropolitan Centre",
    "development_permissible": true,
    "integrated_development": false,
    "designated_development": false,
    "clause_4_6": false,
    "council_related_da_policy": false,
    "notification": {"from": "2025-07-22", "to": "2025-08-06"},
    "submissions": 0,
    "recommendation": "Approval",
    "officer": "[redacted]"
  },
  "decision": {
    "status": "Approved",
    "date": "2025-08-07",
    "by": "City planning unit",
    "source": "City of Sydney ePlanning application page"
  },
  "page_image": "source-pages/da-2025-612-p2-redacted.png"
}
```

These are page-level administrative fields rather than drawing measurements, so this is an application-summary record: the same source-role, page-pinpoint and redaction discipline, without pretending that a `proposed`/`existing` tag applies to a zoning field. The decision block is linked from the ePlanning application record; it is not printed on page 2.

---

## Stage 2: The "Registrar" and the Version Graph

Next comes a critical design lesson from my prototype: **never ask a rule-checking agent to untangle file versions at the same time as it assesses planning compliance.** Separate state resolution from legal reasoning.

I place a dedicated component—**the Registrar**—between extraction and assessment. The Registrar builds a directed **Version Graph** across every uploaded file and drawing sheet using three explicit edge types:
* `SUPERSEDES`: `A-101 Issue C` replaces `A-101 Issue A`; `SEE Rev 2` replaces `SEE Rev 1`. Because architectural sets are tracked **per sheet number**, `A-102 Issue A` through `A-105 Issue A` remain `ACTIVE` automatically!
* `AMENDS_IN_PART`: Our Week 8 `Acoustic Memorandum` modifies section 6 of the Week 1 `Acoustic Report` without wiping out Week 1’s unattended noise-logger baseline measurements—so *both* nodes stay `ACTIVE` as a linked pair.
* `RESPONDS_TO`: Links the applicant’s RFI cover letter to Council’s Urban Forest referral and the four neighbour submissions, tracking which issues have a reply without assuming the reply actually solved the problem.

Once the active manifest is resolved, the Registrar computes **fact lineage** across superseded versions and runs **consistency checks** across active documents—flagging both numeric contradictions (`12.85 m` vs. `11.95 m`) and stale cross-discipline drawings (`SW-01 Issue A` dated March still referencing the superseded `Issue A` basement layout).

### Concrete Transformation 2: Flat File List → Resolved Registrar State

**Raw Input (Chronological Portal Folder Listing):**
```text
2026-03-18: Arch_Plans_Issue_A.pdf (Sheets A-101 to A-205, Issue A)
2026-03-18: SEE_Rev_1.pdf
2026-03-18: Arborist_Report_AS4970.pdf
2026-03-18: Acoustic_Report_v1.pdf
2026-03-18: Stormwater_Plan_SW-01_Issue_A.pdf
2026-04-06: Submissions_Bundle_1_to_4.pdf
2026-04-09: Referral_Urban_Forest_Memo.pdf
2026-05-14: A-101_Basement_Issue_C.pdf
2026-05-14: A-202_Section_Issue_C.pdf
2026-05-14: SEE_Rev_2.pdf
2026-05-14: Acoustic_Memo_Addendum.pdf
```

**Transformed Output (Registrar’s Resolved `Application State`):**
```json
{
  "case_id": "D/2026/0814",
  "resolved_as_at": "2026-06-15",
  "active_architectural_set": {
    "A-101": "Issue C (2026-05-14)",
    "A-102_to_A-201": "Issue A (2026-03-18)",
    "A-202": "Issue C (2026-05-14)",
    "A-203_to_A-205": "Issue A (2026-03-18)"
  },
  "active_reports": [
    "SEE_Rev_2",
    "Arborist_Report_AS4970",
    "Acoustic_Report_v1 + Acoustic_Memo_Addendum (linked partial amendment)",
    "Stormwater_Plan_SW-01_Issue_A"
  ],
  "quarantined_superseded": ["A-101 Issue A", "A-202 Issue A", "SEE_Rev_1"],
  "fact_lineage_examples": {
    "deep_soil_area_m2": "48.0 m² (A-101 Issue A) -> 76.0 m² / 10.6% (A-101 Issue C [ACTIVE])",
    "tree_t1_basement_setback_m": "2.9 m (A-101 Issue A) -> 5.1 m (A-101 Issue C [ACTIVE])"
  },
  "active_warnings": [
    {
      "type": "VALUE_CONFLICT",
      "attribute": "building_height_overall_m",
      "details": "Section A-202 Issue C shows 12.85 m (to lift overrun RL 46.85) vs SEE Rev 2 p.22 claiming 11.95 m (to parapet). Note: No Clause 4.6 variation request found in active manifest."
    },
    {
      "type": "STALE_COORDINATION_WARNING",
      "details": "Stormwater_Plan_SW-01_Issue_A (2026-03-18) has not been updated following A-101 Issue C (2026-05-14); detention trench still routes through revised rear deep soil zone and Tree T1's 4.8 m TPZ."
    }
  ]
}
```

Look how much heavy lifting the Registrar just did for the town planner *before* a single planning judgment was attempted.

![Application version graph: a Week 1 to Week 8 timeline shows drawings A-101 and A-202 advancing to Issue C while other sheets stay at Issue A, SEE and acoustic revisions being linked, responses to objections and referrals, and a resolved current view with fact lineage and warnings.](assets/fig-2-2-version-graph.svg)

*Figure 2.2 — The Registrar’s Version Graph for D/2026/0814. Per-sheet supersession keeps unreplaced Issue A sheets current, while the graph surfaces the height conflict and the stormwater coordination warning.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

---

## Stage 3: Bundle Facts into Thematic "Issue Evidence Packs"

Finally, folders group evidence by *who wrote the PDF*, whereas planners assess by *topic*. To check whether Tree T1 is protected and deep soil is genuinely unencumbered, an assessor needs facts from four separate files at once.

So Stage 3 routes all active Fact Objects, referral comments, neighbour objections, and Registrar warnings into dynamic **Issue Evidence Packs** (*Built Form & Height*, *Urban Ecology & Deep Soil*, *Residential Amenity [Solar, Ceiling Heights & Ventilation]*, *Acoustic Privacy*, *Traffic, Waste & Servicing*):

### Concrete Transformation 3: Siloed PDFs → `Urban Ecology & Deep Soil` Evidence Pack

```json
{
  "pack_id": "pack_urban_ecology_deep_soil",
  "site_area_m2": 720.0,
  "active_facts": [
    {"source": "Survey_Plan", "fact": "Tree T1 (Brush Box) located near rear lane boundary, canopy spread 9m"},
    {"source": "Arborist_Report_AS4970", "fact": "Tree T1 high retention value; calculated TPZ = 4.8 m radius from trunk"},
    {"source": "A-101_Basement_Issue_C", "fact": "Proposed basement wall pulled back to 5.1 m from Tree T1; consolidated rear deep soil = 76.0 m² (10.6% of site), min width 4.2 m"},
    {"source": "Stormwater_Plan_SW-01_Issue_A", "fact": "Proposed OSD trench + 225mm pipe routed 2.4 m from Tree T1 trunk across rear deep soil zone"},
    {"source": "Referral_Urban_Forest_Memo", "fact": "Supported retaining T1 provided all basement AND hydraulic trenching remain outside 4.8 m TPZ"}
  ],
  "attached_warnings": ["STALE_COORDINATION_WARNING: SW-01 Issue A clashes with A-101 Issue C deep soil / TPZ"]
}
```

![Evidence-pack routing: survey, arborist report, basement plan Issue C, stormwater plan Issue A and Urban Forest memo connect into an Urban Ecology and Deep Soil pack; acoustic, ventilation and section evidence connects into amenity and acoustics packs.](assets/fig-2-3-evidence-packs.svg)

*Figure 2.3 — Evidence is filed by author but assessed by topic. The Registrar routes facts from separate documents into self-contained Issue Evidence Packs.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

---

## Module 2 Complete — Next Up: Making the Call

Look at where we stand now. Part 1 gave us a clean, versioned **Rulebook Engine**. Part 2 turned a messy 38-file DA folder for `D/2026/0814` into a clean, version-resolved **Project Record** where every number is attributed and every hidden contradiction is sitting in plain sight.

In **Part 3**, we connect these two halves together inside a multi-agent assessment room—running `D/2026/0814` through atomic Control Cards, testing which clashes a Condition of Consent can save versus which force a Refusal, catching the hidden acoustic-versus-ventilation trap, and sharing the biggest prompt-engineering mistake I made when building my first prototype.

---

## Sources, attribution and permissions

**Real DA page.** The DA page referenced in this article is page 2 of 16 of the *Development application D/2025/612 Assessment report* for 10A–16 Martin Place, Sydney, from the City of Sydney ePlanning register. Source: [D/2025/612 application record](https://eplanning.cityofsydney.nsw.gov.au/Pages/XC.Track/SearchApplication.aspx?id=2541010) and the [assessment report PDF](https://eplanning.cityofsydney.nsw.gov.au/Common/Integration/FileDownload.ashx?id=!!gRxgr4H8AyjFFpYUCwl4yuTlGuLE0a1X%2fOMvhA%3d%3d6NtLA%2bBt%2fNY%3d&ext=PDF&filesize=1944793&modified=2025-08-08T01:55:02Z). © Council of the City of Sydney. The ePlanning record shows the decision as Approved on 7 August 2025 (City planning unit). The applicant, owner and officer names have been redacted. Reproduced with permission.

**Synthetic case, original diagrams and Part 1 material.** The running case study `D/2026/0814` is a synthetic composite. The diagrams in this article are original; the extraction shown against the real page is representative and was verified field by field. The real NSW Apartment Design Guide pages, their extracted objects, and the guide’s copyright notice and disclaimer are in Part 1.
