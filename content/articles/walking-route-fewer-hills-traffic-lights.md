---
title: "How to Find a Walking Route With Fewer Hills and Traffic Lights"
description: "I built a free web app that finds round-trip walks, stroller walks and rides in NSW with fewer road crossings and less climbing. Here's how it works, what I measured in five Sydney suburbs, and what went wrong."
slug: "walking-route-fewer-hills-traffic-lights"
published: "2026-12-31"
updated: "2026-12-31"
topics: ["Route planning", "Geospatial data"]
takeaways: ["To find a pleasant walk, give every crossing, climb and busy road a cost in metres, then search for the round trip with the lowest total.", "In five Sydney suburbs, turning the priorities on cut road crossings on the top 5 km walk from between 7 and 31 down to between 0 and 5.", "Fewer crossings usually means walking back along part of the same path. In the test, that was about 2 km of each 5 km walk.", "A walking map needs to know which side of the road you are on. If a junction is one point, turning a corner and crossing the street look the same.", "Check elevation data against a second source. Of 593 Sydney map tiles checked for this app, 102 had errors that needed correcting."]
---

Give every road crossing, hill and busy street a cost, then look for the round trip with the lowest total. I built a free web app that does this for New South Wales. In Newtown, a 5 km walk that ignored those things crossed 31 roads. The app's top pick crossed 2.

Sydney is hilly, and sometimes I just want to go for a walk without climbing much or stopping at a lot of traffic lights. Directions apps answer a different question: the quickest way from A to B. I wanted to finish where I started, and I cared more about the walk than the time.

**[Try it here: roundabout-nsw.vercel.app](https://roundabout-nsw.vercel.app).** There's nothing to install and no account. [The code is on GitHub](https://github.com/asimadnan/roundabout-nsw).

I set the problem and the priorities. Claude wrote the code. This article was drafted with AI and approved by me.

![The app showing a 4.8 km walk from Bondi Beach drawn in red along the beachfront on a 3D map. A panel lists 0 road crossings, 35 m of climb, a height chart and a steepest stretch of 10%.](source-pages/roundabout-bondi-flat-route.png)

*Figure 1 — A 5 km walk from Bondi Beach with hills set to Top: no road crossings and 35 m of climb.*

*Source: author’s app. Map data © OpenStreetMap contributors.*

## What you do in the app

1. Search for your suburb and click where you want to start.
2. Choose walking, stroller or cycling, and a distance.
3. Set five sliders: road crossings, traffic lights, hills, quiet paths, and how much you mind coming back the same way.

You get up to three routes on a 3D map. Each one shows its crossings, climb, steepest stretch and stairs, so you can see what you're trading.

The sliders matter because nobody can avoid everything. A flat route might follow a busy road. A quiet one might go over a hill.

## Put a price on everything you want to avoid

The app compares unlike things by turning them all into metres. A metre of quiet path costs 1. Everything unpleasant costs extra.

These are some of the prices when you walk with the default sliders:

| What you'd do | Cost |
|---|---|
| Walk 1 m on a good path | 1 |
| Go up or down 1 m | 7 |
| Cross a suburban street with no marked crossing | 1,120 |
| Cross at traffic lights | 3,000 |
| Cross a highway or primary road with no lights or marked crossing | Not allowed |

The numbers are judgement calls, not science. They come from my order of priorities: crossings first, then hills. Moving a slider multiplies the matching price.

The last row never moves. No slider setting will send you across a road mapped as a highway or primary road unless there are lights, a marked crossing, or a bridge or underpass.

## Teach the map which side of the road you're on

This is the part that makes the crossing count mean something.

Street maps usually store a junction as one point where lines meet. That's fine for a car. On foot, turning left at the corner and crossing to the other side are very different, and a single point can't tell them apart.

So the app splits each junction into its corners, and treats the two sides of a street as separate paths. Walking around a block is zero crossings. Changing sides is one.

![On the left, a junction drawn as one point where turning a corner and crossing the road look the same. On the right, the same junction with four separate corners. Turning around one corner is free and moving between corners is a crossing with a cost.](assets/fig-street-corners.svg)

*Figure 2 — With separate corners, the app can count crossings properly.*

*Source: author’s diagram.*

Cycling works differently, because a bike is part of the traffic. There, the cost sits on the turns: a left turn is free, and a right turn across traffic isn't.

## Find the cheapest way around

With a price on everything, the search has two stages.

**First, find good starting points.** [Dijkstra's algorithm](https://doi.org/10.1007/BF01386390), published in 1959, finds the cheapest path from one place to everywhere else on a network. The app walks out to a point, then runs the algorithm twice: once from that point, and once back from home. Adding the two together prices every possible turning point at once.

**Then, keep improving them.** The app takes a good route, cuts out a random stretch and finds the cheapest replacement. It does that about 700 times. In one Bondi search it compared 1,688 routes, and the best cost fell from 18,003 to 10,032.

It then shows three that are clearly different from each other, including a true loop if there's one to be found.

All of this runs in your browser. In my tests the search itself took 4 to 6 seconds. The first search in a new area takes longer, about 20 seconds when I timed it, because it has to download the map.

## What changed in five suburbs

To check that the priorities do something, I ran a 5 km walk twice from each of five starting points. The first run had crossings, lights, hills and quiet paths switched off. The second used the defaults. These are the top routes, which came out between 4.7 and 5 km:

| Start | Road crossings, off → on | Climb, off → on | Path walked twice, off → on |
|---|---|---|---|
| Bondi Beach | 21 → 0 | 91 m → 52 m | 0 → 2.1 km |
| Manly | 13 → 0 | 73 m → 11 m | 0 → 1.8 km |
| Marrickville | 27 → 5 | 84 m → 50 m | 0 → 1.8 km |
| Newtown | 31 → 2 | 72 m → 51 m | 0 → 1.8 km |
| Parramatta | 7 → 4 | 45 m → 21 m | 0.1 → 2.0 km |

The last column is the catch. The easiest way to avoid crossing roads is to find a good path and come back along part of it. If you'd rather see something new on the way home, turn up the last slider and accept more crossings.

Two more things to know when you read the table:

- "Off" is a route from someone who doesn't care about any of this. It isn't what you'd pick yourself, so the real saving over your usual walk is probably smaller.
- Laneways and car park entries are counted separately. The Marrickville route still passes nine of them.

![Two maps of the same area with the same starting point at Bondi Beach. On the left, a blue loop through the streets is marked with 21 road crossings. On the right, a red route stays along the beachfront with no crossings.](source-pages/walking-route-before-after.png)

*Figure 3 — The same start and distance in Bondi, with the priorities off and on.*

*Source: author’s analysis. Map data © OpenStreetMap contributors.*

## Pushing a stroller

Stroller mode leaves out stairs, stiles, narrow gates, sand and rough tracks. It also avoids streets that are marked as having no footpath, and adds a cost for anything steeper than 6%.

From the same Bondi start, with hills set to Top, the best walking route still had 47 m of stairs and a 10% slope. The best stroller route had no mapped stairs, and its steepest stretch was 5%.

"Mapped" is the important word. If nobody has added a set of steps to the map, the app doesn't know about them.

## What went wrong

### It took me too literally

I asked for "no repeated loops". The first version took that to mean never using the same path twice, so it threw away every walk that went out and came back the same way.

That's not what I meant. Walking 1 km out and 1 km back is fine. Doing the same circuit three times to make up the distance isn't. Once that was clear, the app got better, because those routes often have the fewest crossings. It was a small version of [the problem with asking people for their rules](/deep-dives/interview-business-expert-ai-agent): the short answer leaves out what they really mean.

### It found a loophole

The app is paid to avoid crossings, so it found a way to cheat. It walked to the end of a dead-end street, stepped around the tip and came back on the other side, and counted no crossing.

You've still crossed the road. It only showed up when the routes were compared with the raw map. Changing sides at the end of a street now counts.

### The hills were wrong

Free elevation data for Newtown was more than 5 m out, and parts of the inner city were out by up to about 15 m. On a walk with 50 m of climbing, that ruins the answer.

The fix was to check it against two other sources, including the state government's own height model. Of the 593 tiles checked across Sydney, 102 needed correcting. The corrections now ship with the app.

## What it can't tell you

- **The map has gaps.** Many suburban footpaths aren't recorded. On the Marrickville route, 38% had no confirmed footpath. The app shows that figure for each route.
- **It doesn't know about today.** Roadworks, floods and a closed gate won't show up.
- **The numbers come from a map.** Treat a route as a good suggestion, and use your eyes when you cross.
- **It only covers New South Wales.** I tested it in Sydney. I haven't tested regional areas.

## Try it from your place

[Open the app](https://roundabout-nsw.vercel.app), search for your suburb and pick a distance. Start with the default sliders, then move one at a time and see what changes.

It's built on open data: paths and roads from [OpenStreetMap](https://www.openstreetmap.org/copyright), suburbs and aerial photos from NSW Spatial Services, and heights from [Mapterhorn](https://mapterhorn.com/). If a footpath or a set of stairs near you is missing, you can add it to OpenStreetMap, and routes will get better for everyone who uses the map.

If it gives you a bad route, [open an issue on GitHub](https://github.com/asimadnan/roundabout-nsw/issues) with your suburb and distance. Those are the most useful ones to fix.
