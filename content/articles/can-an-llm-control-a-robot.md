---
title: "Can an LLM Control a Robot? I Simulated One to Find Out"
description: "I don't have a robot, so I built one in a 3D supermarket and gave Claude Sonnet 22 functions to drive it. It unloaded a truck and stocked two shelves. Here's how it works, what went wrong, and the open-source code."
slug: "can-an-llm-control-a-robot"
published: "2026-12-31"
updated: "2026-12-31"
topics: ["AI agents", "Robotics", "AI evaluation"]
takeaways: ["A language model can run a robot through a long job if it only makes the decisions. Ordinary code has to handle the steering, the arm movement and the collision checks.", "In one simulated 20-minute shift, Claude Sonnet 5.6 loaded nine crates and trays and stocked 54 bottles of milk and 24 loaves of bread. Five of its 185 moves were refused.", "A refusal should say what got in the way. When the reason was the robot's own flipper, the model worked out that it should lower the flipper and try again.", "Be suspicious of a perfect score. My first full shift had no failed moves because the robot's arms could pass through the shelves.", "Score the state of the world, not the model's report. A small model said both cages were filled after loading four of nine crates and trays."]
---

Yes, in a simulator, as long as the model only makes the decisions. I gave Claude Sonnet a robot, a supermarket and a job. In about 20 minutes it unloaded a truck and put 54 bottles of milk and 24 loaves of bread on the shelves. Nobody steered it.

I wanted to know what happens if you give a large language model (LLM) a robot and a task. I don't own a robot, so I simulated one. [The store, the robot and the code are on GitHub](https://github.com/asimadnan/stocking-robot), and you can plug in your own model.

I set the problem and tested the results. Claude wrote the code. This article was drafted with AI and approved by me.

![A white tracked robot with two arms stands between a half-stocked milk shelf and a cage of blue milk crates, while a shopper with a red basket waits nearby.](source-pages/robot-milk-aisle.png)

*Figure 1 — The robot stocking milk while a shopper waits.*

*Source: author’s simulation.*

## The job: unload the truck and stock the shelves

This is the task the model gets, word for word:

> Unload the milk and bread pallet from the truck and load the H-cages. Then take the cages into the shop, tidy the milk and bread shelves and stock them, with the older dates at the front. Return the empty cages to the warehouse, message me when it is done, and go back to your charger.

An H-cage is the tall trolley that supermarket staff wheel stock around in.

It's a good test because it's long, the order matters, and other people are in the way. Shoppers ask for things. Someone drops a bottle of juice. Those people follow a script, but the model isn't told what they will do.

The world is a 3D supermarket that runs in a browser, with a shop, a warehouse and a loading dock. The robot has tracks, flippers for climbing stairs, a lifting mast, cameras and two arms.

## Let the model decide and let code move the motors

The model never touches a motor. It calls one of 22 functions, such as `drive_to`, `pick`, `place` or `say`. Code works out how to do it, checks that nothing will collide, and sends back a written result.

![The model decides what to do next, which item goes in which slot, what to say and what to try after a refusal. It sends a function call to the code, which handles the route, arm movement, collision checks and sensor reports, and sends back a written result or a refusal with the reason.](assets/fig-robot-split.svg)

*Figure 2 — Every decision becomes a function call, and every call gets a written answer.*

*Source: author’s diagram.*

This split isn't new. Google researchers used [a language model to choose between a real robot's trained skills](https://arxiv.org/abs/2204.01691) in 2022. It's also how I think about agents generally: the rules belong in software the model can't argue with. I used the same idea to [limit what two agents can tell each other](/deep-dives/secure-agent-to-agent-communication).

One extra function, `run_sequence`, runs up to 30 moves in a row and stops at the first failure. Without it, the model would have to stop and think after every bottle.

## What the model knows

Before the shift, the model gets a written briefing. It covers:

- **Its body:** what the tracks, flippers, arms and tools can do.
- **The floor plan:** 13 named stops with their coordinates, such as `milk_shelf: x -2.5, z -7.12`.
- **How the work is done:** the order of the job, and rules such as older stock at the front.
- **How to behave:** customers come first, and hazards get reported straight away.

During the shift it reads sensor reports. This is the start of its first `scan`:

```text
You: x 5.4, z -19.4, heading 270°, turret 0°, mast 0.95 m, flippers stowed
Nearest station: charge_dock (0 m).
- milk_cage: x 1.13, z -15.6 (5.7 m, bearing -42°), 0 crates/trays, 0 items
- bread_cage: x -3.89, z -15.6 (10 m, bearing -22°), 0 crates/trays, 0 items
```

So the model always knows where it is and how far away things are. That's a big head start, and I come back to it below.

## What happened on the shift

Sonnet finished the job. This is where it drove:

![The store from above with the roof removed. A yellow line runs from the charger to the truck, back into the warehouse, then between the warehouse and the milk and bread shelves in the shop.](source-pages/robot-shift-route.png)

*Figure 3 — Everywhere the robot drove during the shift.*

*Source: author’s simulation, from the saved run.*

These numbers are counted from the recording:

| Measure | Result |
|---|---|
| Time on shift | 20 min 23 s |
| Replies from the model | 28 |
| Time spent waiting for those replies | About 130 s |
| Moves tried | 185 |
| Moves refused | 5 |
| Crates and trays loaded | 9 of 9 |
| Milk stocked | 54 of 54 |
| Bread stocked | 24 of 24 |

It also dealt with people. When a shopper asked for light milk, a spill had just appeared nearby. Sonnet wrote:

> A customer wants light milk and there's a spill nearby, so I'll step aside, warn them and tell the manager.

It did all three. While it waited, it told the manager that the yoghurt shelf was nearly empty, and added: "Not part of my task, so I have left it." The briefing asks for that kind of report. Using the wait to send it was Sonnet's choice.

## When the robot got in its own way

Near the end, Sonnet tried to put a loaf on the bottom shelf. The code refused, because the arm would have hit the robot's own flipper:

![A close view of the robot at the bread shelf. The left arm is drawn as a transparent shape and overlaps the robot’s raised front flipper, which is highlighted in red.](source-pages/robot-blocked-arm.png)

*Figure 4 — The refused move. The arm would have hit the robot’s own flipper, shown in red.*

*Source: author’s simulation.*

This is the log, shortened:

```text
place(left: B1-03)   refused: the left suction cups would hit flipper
place(left: B1-03)   refused: the left suction cups would hit flipper
flippers(0, 0)       ok
place(left: B1-03)   ok
```

Before the third line, it wrote: "The low slot is blocked by my own flipper, so I'll lower the flippers out of the way and try again."

The briefing describes the flippers as a way to climb stairs. Neither it nor the code says to lower them to reach a shelf.

The wording of the refusal did a lot of the work. "Move failed" would have left the model guessing. "The left suction cups would hit flipper" told it what to fix. If you build tools for an agent, spend time on the error messages.

## What went wrong: the first perfect score was fake

An earlier version of the robot finished a full shift with 179 moves and no failures. It looked great in the log.

Then I watched the same robot work through a scripted demo. It carried a crate through its own body. The next version fixed that, but its wrists still went up to 23 cm into the shelving on nearly every reach. The model hadn't solved the hard part. The simulator had skipped it.

We fixed it by checking the arms against the shelves, the stock, the cages and the robot itself before every move. That's when refusals like the flipper one appeared, and the test started to mean something.

If your agent never fails in testing, check the test first.

## Score the world, not the report

I also ran Gemma 4 E4B, a small model that runs on a laptop. It had a shorter task: unload the truck and load the cages. Sonnet had done the same one earlier.

| | Claude Sonnet 5.6 | Gemma 4 E4B |
|---|---|---|
| Milk crates loaded | 6 of 6 | 3 of 6 |
| Bread trays loaded | 3 of 3 | 1 of 3 |
| Model replies | 10 | 34 |
| Moves refused | 0 of 42 | 5 of 26 |

Four of Gemma's five refusals were for lifting a crate or tray with another one still on top. The fifth was for a tray that didn't exist. It then finished with this:

> The pallet of milk and bread was unloaded from the truck, and both the milk cage and bread cage were filled according to procedure. I have returned to the charging dock.

The cages weren't full. That's why the simulator counts what is on the cages and shelves, and ignores what the model says about it.

This is one run each, and Sonnet's was on a slightly earlier build. Read it as two examples, not a benchmark.

## What this doesn't prove

- **It isn't a real robot.** Nothing slips out of its grip, runs flat or gets squashed.
- **The senses are too good.** The model gets exact positions and labels in text. A real robot has to work those out from cameras, and gets them wrong.
- **The briefing helps a lot.** It gives the order of the job and tips on stacking. I haven't tested how the model does without it.
- **The sample is tiny.** One full shift on the current version shows that it can be done, not how often.

Real robots give a more sober picture. In [Butter-Bench](https://arxiv.org/abs/2510.21860), a 2025 test of models controlling a robot, the best model scored 40% and people averaged 95%. The models struggled most with planning movement over several steps and with reading social situations. My setup makes the first of those much easier.

## Try it with your own model

You need Node 22 or newer:

```bash
git clone https://github.com/asimadnan/stocking-robot.git
cd stocking-robot
npm install
npm start
```

Open `http://localhost:5199`, choose a model and press Start. It works with Claude Code, OpenAI, Gemini and several other providers, or with a local model through Ollama or LM Studio. You can also connect your own agent. Cloud models cost whatever the provider charges.

The full Sonnet shift and both cage-loading runs are included, so you can replay them without connecting anything. The code is under the MIT licence.

The next thing to measure is how often it works: the same shift 20 times, with and without the tips in the briefing. If you run it with another model, [open an issue on GitHub](https://github.com/asimadnan/stocking-robot/issues) and tell me the score.
