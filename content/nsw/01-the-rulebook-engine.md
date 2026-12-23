---
title: "How to Build a Policy Rulebook for AI Agents: Time-Aware RAG and Deterministic GIS"
description: "Development assessment is one of government's most document-heavy jobs. Here is how I would decompose it, then build the Rulebook Engine: multimodal policy ingestion, time-aware rules and deterministic GIS."
slug: "rulebook-engine"
published: "2026-12-18"
updated: "2026-12-23"
topics: ["RAG", "Document parsing", "AI agents", "Geospatial data"]
takeaways: ["Filter policy by an as-at date before vector or keyword ranking runs, so an agent never sees a repealed clause beside the current one.", "Route tables, prose, scans and diagrams to different extractors, and keep the original page image so a person can check the source.", "Answer site-specific map questions with a deterministic GIS query. Don’t ask a vision model to read a limit off a map.", "Give downstream agents three narrow tools: a spatial lookup, a date-filtered policy search and a full-page read."]
medium: "7520419bdcd0"
series: "How I’d Build an AI Development Approval Agent for NSW"
part: 1
partTitle: "The Rulebook Engine"
---

Assessing a Development Application (DA)—the formal request a landowner or developer lodges with a local council for permission to build—is one of the most document-heavy, context-rich jobs in government. A single application asks a human town planner to read across dozens of architectural drawings, engineering studies, legal statements, and neighbour letters, hold hundreds of state and local planning rules in their head, understand the physical streetscape context, and write a legally defensible decision.

Because so much of that workload involves reading dense documents, cross-referencing rules, and synthesising structured arguments, I believe Large Language Models (LLMs) are uniquely well suited to help human planners do this job much faster. Not by replacing the town planner—a machine should never hold legal sign-off over our neighbourhoods—but by doing the exhausting preparatory legwork so the planner can focus on judgment.

I previously built a working version of a multi-agent assessment assistant like this. Having wrestled with what works and what breaks in practice, I want to use this three-part series to show **how I would design and build that system from the ground up today for New South Wales (NSW)**, and share the engineering lessons I learned along the way.

---

## Starting with the Big Problem: What Actually Happens on a Planner’s Desk?

Whenever I design an engineering system for a messy real-world domain, I start in the same place: watch how a skilled human solves the problem today, and map out why the work takes so much effort.

Imagine a council planning officer at the City of Sydney opening their queue on a Monday morning. Even a small backyard project generates a folder of forms, surveys, drainage diagrams, and neighbour letters. When the application is for an inner-city infill building, that folder turns into a mini-library.

To make every technical step in this series concrete, let’s introduce a realistic running example that we will follow from raw files in Part 1 all the way to a draft decision in Part 3. *(Note: The property and applicant files for `D/2026/0814` are a synthetic composite so we don't use anyone's private data, augmented with deliberate edge cases we want our engineering pipeline to handle. Every NSW law and City of Sydney rule we test it against is real. Where the series shows an actual public policy page or a real public DA page, it says so and gives the source.)*

### Meet Our Running Case Study: `D/2026/0814` (Surry Hills)
* **The Proposal:** Demolition of a single-storey commercial shed and construction of a **four-storey shop-top housing building** (a ground-floor café tenancy with nine residential apartments across Levels 1 to 3, above a single basement level for waste, bicycles, and plant, accessed from a rear lane).
* **The Site:** A **720 m²** infill block in Surry Hills within the City of Sydney Local Government Area (LGA), zoned **MU1 Mixed Use** under the *Sydney Local Environmental Plan 2012*.
* **What Lands in the Folder:** Over eight weeks, 38 files arrive—architectural plans (floor plans, elevations, sections, shadow diagrams), a 75-page Statement of Environmental Effects (SEE), a Building Sustainability Index (BASIX) certificate, an Arboricultural Impact Assessment (arborist report), an Acoustic Report, a Stormwater Concept Plan, internal referrals from council’s heritage, health, and tree officers, four neighbour objection letters, and a partial wave of amended drawings submitted halfway through assessment.

How does a human planner assess `D/2026/0814`? When you watch closely, they are actually executing five distinct cognitive tasks in order:

1. **Assemble the rulebook for this specific block of land:** Identify which acts, State Environmental Planning Policies (SEPPs), Local Environmental Plan (LEP) clauses, Development Control Plan (DCP) sections, design guides, and map overlays legally apply to this lot on the assessment date.
2. **Establish the true current proposal:** Sort through the 38 files, figure out which revised sheets replaced which older sheets, separate an applicant’s written claim from a scaled architectural section, and resolve what is actually being proposed right now.
3. **Test the evidence against every applicable control:** Check land-use permissibility, building height, Floor Space Ratio (FSR), deep soil planting, tree protection, solar access, ceiling heights, natural cross-ventilation, and acoustic privacy one by one.
4. **Decide how to handle the gaps:** When a check fails or information is missing, work out whether to pause and send a Request for Information (RFI), impose an enforceable Condition of Consent (for example, requiring tree protection fencing prior to works), or recommend Refusal because the building envelope itself is unlawful or unacceptable.
5. **Write a fully traced assessment report:** Draft the formal evaluation under Section 4.15 of the *Environmental Planning and Assessment Act 1979* (EP&A Act) so a team leader, the Local Planning Panel, or the Land and Environment Court can verify every single conclusion.

When engineers first see this problem, the tempting shortcut is: *"Drop the policy PDFs and the DA folder into a massive-context LLM—or wire up a basic Retrieval-Augmented Generation (RAG) vector search—and prompt it to write the assessment report."*

When I tried early versions of that naive approach, it fell apart immediately. Standard text parsers mangled numeric tables in the design guides. Vector search pulled repealed policy clauses alongside current ones. Models squinted at low-resolution zoning maps and guessed property boundaries wrong. And inside the DA folder, the LLM mixed dimensions from superseded `Issue A` drawings with `Issue C` drawings, producing confident, well-written reports built on hallucinated facts.

---

## My Engineering Approach: Decompose, Abstract, Solve One at a Time, Then Join

Trying to solve rule parsing, version tracking, spatial geometry, and legal reasoning inside one giant prompt makes debugging impossible. Every time you tweak a prompt to fix how it reads tables, you accidentally break how it evaluates conditions.

My engineering approach is straightforward:
1. **Understand the full human workflow** (as we just did).
2. **Decompose the big problem into smaller, isolated sub-problems** with strict data contracts between them.
3. **Frame each sub-problem in clean, abstract computer-science terms** so it is easy to reason about without drowning in domain jargon.
4. **Solve one sub-problem at a time, then join the pieces together.**

When you slice DA assessment along its natural boundaries, it breaks cleanly into three independent subsystems—our three articles:

* **Part 1 — The Rulebook Engine (this article):** Turn messy, multi-format, evolving NSW planning policies and maps into a versioned, source-linked rule service.
* **Part 2 — The Application Registrar:** Turn a growing, contradictory folder of applicant PDFs and drawing revisions into a clean, point-in-time structured record of the project.
* **Part 3 — The Decision Engine:** Join the Rulebook and the Application Record inside a multi-agent workflow that checks compliance, tests whether conditions can cure breaches, audits its own reasoning, and hands a transparent draft to the human officer.

![System decomposition: a NSW policy stack and a raw DA folder feed the Rulebook Engine (Part 1) and the Application Registrar (Part 2), which both feed the multi-agent Decision Room (Part 3), ending with a human council planning officer.](assets/fig-1-1-system-decomposition.svg)

*Figure 1.1 — Three isolated modules, one human signature. The Rulebook and the Registrar run independently and meet in the Decision Room through typed JSON contracts.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

Let’s solve the first piece right now: **building the rulebook**.

---

## Framing Sub-Problem 1 in Abstract Terms

Forget planning acronyms for thirty seconds. What are we actually trying to build in Part 1?

**The Abstract Problem:**
We have a library of authoritative reference documents that express rules across multiple formats—hierarchical text clauses, dense tables with units and footnotes, visual diagrams, scanned legacy schedules, and geographic boundaries—and these documents change over time through formal amendments.

**Our Engineering Goal:**
Build an ingestion pipeline and query interface that guarantees:
1. **Modality fidelity:** Rules inside tables and diagrams are extracted with their exact structure intact, never flattened into garbled strings.
2. **Point-in-time accuracy:** Every query is resolved strictly against the rules legally in force on a target date *T*.
3. **Deterministic geometry:** Geographic questions ("Does Overlay *X* cover Parcel *Y*?") are answered by exact coordinate math, never by an LLM guessing from a picture of a map.
4. **Source provenance:** Every retrieved rule returns its exact document version, page number, bounding-box coordinates, extraction confidence score, and a link to the original rendered page image.

Framing it that way makes one thing obvious: **this is a data-parsing and systems-routing problem, not a prompt-engineering problem.** Here is the flow of actions I use to solve it.

---

## Step 1: Parse the Visual Page and Route Each Region to a Specialist

In NSW, the rules governing our Surry Hills shop-top housing example (`D/2026/0814`) live across several layered instruments: the *Environmental Planning and Assessment Act 1979*, *State Environmental Planning Policy (Housing) 2021* and its accompanying *NSW Apartment Design Guide (ADG)*, *Sydney Local Environmental Plan 2012 (Sydney LEP 2012)*, and *Sydney Development Control Plan 2012 (Sydney DCP 2012)*.

Look at the real *NSW Apartment Design Guide* under **3E Deep soil zones**. The two-page spread is a good test: page 60 has the definition, Figures `3E.1` and `3E.2`, and a suggested soil-volume table with a note; page 61 has **Objective 3E-1** and a multi-row **Design criteria** table where the required minimum dimension changes depending on site area (`less than 650 m²`, `650 m²–1,500 m²`, or `greater than 1,500 m²`). Meanwhile, *Sydney DCP 2012* sets its own local rule outside Central Sydney requiring a minimum deep soil area of **10% of the site area** (rising to a `10 m` minimum dimension on lots over `1,000 m²`).

If you run a naive PDF-to-text loader over Objective 3E-1, rows and columns collapse into soup, and an LLM easily misreads which dimension threshold applies to our `720 m²` Surry Hills lot.

Instead, our ingestion pipeline treats every page as a visual canvas first:
1. **Render and archive the full page image** (`PNG`) in object storage immediately so a human or Vision-Language Model (VLM) can always inspect the ground-truth page later.
2. **Run layout detection** to segment the page into typed bounding boxes: `prose`, `table`, `diagram`, `map`, or `scanned_page`.
3. **Route each bounding box to the best specialist extractor:**
   * `prose` goes to a **hierarchy-aware parser** that keeps parent clause headings attached to sub-clauses `(1)(a)(ii)`.
   * `table` goes to a **dedicated table-structure parser** that reconstructs row/column headers, units, and cell footnotes into structured JSON. Why not use a general VLM for every table? Dedicated table parsers are cheaper, deterministic on grid alignment, and far less likely to drift a value across columns.
   * `scanned_page` goes through **Optical Character Recognition (OCR)** with word-level confidence scores—flagging low-confidence regions for review rather than silently indexing garbled characters.
   * `diagram` goes to a **Vision-Language Model (VLM)** to generate a structured summary of labelled dimensions and captions, pinned directly to the cropped diagram image.

### Concrete Transformation 1: Policy PDF Page → Structured Evidence Object

Here is what happens when page 61 of the *NSW Apartment Design Guide* (`Objective 3E-1`) passes through a naive text splitter versus our multimodal pipeline:

**Raw Input (What a naive PDF text extractor sees):**
```text
Objective 3E-1 Deep soil zones provide areas on the site... Design criteria 1.
Deep soil zones are to meet the following minimum requirements: Site area
Minimum dimensions Deep soil zone less than 650m2 - 7% 650m2 - 1,500m2 3m
7% greater than 1,500m2 6m 7% greater than 1,500m2 with significant existing
tree cover 6m 7%
```

**Transformed Output (Canonical `Evidence Object` stored by our pipeline):**
```json
{
  "evidence_id": "pol_nsw_adg_v2015_07_p061_r02",
  "instrument": "NSW Apartment Design Guide",
  "parent_policy": "SEPP (Housing) 2021",
  "version_id": "2015-07",
  "effective_from": "2015-07-17",
  "effective_to": null,
  "clause_path": "Part 3 Siting > 3E Deep soil zones > Objective 3E-1 > Design criteria 1",
  "page_number": 61,
  "bbox": [346, 218, 554, 336],
  "modality": "table",
  "extraction_method": "table_structure_parser_v2",
  "confidence": 0.98,
  "structured_content": {
    "headers": ["site_area_band", "min_dimensions", "min_deep_soil_pct_of_site"],
    "rows": [
      {"site_area_band": "< 650 m²", "min_dimensions": null, "min_deep_soil_pct_of_site": "7%"},
      {"site_area_band": "650 m² – 1,500 m²", "min_dimensions": "3 m", "min_deep_soil_pct_of_site": "7%"},
      {"site_area_band": "> 1,500 m²", "min_dimensions": "6 m", "min_deep_soil_pct_of_site": "7%"},
      {"site_area_band": "> 1,500 m² (significant existing tree cover)", "min_dimensions": "6 m", "min_deep_soil_pct_of_site": "7%"}
    ]
  },
  "page_image_uri": "s3://nsw-policy-store/adg/2015-07/page_061.png"
}
```

Look how clean that output is. For our `720 m²` Surry Hills lot, there is zero ambiguity that the `650 m² – 1,500 m²` row applies (`3 m` minimum dimension, `7%` ADG baseline—which will then sit alongside *Sydney DCP 2012*'s stricter `10%` local deep soil provision), and the officer’s User Interface (UI) can draw a highlight box directly over `[346, 218, 554, 336]` on `page_061.png`.

![Policy ingestion pipeline: page 61 of the NSW Apartment Design Guide is rendered and segmented into prose, diagram and table regions, routed to four specialist extractors, and stored as a source-linked Evidence Object that feeds vector, BM25 and version-metadata indexes.](assets/fig-1-2-policy-ingestion.svg)

*Figure 1.2 — The page stays the source of truth. Page 61 is rendered, segmented and routed to four specialist extractors; the resulting Evidence Object carries its clause path, table structure, confidence score and archived page image.*

*Source: author’s diagram; ADG content from the NSW Apartment Design Guide (July 2015), pp. 60–61, © Crown Copyright 2015; the running case D/2026/0814 is a synthetic composite.*

The schematic above is the pipeline. See the original spread on pages 60–61:

![The actual NSW Apartment Design Guide spread, pages 60–61, with page 60 on the left and page 61 on the right. Page 60 carries the definition, Figures 3E.1 and 3E.2 and Table 2; page 61 carries Objective 3E-1 and the Design criteria table.](source-pages/adg-2015-p60-p61-spread.png)

*Figure 1.2a — The actual ADG spread used in this example. Page 60 carries the definition, Figures 3E.1–3E.2 and Table 2; page 61 carries Objective 3E-1 and the Design criteria table. The running property file `D/2026/0814` remains a synthetic composite.*

*Source: NSW Apartment Design Guide, July 2015, pp. 60–61, NSW Department of Planning and Environment. © Crown Copyright 2015. Reproduced with acknowledgement; the full copyright notice and disclaimer appear at the end of this article.*

[Open NSW Apartment Design Guide · pages 60–61](https://www.planning.nsw.gov.au/sites/default/files/2023-03/apartment-design-guide.pdf)

### The second table on the spread

The spread carries two different tables. Page 61 has the Design criteria table above. Page 60 has Table 2, which maps tree size to height, spread and suggested soil volume; its note about sandy sites is part of the rule, not decoration. Here is the actual page 60 table, and the object I would store for it.

![The actual page 60 Table 2: suggested soil volumes on sites with sand, clay, alluvial, transition and disturbed soils, with the note beneath.](source-pages/adg-2015-p60-table2.png)

*Figure 1.2b — The actual page 60 Table 2: suggested soil volumes on sites with sand, clay, alluvial, transition and disturbed soils. The note is part of the table’s meaning.*

*Source: NSW Apartment Design Guide, July 2015, p. 60, Table 2, NSW Department of Planning and Environment. © Crown Copyright 2015. Reproduced with acknowledgement; see the copyright notice and disclaimer at the end of this article.*

[Open NSW Apartment Design Guide · page 60](https://www.planning.nsw.gov.au/sites/default/files/2023-03/apartment-design-guide.pdf)

**The object I would store for Table 2:**
```json
{
  "evidence_id": "pol_nsw_adg_v2015_07_p060_table_2",
  "instrument": "NSW Apartment Design Guide",
  "parent_policy": "SEPP (Housing) 2021",
  "version_id": "2015-07",
  "effective_from": "2015-07-17",
  "effective_to": null,
  "clause_path": "Part 3 Siting > 3E Deep soil zones > Table 2",
  "page_number": 60,
  "bbox": [310, 405, 548, 481],
  "modality": "table",
  "extraction_method": "table_structure_parser_v2",
  "confidence": 0.96,
  "structured_content": {
    "caption": "Suggested soil volumes on sites with sand, clay, alluvial, transition and disturbed soils",
    "headers": ["tree_size", "height", "spread", "soil_volume"],
    "rows": [
      {"tree_size": "Large trees", "height": "13-18m", "spread": "16m", "soil_volume": "80m³"},
      {"tree_size": "Medium tree", "height": "9-12m", "spread": "8m", "soil_volume": "35m³"},
      {"tree_size": "Small tree", "height": "6-8m", "spread": "4m", "soil_volume": "15m³"}
    ],
    "note": "On sandy sites with reduced soil volumes, the number of trees planted is proportional to the available soil volume"
  },
  "page_image_uri": "s3://nsw-policy-store/adg/2015-07/page_060.png"
}
```

Keeping Table 2 as its own page-pinned object means the soil-volume guidance and the deep-soil Design criteria cannot overwrite each other when both are about the same section.

---

## Step 2: Build Time-Awareness Into the Rulebook

Planning rules change constantly—and in NSW, assessing an application against the wrong date’s policy can invalidate a decision.

Consider a real example from the City of Sydney: in **June 2025**, Council progressed housekeeping and urban greening amendments to *Sydney DCP 2012* that updated **Section 3.5.2 (Urban greening, canopy trees and deep soil)**, revised **Section 4.2.3.1 (Solar access)**, and amended **Section 4.2.3.11 (Acoustic privacy)** Provision (12) regarding separate lift access and entrances for dwellings in mixed-use buildings.

If you throw both pre-amendment and post-amendment PDFs into a single vector store, semantic search returns whichever chunk happens to score higher on cosine similarity. Worse, when a policy is amended, NSW instruments often include **savings and transitional clauses** specifying whether applications already lodged before the commencement date are judged under the old wording or the new wording.

To solve this cleanly, we model policy like versioned software releases:
* Every Evidence Object carries `version_id`, `effective_from`, `effective_to`, and `supersedes_id`.
* Every retrieval call requires a mandatory `as_at_date` parameter. Filtering happens in SQL/metadata *before* vector or keyword ranking runs, guaranteeing the agent only sees clauses active on the target date—while allowing explicit historical lookups if a transitional clause applies.

### Concrete Transformation 2: Handling Policy Amendments Over Time

```json
// Query: search_policy(query="mixed use separate lift access acoustic privacy", as_at_date="2026-06-15")

// Version A (effective_to: "2025-06-22") -> EXCLUDED BY TEMPORAL FILTER
// Version B (effective_from: "2025-06-23", effective_to: null) -> RETURNED:
{
  "evidence_id": "pol_sdcp2012_v2025_06_s4_2_3_11_p12",
  "instrument": "Sydney Development Control Plan 2012",
  "clause_path": "Section 4.2 > 4.2.3 Amenity > 4.2.3.11 Acoustic privacy > Provision (12)",
  "status_at_query_date": "IN_FORCE",
  "text": "(12) Mixed-use development which includes two or more dwellings is to provide separate lift access and a separate entrance for use exclusively for the dwellings."
}
```
Immediately, our Surry Hills shop-top housing proposal (`9 dwellings above a ground-floor café`) knows it must check whether residential lift access and street entry are separated from the commercial tenancy.

---

## Step 3: Separate Visual Maps from Deterministic GIS Authority

Many of the hardest rules in *Sydney LEP 2012* live on maps rather than in text: the *Land Zoning Map*, the *Height of Buildings Map* (Clause 4.3), the *Floor Space Ratio Map* (Clause 4.4), the *Heritage Map* (Clause 5.10), and flood/acid sulfate soils maps.

A classic mistake is feeding a screenshot of a zoning or height PDF map into a Vision-Language Model and asking, *"What is the height limit on this lot?"* On tight inner-Sydney streets where height limits step down sharply from a main road to a rear lane, a vision model eyeballing coloured pixels will routinely guess wrong.

So I enforce a strict rule: **static map images are indexed only so the agent understands legends and definitions; site-specific spatial facts must come from a deterministic Geographic Information System (GIS) query.** Given the property’s legal identifier—its **Lot and Deposited Plan (Lot/DP)**—a code function runs exact point-in-polygon geometry intersections against authoritative NSW vector spatial layers:

### Concrete Transformation 3: Property Lot/DP → Deterministic Spatial Record

**Input Tool Call:**
```python
query_spatial_layer(lot_dp="Lot 12 DP 748291", address="Surry Hills NSW 2010")
```

**Deterministic Output (Exact Geometry Intersection, Zero LLM Guessing):**
```json
{
  "site_area_surveyed_or_cadastre_m2": 720.0,
  "lep_instrument": "Sydney Local Environmental Plan 2012",
  "land_zone": {"code": "MU1", "name": "Mixed Use"},
  "height_of_buildings_cl_4_3": {"max_height_m": 12.0, "map_tile": "HOB_015"},
  "floor_space_ratio_cl_4_4": {"max_fsr": "2.0:1", "map_tile": "FSR_015"},
  "heritage_cl_5_10": {
    "is_heritage_item": false,
    "in_heritage_conservation_area": true,
    "conservation_area_id": "C62 — Surry Hills Central"
  },
  "acid_sulfate_soils_cl_7_14": {"class": "Class 5"}
}
```

---

## Step 4: Expose the Rulebook Behind Three Clean Tools

Finally, we wrap our Rulebook Engine behind three narrow Application Programming Interface (API) tools for downstream agents:
1. `query_spatial_layer(lot_dp)` — Deterministic vector GIS lookup for zones, height/FSR limits, and hazard/heritage overlays.
2. `search_policy(query, instrument, modality, as_at_date)` — Hybrid search combining exact keyword matching (BM25, so queries like `"Clause 4.6"` or `"Objective 4C-1"` never miss) with semantic embeddings, strictly filtered by `as_at_date`.
3. `read_policy_page(instrument, version_id, page_number)` — Returns the **entire page** (all sibling clauses in order, complete structured tables, and the archived page image).

Why add `read_policy_page` instead of relying on search snippets alone? Because in *Sydney LEP 2012*, Clause 4.3(2) states the maximum height rule in two lines, while neighbouring sub-clauses and dictionary definitions on adjacent pages define critical inclusions—such as specifying that `building height` **includes rooftop plant and lift overruns**, while excluding chimneys, flues, and antennae! Searching finds the right page; reading the whole page prevents out-of-context mistakes. And whenever OCR or parsing confidence is low, the tool returns an explicit `UNCERTAINTY_FLAG` so a human checks the original scan.

### What a real fetch from the library returns

The three tools are deliberately narrow. Here is the shape of a fetch against the real page 61 object from earlier—not a generic search snippet:

```python
search_policy(
    query="minimum deep soil dimension for a 720 m² site",
    instrument="NSW Apartment Design Guide",
    modality="table",
    as_at_date="2026-12-18",
)
```

```json
[
  {
    "evidence_id": "pol_nsw_adg_v2015_07_p061_r02",
    "instrument": "NSW Apartment Design Guide",
    "version_id": "2015-07",
    "page_number": 61,
    "clause_path": "Part 3 Siting > 3E Deep soil zones > Objective 3E-1 > Design criteria 1",
    "page_image": "adg/2015-07/page_061.png"
  }
]
```

The agent can then ask for the whole page rather than the matched chunk:

```python
read_policy_page(
    instrument="NSW Apartment Design Guide",
    version_id="2015-07",
    page_number=61,
)
```

```json
{
  "page_number": 61,
  "page_image": "adg/2015-07/page_061.png",
  "page_regions": ["Objective 3E-1", "Design criteria 1", "Design guidance", "Figure 3E.3", "Figure 3E.4"],
  "table": {
    "headers": ["Site area", "Minimum dimensions", "Deep soil zone (% of site area)"],
    "rows": 4,
    "merged_cells": {"Deep soil zone (% of site area)": "7% across all four rows"}
  }
}
```

This is the actual page 61 table that comes back with that record:

![The actual page 61 Objective 3E-1 and Design criteria table, returned with the read_policy_page record.](source-pages/adg-2015-p61-objective-table.png)

*Figure 1.2c — The actual page 61 record returned by `read_policy_page(...)`: Objective 3E-1 and the Design criteria table, with the full page image retained. The 7% cell is merged across all four site-area rows.*

*Source: NSW Apartment Design Guide, July 2015, p. 61, Objective 3E-1 and Design criteria table, NSW Department of Planning and Environment. © Crown Copyright 2015. Reproduced with acknowledgement; see the copyright notice and disclaimer at the end of this article.*

[Open NSW Apartment Design Guide · page 61](https://www.planning.nsw.gov.au/sites/default/files/2023-03/apartment-design-guide.pdf)

The calls and result objects here are representative of the pipeline; the page content, identifiers and values are the actual page 61 content.

![Rulebook tool boundary: a downstream agent calls query_spatial_layer, search_policy and read_policy_page; each tool queries a vector GIS database, a time-filtered hybrid index or a canonical evidence and page-image store.](assets/fig-1-3-rulebook-tools.svg)

*Figure 1.3 — Three narrow tools stand between downstream agents and raw policy data: deterministic spatial lookup, date-filtered hybrid search, and full-page reading backed by the original page image.*

*Source: author’s diagram; the running case D/2026/0814 is a synthetic composite.*

---

## Module 1 Complete — Next Up: The Application Folder

We now have a clean, versioned, spatially accurate Rulebook Engine ready to answer any NSW planning rule question for our Surry Hills site.

Next comes the second half of the problem: **what is the applicant actually proposing to build?** In **Part 2**, we open the 38-file folder for `D/2026/0814`—complete with partial drawing amendments, an acoustic addendum, an un-updated stormwater plan, and a sneaky height contradiction—and walk through how I build a "Registrar" and a Version Graph to turn that mess into a structured Project Record.

---

## Sources, attribution and permissions

**Real policy pages.** The pages referenced in this article are from the *Apartment Design Guide* (NSW Department of Planning and Environment, July 2015, ISBN 978-0-7313-3676-0), pages 60–61, © Crown Copyright 2015. Source PDF: [Apartment Design Guide](https://www.planning.nsw.gov.au/sites/default/files/2023-03/apartment-design-guide.pdf). Downloaded 17 December 2026. The current [guide page](https://www.planning.nsw.gov.au/the-planning-system/housing/apartment-design-guide) is the official index for the PDF.

Reproduced with permission. The guide’s copyright notice and disclaimer follow.

> **Copyright notice and disclaimer**
>
> **Disclaimer.** While every reasonable effort has been made to ensure that this document is correct at the time of printing, the State of New South Wales, its agents and employees, disclaim any and all liability to any person in respect of anything or the consequences of anything done or omitted to be done in reliance or upon the whole or any part of this document.
>
> **Copyright Notice.** In keeping with Planning and Environment’s commitment to encourage the availability of information, you are welcome to reproduce the material that appears in this document for personal, in-house or non-commercial use without formal permission or charge. All other rights are reserved. If you wish to reproduce, alter, store or transmit material appearing in this document for any other purpose, a request for formal permission should be directed to: NSW Department of Planning and Environment, GPO Box 39, Sydney NSW 2001. You are required to acknowledge that the material is provided by the Department or the owner of the copyright as indicated in this document and to include this copyright notice and disclaimer in any copy. You are also required to acknowledge the author (Planning and Environment) of the material as indicated in this document.

**Synthetic case and original diagrams.** The running case study `D/2026/0814` is a synthetic composite. The pipeline diagrams are original. The Evidence Objects and tool responses shown are representative outputs verified against the real pages; the method and confidence fields are illustrative of the pipeline. The real, public City of Sydney assessment page used as a separate source check is in Part 2.
