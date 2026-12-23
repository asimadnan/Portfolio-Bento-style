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

- **Who:** companies of 10–50 people, in any industry, that want to put AI to use.
- **What:** AI agents that save time or bring in money, anywhere in the business: sales, marketing, customers, finance, operations, research, creative or something nobody has tried.
- **Promise:** "AI that pays for itself." Return on investment is the test for every build. The target is 2–5 times what the client puts in. Always call it a target or aim, never a guarantee.
- **How:** free first call → do the sums → build the agent → count what came back → next job, or stop.

Do not use "AI team on retainer"; Asim dropped it. Ongoing work is fine to mention, but it is not the headline.

Name Asim's employer only in the homepage About section, never beside the offer, and never imply that the employer endorses the consulting.

The steps and the job-board ideas live in `lib/consulting.ts` and appear on the homepage and `/services`. The ideas are possibilities, not past work, and the page says so. Keep wording consistent across pages. The first call is free, and buttons say "Book a free call". The booking link is `bookingHref` in `lib/site.ts`. Do not add prices, timelines, guarantees, client names, results or team size unless Asim supplies them.

## Where things live

| What | Where |
|---|---|
| Standalone articles | `content/articles/<slug>.md` → `/deep-dives/<slug>` |
| NSW series | `content/nsw/NN-the-<slug>.md` → `/deep-dives/nsw-approval-agent/<slug>` |
| Frontmatter parsing and validation | `lib/articles.ts` |
| Article page, metadata and schema | `app/deep-dives/article-page.tsx` |
| Name, bio, profile and booking links | `lib/site.ts` |
| Case studies | `data/case-studies.json` |
| Medium articles | Medium's feed, plus `data/medium.json` → `/deep-dives#medium` |

Adding a standalone Markdown file is enough to publish it: the page, listing, sitemap entry, social image and structured data are generated. A new multi-part series needs its own route, so copy how the NSW series is wired and add it to `allArticles`.

`/deep-dives` lists everything: articles on this site first, then Medium. Medium articles arrive by themselves within about six hours, but its feed only holds the latest ten, so add each new Medium-only article to `data/medium.json` to keep it listed.

Do not change a published slug. If one must change, add a permanent redirect in `next.config.mjs`.

## Design

The idea: **I teach AI to do real work.** The site's character is a sulphur-crested cockatoo: a clever, cheeky Sydney local. It opens the homepage, its eye swallows the visitor's busywork, and it flies across the footer in dots.

- **Styles:** `app/site.css` (shared and inner pages), `app/home.css` (homepage, footer, services opening), `app/cockatoo.css` (the bird). Components are in `components/site/`.
- **Tab icon:** a simplified cockatoo head in `app/icon.svg`, `app/favicon.ico` and `app/apple-icon.png`. Update all three together.
- **Colour:** paper, ink and cockatoo yellow lead. Sky blue, deep blue and orange support. Use flat colour, with dark text on yellow, orange and sky.
- **Type:** wide sans (Mona Sans) for statements. Serif (Instrument Serif) for large, elegant headings and people talking; never below about 24px. Pen is for sticky notes only.
- **Copy:** short, plain and a little cheeky. Never explain the joke.
- **Hero:** stickers live in `components/site/stickers.tsx` and must be true or plainly generic. The intro runs once per visit and can be skipped.
- **Case studies:** keep them in the work section. Do not use one in the homepage story.
- **No photos of Asim** anywhere on the site.
- **Drawings:** each case study has an animated SVG in `components/site/scenes.tsx`. A new case study needs a drawing and an entry in `workCopy`. Do not use stock AI imagery or company logos.
- **Motion:** everything must be readable without JavaScript and with reduced motion on.
- **Theme:** the homepage has fixed colours. Other pages follow light or dark through `--bg` and `--ink`.

`/netflix` is an older, separate experiment with its own styles.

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

Series articles also set `series`, `part` and `partTitle`. Once an article is on Medium, add `medium: "<post id>"` (the last part of its Medium URL) so the site doesn't list it twice.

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
- Never publish confidential employer or client information. Remove personal details from real documents. Describe client work without naming the client, their industry or their role, unless Asim confirms it is fine.
- This repository is public, including its history. Never commit secrets, drafts, private notes or personal contact details.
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
3. **Medium, days 7–14, once the original is indexed:** use **Import a story** with the site URL. Then add the `medium` post id to the frontmatter. Check that the canonical link points to the site and that figures and code survived.

Save LinkedIn drafts in `drafts/linkedin/<slug>.md`. That folder is ignored by Git, so drafts stay private. Never save them under `content/`, which is published.
