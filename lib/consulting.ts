export const consultingSteps = [
  {
    title: "Free first call",
    summary: "Find where time and money leak out of the week.",
    body: "We walk through how your company runs: the repeat jobs, the slow replies, the leads nobody follows up, the data nobody opens. You leave with a few jobs an agent could do.",
  },
  {
    title: "Do the sums",
    summary: "Work out what each job is worth, then pick one.",
    body: "For each job we estimate what it costs you now and what an agent could give back. We’re looking for 2–⁠5 times what you put in. If nothing gets there, I’ll tell you.",
  },
  {
    title: "Build the agent",
    summary: "I build it into the tools and habits your team already has.",
    body: "I design, build and launch it inside the way you already work. It gets tested on real examples, and a person approves anything that matters.",
  },
  {
    title: "Count what came back",
    summary: "Measure it against the sums, then choose the next job.",
    body: "We compare the hours saved or money earned with the estimate. Then I improve it, we pick the next job, or we stop there. Your call.",
  },
]

export type Idea = { job: string; how: string; pays: "Saves time" | "Brings in money" }

/** Things an agent could do. These are ideas, not past client work, and pages must say so. */
export const agentIdeas: { area: string; ideas: Idea[] }[] = [
  {
    area: "Sales",
    ideas: [
      { job: "Find people worth calling", how: "Looks for companies like your best customers and writes a short brief on each.", pays: "Brings in money" },
      { job: "Never forget a follow-up", how: "Spots quotes that went quiet and drafts the next message for you to send.", pays: "Brings in money" },
      { job: "Write the first draft of a proposal", how: "Pulls from your past proposals, prices and the notes from the call.", pays: "Saves time" },
    ],
  },
  {
    area: "Marketing",
    ideas: [
      { job: "Run the weekly campaign", how: "Plans it, drafts it, schedules it and reports back. You approve before it goes out.", pays: "Saves time" },
      { job: "Turn one idea into ten posts", how: "Takes a job, a talk or a voice note and makes posts that sound like you.", pays: "Saves time" },
      { job: "Test more ads", how: "Makes the variations, watches the results and suggests where the budget should go.", pays: "Brings in money" },
    ],
  },
  {
    area: "Customers",
    ideas: [
      { job: "Answer the usual questions", how: "Replies from your own policies and order data, and hands over the tricky ones.", pays: "Saves time" },
      { job: "Win back old customers", how: "Finds people who used to buy and drafts a reason to return, based on what they bought.", pays: "Brings in money" },
      { job: "Hear what everyone is saying", how: "Reads every review, call and email, then tells you the three things to fix.", pays: "Brings in money" },
    ],
  },
  {
    area: "Finance",
    ideas: [
      { job: "Chase late invoices", how: "Knows who owes what, writes politely, and gets firmer on schedule.", pays: "Brings in money" },
      { job: "Match the receipts", how: "Reads bills and statements, codes them, and flags the ones that look odd.", pays: "Saves time" },
      { job: "Explain the month", how: "Turns the accounts into one plain page: what changed, and why.", pays: "Saves time" },
    ],
  },
  {
    area: "Operations",
    ideas: [
      { job: "Do the data entry", how: "Reads PDFs, forms and emails and fills in the system you already use.", pays: "Saves time" },
      { job: "Answer “how do we do this?”", how: "Searches your documents and shows the page the answer came from.", pays: "Saves time" },
      { job: "Write the Monday report", how: "Collects the numbers, explains the changes and has it waiting in the morning.", pays: "Saves time" },
    ],
  },
  {
    area: "Research",
    ideas: [
      { job: "Watch your competitors", how: "Tracks their prices, launches, ads and reviews, and tells you when something moves.", pays: "Brings in money" },
      { job: "Dig through years of data", how: "Finds the patterns in old orders, jobs and emails that nobody has had time to look for.", pays: "Brings in money" },
      { job: "Size up a new market", how: "Gathers the evidence, with sources, before you spend money going in.", pays: "Saves time" },
    ],
  },
  {
    area: "Creative",
    ideas: [
      { job: "Put an avatar on camera", how: "A presenter for training, product or welcome videos, in more than one language.", pays: "Saves time" },
      { job: "Shoot products without a shoot", how: "Makes product images and short videos for every season and channel.", pays: "Saves time" },
      { job: "Make a video for each customer", how: "A personal walkthrough of their quote, their plan or their first week.", pays: "Brings in money" },
    ],
  },
  {
    area: "Wild ideas",
    ideas: [
      { job: "Sell what only you know", how: "Turns your team’s know-how into a tool customers can pay for.", pays: "Brings in money" },
      { job: "Rehearse the hard conversation", how: "Practise a pitch or complaint with an agent playing your toughest customer.", pays: "Brings in money" },
      { job: "The one you’ve been thinking about", how: "Tell me about it. If the sums work, we build it.", pays: "Brings in money" },
    ],
  },
]
