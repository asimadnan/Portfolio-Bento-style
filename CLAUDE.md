# asimadnan.com

Portfolio, technical writing and consulting site for Asim Adnan Eijaz, a senior applied AI engineer in Sydney. Next.js App Router, Tailwind, deployed on Vercel.

The site has two jobs:

1. **Get cited for AI engineering**, in search engines and AI assistants, by publishing useful first-hand articles.
2. **Win consulting clients.** The offer is on `/services`.

## Commands

- `pnpm dev`: local server
- `pnpm build`: also validates every article's frontmatter
- `pnpm exec tsc --noEmit` and `pnpm lint`: run both, because the build skips type errors

## The consulting offer

- **Who:** companies of 10–50 people without an in-house AI team.
- **What:** an AI team on retainer that takes use cases to production.
- **How:** discovery session → shortlist of high-value use cases → client chooses one → build it to production → continue on retainer.

Name Asim's employer only in the homepage About section, never beside the offer, and never imply that the employer endorses the consulting.

The steps live in `lib/consulting.ts` and appear on the homepage and `/services`. Keep wording consistent across pages. Do not add prices, timelines, guarantees, client names, results or team size unless Asim supplies them.

## Where things live

| What | Where |
|---|---|
| Standalone articles | `content/articles/<slug>.md` → `/deep-dives/<slug>` |
| NSW series | `content/nsw/NN-the-<slug>.md` → `/deep-dives/nsw-approval-agent/<slug>` |
| Frontmatter parsing and validation | `lib/articles.ts` |
| Article page, metadata and schema | `app/deep-dives/article-page.tsx` |
| Name, bio, profile links | `lib/site.ts` |
| Case studies | `data/case-studies.json` |

Adding a standalone Markdown file is enough to publish it: the page, listing, sitemap entry, social image and structured data are generated. A new multi-part series needs its own route, so copy how the NSW series is wired and add it to `allArticles`.

Do not change a published slug. If one must change, add a permanent redirect in `next.config.mjs`.

## Writing an article

### Before drafting

Settle these first, and ask Asim for anything missing:

- The one question the article answers, phrased the way an engineer or business owner would ask it.
- The first-hand material: what Asim built, what broke, what he measured, what he would do differently.
- The reader: an engineer, or someone running a 10–50 person company.

If there is no first-hand material, ask for it. Never invent experience, clients, metrics, quotes or test results. Label synthetic examples and illustrative outputs as such.

### Frontmatter

Each value is JSON on a single line. All fields are required, except the series ones.

```yaml
---
title: "How to Evaluate a Multi-Agent System Before Production"
description: "One or two sentences that answer the question and name the topic."
slug: "evaluate-multi-agent-system"
published: "2027-01-15"
updated: "2027-01-15"
topics: ["AI evaluation", "Multi-agent systems"]
takeaways: ["First complete, standalone point.", "Second point.", "Third point."]
---
```

- **title:** names the topic in words people search for. It must make sense without the series name. The page adds the author name.
- **published:** the real publication date. Never change it afterwards.
- **updated:** change only when the content materially changes, not for typos or styling.
- **topics:** 1–5. Reuse existing topic names where they fit.
- **takeaways:** 3–5 points, each understandable when quoted alone and supported by the article body.

Series articles also set `series`, `part` and `partTitle`.

### Structure

The page already renders the H1, byline, dates, reading time, takeaways, author bio and consulting call to action. Do not repeat them in the Markdown.

1. **Answer first.** The opening two or three sentences answer the title's question directly.
2. **The problem**, with a concrete example.
3. **The approach**, one step per `##` section. Headings should say what the section covers, and each section should make sense if read alone.
4. **What went wrong or what it costs.** Include trade-offs and when not to use the approach.
5. **How to check it works:** tests, metrics or rollout.
6. **Sources**, when outside facts are used. Link primary sources next to the claim they support.

Start body headings at `##`. Prefer 1,200–2,500 words, and split a longer piece if it answers more than one question. Link to at least one related article or case study where it helps the reader.

### Voice

- First person, plain and direct, in Australian English.
- Explain jargon and expand acronyms on first use.
- Be specific: numbers, file names, inputs and outputs, failure cases.
- No hype, filler introductions, keyword stuffing or generic AI background.
- Mention consulting only if the topic calls for it. The page already has a call to action.

### Figures

NSW diagrams are SVG files in `content/nsw/assets/`, inlined into the page. For a standalone article, use `content/articles/assets/`. PNG source pages go in `public/deep-dives/source-pages/`.

Use exactly this format, including the blank lines, or the figure will not render properly:

```md
![Alt text describing what the figure shows.](assets/fig-name.svg)

*Figure 1 — What the reader should notice.*

*Source: author’s diagram.*
```

SVGs need a numeric `width` attribute, IDs that are unique across the page (`f11-`, `f12-` and so on), and must be readable in light and dark mode. Do not use LaTeX, because it is not rendered. Write `→` rather than `$\rightarrow$`.

### Rights and privacy

- Only reproduce third-party pages, images or tables when the licence permits it on a site that promotes paid services. "Non-commercial" licences may not. Otherwise link to the original and describe it.
- Never publish confidential employer or client information. Remove personal details from real documents.
- Keep notes to the author out of the Markdown. Everything in the file is public.

### Before publishing

- Check every claim against its source or with Asim.
- Run `pnpm build`, `pnpm exec tsc --noEmit` and `pnpm lint`.
- Look at the page on desktop and mobile, in light and dark mode.
- Do not commit, push or post anywhere unless Asim asks.

## Cross-posting

The site always publishes first and holds the full version.

1. **Site:** publish, then request indexing in Google Search Console and Bing Webmaster Tools.
2. **LinkedIn, days 2–7:** write a new 800–1,200 word article about one idea from the original, plus two or three posts of 200–300 words. Do not paste the full article. Each must be useful without a click, and link to the original.
3. **Medium, days 7–14, once the original is indexed:** use **Import a story** with the site URL. Keep the title identical, because the homepage uses it to hide duplicates from the Medium feed. Check that the canonical link points to the site and that figures and code survived.

Save LinkedIn drafts in `drafts/linkedin/<slug>.md`. Never save them under `content/`, which is published.
