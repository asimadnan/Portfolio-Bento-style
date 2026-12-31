---
title: "How to Interview a Business Expert Before You Build an AI Agent"
description: "How to understand someone's work in an industry you don't know: prepare for the first meeting, watch them do the job, find the problems nobody mentioned and choose one worth solving. Comes with two skills for your AI agent."
slug: "interview-business-expert-ai-agent"
published: "2026-12-31"
updated: "2026-12-31"
topics: ["AI agents", "Requirements discovery", "Human in the loop"]
medium: "065cd4c78162"
takeaways: ["Before the meeting, write down how you think the expert's work goes and ask them to correct it. A wrong draft is easier to fix than a blank page.", "Watch the work as well as asking about it. People leave out the steps they no longer notice, and those can be the most valuable to fix.", "The request that sets up the meeting usually names a solution. Use the meeting and the visit to find the problem.", "List every problem you find, then check how big each one is, whether it needs AI and whether you can buy the answer.", "Agree what good enough means before you build, with a separate number for each kind of mistake."]
---

To interview a business expert before you build an AI agent, bring a rough guess at how their work goes and ask them to correct it. Then sit beside them and watch them do it. What they tell you is one problem. What you see will usually give you several more, and one of those may be the one worth solving.

This is my guide to doing that in an industry you know nothing about. It covers how to prepare, what to ask, how to watch someone work, and how to choose what to build. I work through one example from start to finish. The company and all its numbers are invented.

Some engineers do this for a living. OpenAI and Anthropic call them forward deployed engineers: they work inside a customer's business and build with the people there.

I know most people won't read the whole thing. They'll ask their AI agent to help them prepare. So I've also put the main lessons into [two skills you can give your agent](#section-8) before you ask it for help. They're at the end. The guide explains why they do what they do.

This article and the skills were drafted with the help of AI and approved by me.

## The example: a distributor that keeps running out of stock

**Who got in touch.** The operations director of a distributor in Sydney. It has 250 people and two warehouses. It buys about 9,000 kitchen and homeware products from 600 suppliers, many of them overseas, and sells them to shops, hotels and restaurants.

**What they asked for.** One short email:

> We want AI to forecast demand so we stop running out of things. Can you sit down with our purchasing manager and work out what you need?

**Who we're meeting.** The purchasing manager, for 45 minutes. They lead a team of eight purchasing officers: staff who order stock from suppliers on the company's behalf. Each one looks after about 75 suppliers and decides what to order, how much and when.

**What we know, and what we don't:**

| We know | We don't know |
|---|---|
| They run out of stock | Which products, how often, or why |
| The director wants a forecast | Whether they already have one |
| Eight purchasing officers do the ordering | How they decide, and what fills their day |
| The director set up the meeting | What the purchasing team thinks of the idea |

Look at the email again. It has a problem in it, "we run out of things", and a solution, "AI to forecast demand". The director has assumed that bad forecasts cause the problem. They might. But you can also run out because a supplier is late, the stock count is wrong or someone ordered too late, and a forecast fixes none of those.

So our job is to find out **why they run out**.

## Before the meeting

### Step 1: Ask what should change

Send the director one question: "If this worked, what would be different, and which number would show it?"

Here the answer is: "We'd stop running out of our best sellers." That's something you can count. "We'd have an AI forecast" isn't.

### Step 2: Write down your guess at their work

Spend an hour reading about the trade, then write how you think a purchasing officer's work goes. Half a page is enough:

> **My guess at your Monday. Please fix it.**
>
> 1. You open the stock system and look at what's running low.
> 2. It suggests what to order and when.
> 3. You change some of the quantities. *Why? My guess is big customers.*
> 4. Someone approves the order. *Who? Is there a limit?*
> 5. You send it to the supplier.
> 6. If it's going to be late, you find out. *How? I have no idea.*

"How does ordering work?" is a hard question to answer. "What's wrong with this?" is an easy one.

Say clearly that it's a guess, and leave it rough. If it looks finished, a polite person may just nod.

### Step 3: Choose your questions

Ask what happened, not what usually happens or what they'd like. The usability researcher Jakob Nielsen warns that people [misremember what they did and make it sound more logical than it was](https://www.nngroup.com/articles/interviewing-users/). He suggests asking about specific incidents.

| Ask | Why you're asking |
|---|---|
| "Take me through the last order you placed, from the start." | To see the real steps |
| "What do you keep in your own spreadsheet?" | To find what no system has |
| "When did the system tell you one thing and you did another?" | To find what only they know |
| "Last time someone was away, what went wrong?" | To see what depends on one person |
| "What must never happen?" | To know what the software must never do |
| "Who here would give me a different answer about what a good order looks like?" | To find out whether there is a right answer yet |
| "Can I sit with someone while they do this?" | Because the rest of this guide depends on it |

Leave out "How could AI help you?" and "Would you use this?" The first asks them to do your job. The second gets you a polite yes.

### Step 4: Plan the 45 minutes

| Minutes | What to do |
|---|---|
| 0–5 | Say why you're there, that you're new to this work, and that nothing has been decided |
| 5–15 | Show your guess and let them correct it |
| 15–30 | Go through the last real order on their screen |
| 30–40 | Ask the harder questions, ending with who would disagree |
| 40–45 | Repeat back what you heard, ask what you got wrong, and book the visit |

If you only get 20 minutes, keep the last real order, the disagreement question and the visit. Send your guess by email beforehand.

They may think you're there to replace them. Don't promise that you're not, because it isn't your decision. Say what you know: "I've been asked to look at why things run out. I don't know yet what the answer is."

## In the meeting: listen for clues

Here's what the purchasing manager says, and what I'd take from each answer.

**1. "We've got a forecast in the stock system. It's pretty good, honestly."**

They already have the thing we were asked to build, and the person in charge of using it is happy with it.

**2. "The system says 30 days for our ceramics supplier. It's more like 45."**

The system expects deliveries 15 days too early. The team knows, and corrects it in their heads. Anyone who doesn't know orders too late.

**3. "When one of the purchasing officers was off in August, we ran out of dinner sets. The supplier had told us they'd be late. We just didn't see it."**

Now we have a real case of running out, and it wasn't the forecast. The warning arrived, and nobody acted on it. Ask where it arrived.

**4. "We'd buy six weeks of stock. Sales would buy three months. Depends who the director spoke to last."**

Two teams want different things, so there's no correct answer to build towards yet. I'd settle it with examples: put both in a room with five real products and agree an answer for each, with a reason. If they can't agree, someone with the authority decides, and that isn't you.

At the end we ask what else takes up the purchasing officers' time. "Just the usual. Emails and that."

That's easy to skip past. Write it down.

You now have a theory: orders arrive late, and the news doesn't reach the right person. But it comes from someone who manages the work, not someone who does it all day. So go and watch.

## Watch the work: sit with a purchasing officer for a morning

An interview gets you the version of the job that people remember. It leaves out the steps they no longer notice.

Researchers call this kind of visit [contextual inquiry](https://www.nngroup.com/articles/contextual-inquiry/). You act like an apprentice: you watch someone who knows the job, and ask about it as they go. That page has a good example. Three specialists described the same task in interviews. The researcher then watched some of them do it, and found several steps that nobody had mentioned.

### Set it up

- **Choose a normal day.** Ordering happens on Mondays, so go on a Monday. A demonstration on a quiet Thursday isn't the job.
- **Ask the purchasing officer, not only their boss.** Tell them what you'll write down and who will see it. Let them send you away at any time.
- **Keep it short.** Ideally, stay for two to three hours. That's long enough to see the real work, and watching closely is tiring.
- **Say you'll interrupt a little.** "Please work as you normally would. I'll ask about things as they come up. If it's a bad moment, tell me to wait."
- **Look after private information.** Customer details and other people's emails will be on the screen. Don't take photos or copies without permission.

### Know what to look for

| Watch for | What it can tell you |
|---|---|
| What they open first | Where the day really starts |
| Typing something from one screen into another | Two systems that don't talk to each other |
| A sticky note, notebook or private sheet | Something the system doesn't know |
| Phone calls and people at the desk | Who else is waiting for this information |
| Things they skip or leave for later | Work that's falling through the gaps |
| A sigh, a joke or "ignore this bit" | A problem they've stopped reporting |

Write down the time, what you saw and what they said. Keep your own ideas in a separate column, so you don't mix up what happened with what you think it means.

### What the morning looks like

| Time | What we see |
|---|---|
| 8:00 | The purchasing officer opens their email, not the stock system. There are 94 new messages since Friday. |
| 8:10 | They read the big suppliers first. "You get to know who matters." |
| 8:25 | A supplier is running two weeks late. It's in the third paragraph of an email called "Re: Re: invoice". They find the order and change the date by hand, across four screens. |
| 8:40 | Sales rings: "Where's the hotel's order?" They search their email to find out. This happens three more times before 10. |
| 9:15 | A supplier confirms an order with a 40-line attachment. They check it line by line. One price has changed. |
| 9:50 | They look at a private sheet. The ceramics supplier's dates are when the goods leave the port, about 24 days before they arrive. |
| 10:25 | They start ordering, which is what we came to see. It takes 35 minutes. |
| 11:00 | 31 emails are still unread. "I'll get to them." |

We came to watch ordering. It took 35 minutes out of three hours. Most of the morning went on email.

Nobody hid this from us. They'd told us: "Emails and that." It's so normal that nobody thought of it as a problem.

### Ask about what you saw

Save the longer questions for the end, and point at real moments:

- "You left 31 emails. What happens to those?"
- "How did you know that date was when it leaves the port?"
- "What would have happened to that late order if you'd been away?"
- "Is this a normal Monday?"

The third answer explains August. Each supplier emails the one purchasing officer who looks after them. When that person is away, the emails wait.

Then sit with a second purchasing officer. One person's morning might just be their way of working. If two people with different suppliers both spend it in their inbox, it's probably the job.

OpenAI describes engineers who had never worked with computer chips [joining a chip maker's testing team](https://openai.com/index/forward-deployed-engineering-means/) and studying chip design in their spare time. You may only get a couple of mornings, but the idea is the same.

## Decide what's worth solving

### List everything you found

We walked in with one request. We walked out with five problems, and the director hadn't mentioned any of them:

| Problem | How we found it | Possible fix | AI? |
|---|---|---|---|
| The system has the wrong delivery times | Meeting | Correct them from past orders | No |
| News of late orders gets stuck in email | Watching | Read each email and update the order | **Yes** |
| Order confirmations are checked line by line | Watching | Read the attachment, then compare it using ordinary code | Partly |
| Sales keeps ringing to ask where orders are | Watching | Let sales see the dates, once they're right | No |
| Purchasing and sales want different stock levels | Meeting | Agree it using real products | No |

A forecast isn't on the list. They have one, and it works.

### Check how big the problem is

What you've seen so far is a couple of mornings. Before you suggest anything, check it against records:

- **Is it causing the shortages?** Take the last 20 times they ran out and look for a warning. Say that in 11 of them, the supplier had emailed before the stock ran out.
- **How much time does it take?** Ask all eight purchasing officers, and count the emails in their inboxes. Say it comes to two hours a day each.

Then do the sum:

> 8 purchasing officers × 2 hours × 5 days = **80 hours a week**, the same as two full-time people.
>
> At $60 an hour over 48 weeks, that's about **$230,000 a year**. If an agent saved half of it, that's $115,000, before counting any shortages it prevents.

These numbers are made up, but the questions aren't. If the sum had come to two hours a week, I'd have stopped here and suggested a shared inbox.

So this is the one to solve. It's behind more than half of the shortages, which is what the director asked about. It takes up a quarter of every purchasing officer's day. And it needs something that can read, because 600 suppliers write in their own ways. Rules and templates won't cope with that.

### Check whether you can buy it

If a problem is this common, someone may already sell the answer. Microsoft says that dealing with suppliers takes up [a large part of a purchasing team's day](https://learn.microsoft.com/en-us/dynamics365/supply-chain/procurement/procurement-agent-supplier-com-overview), and that much of it happens by email even in companies with automated ordering. It has an agent in preview that reads those emails and suggests changes to orders.

If the company already uses that system, try it first. What you learned from watching tells you what to check. For example, Microsoft's page says the agent can't yet split one order line into several deliveries. If half of your suppliers send orders in parts, that matters.

If nothing fits, you now know what to build: **an agent that reads each supplier email, works out whether an order is late, and shows the purchasing officer the new date to approve.** Correct the delivery times in the system first, because that's cheap and needs no AI.

## Before you build: agree what "good enough" means

Take the idea back to the purchasing manager and their team. Someone will probably say it should be "95% accurate". That sounds clear, but it doesn't say which mistakes make up the other 5%.

Ask which mistake is worse. A purchasing officer tells us: "If it says something's late and it isn't, that's a minute of my time. If it misses one, we run out." So agree a number for each kind:

| What could go wrong | What it costs | Pass mark |
|---|---|---|
| It misses a delay | They run out, like in August | None missed in the test |
| It gets the new date wrong | They order at the wrong time | At least 95% right |
| It guesses when the email is unclear | A guess gets treated as a fact | Always asks |
| It raises a false alarm | A minute of the purchasing officer's time | No more than 1 in 10 |

The people who live with the mistakes choose the numbers. You can suggest a starting point.

Then collect real past emails and have the purchasing officers write the correct answer for each one. This is often called golden data. Anthropic suggests [20 to 50 cases taken from real failures](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) as a good start. Include plenty where nothing is late, or an agent that always says "late" will look perfect.

Split them into two groups, like the training set and test set in traditional machine learning. Use one group while you build and improve the agent. Keep the other aside to check it at the end, on emails it hasn't been adjusted to fit.

## What could go wrong, and how to fix it

By now you've watched the work, so you can see many of the problems coming:

| What could go wrong | What I'd do |
|---|---|
| It misses a delay buried in a long email | Collect emails like this for the test. Have a person check a sample of the ones it marks "no change". |
| It misreads a date, such as when goods leave the port and when they arrive | Turn the team's private notes into shared notes for each supplier, with their permission. If a date can be read two ways, ask. |
| It updates the wrong order | Only match on an order number. If there isn't one, ask. |
| Half of the order is coming now and half later | Agree with the team what counts as late before you build. |
| People stop checking and approve everything | Show the sentence it relied on beside each change. |
| Someone sends a fake supplier email | Only read from known addresses, and never let the agent change bank details or make payments. |
| The date gets updated and nobody acts on it | Decide who gets told about a late order, and what they do next. |

Start with the purchasing officer approving every change. I've written about [designing that kind of human sign-off](/deep-dives/nsw-approval-agent/decision-engine) in another project. For the first few weeks, let the team read their emails as usual and compare what they found with what the agent found.

Every correction they make goes back into the supplier notes and the test. Then go and sit with them again. The new way of working will have problems of its own, and they may not think to mention them.

Last, go back to the director's number: are they still running out of best sellers? If that hasn't changed, the agent may work perfectly and still be solving the wrong problem.

## Give this to your agent

A skill is a short file of instructions that an AI agent reads before it starts a task. There are two:

- **[prepare-business-interview](https://github.com/asimadnan/ai-engineering-skills/tree/main/plugins/discovery/skills/prepare-business-interview)**, before the meeting. It writes the guess for them to correct, the questions, a timed plan and a one-page card to take with you.
- **[settle-what-good-looks-like](https://github.com/asimadnan/ai-engineering-skills/tree/main/plugins/discovery/skills/settle-what-good-looks-like)**, after it. It finds where people disagree, plans the session to settle it, and sets the pass marks.

Neither one plans the morning of watching. For that, use the [section on watching the work](#section-4).

In Claude Code, copy the skill's folder into `.claude/skills/` in your project. With another agent, you can paste the contents of `SKILL.md` into the chat. Then tell it about your meeting:

> I have 45 minutes on Thursday with the purchasing manager of a homewares distributor. The operations director wants AI to forecast demand. I've never worked in distribution. Prepare me.

## Conclusion

The director asked for a forecast. The real problem was in an inbox, and the people doing the work had stopped noticing it. We only found it because we asked what happened, sat down and watched. You don't need to know an industry before you walk in, but you do need to be curious, and to let the people who do the job correct you. Do that before you choose what to build. You can fix an agent later, but you can't get back the months spent on the wrong problem.
