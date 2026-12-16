import type { Word } from "./types";

/**
 * The word list. The order is the schedule: puzzle #1 is the first entry.
 *
 * Rules for editing:
 * - Only add new words at the END. Inserting or reordering changes which word
 *   lands on which day for everyone.
 * - `word` is uppercase, letters only, 4 to 8 letters, and unique.
 * - `clue` must never contain the word itself.
 * tests/words.test.ts enforces all of this.
 */
export const WORDS: readonly Word[] = [
  {
    word: "PIVOT",
    category: "Startup",
    clue: "What a company does when plan A clearly isn't working.",
    whatItIs:
      "A deliberate change of direction: new customer, new product, or new business model, usually built on something the team learned the hard way.",
    whyPeopleCare:
      "Plenty of famous companies started as something else entirely. Changing course early is often the difference between a great story and a quiet shutdown.",
    sayItLikeAPro:
      "The data says consumers won't pay, so we're going to pivot to selling to teams.",
  },
  {
    word: "CACHE",
    category: "Tech",
    clue: "A stash of ready-made answers so you don't have to work them out twice.",
    whatItIs:
      "A place where software keeps copies of things it fetched or calculated recently, so the next request for the same thing comes back almost instantly.",
    whyPeopleCare:
      "It's one of the cheapest ways to make a slow product feel fast. It's also why \"try clearing it\" fixes so many mysterious bugs.",
    sayItLikeAPro:
      "The page is slow because we hit the database every time; let's cache the result for a few minutes.",
  },
  {
    word: "RUNWAY",
    category: "Startup",
    clue: "How many months you've got before the money is gone.",
    whatItIs:
      "The amount of time a company can keep operating at its current spending before it runs out of cash, usually counted in months.",
    whyPeopleCare:
      "It sets the clock on everything: when to fundraise, when to hire, and when to worry. Founders tend to know this number by heart.",
    sayItLikeAPro:
      "With eighteen months of runway, we can afford to get the product right before we raise again.",
  },
  {
    word: "LATENCY",
    category: "Tech",
    clue: "The awkward pause between asking and getting an answer.",
    whatItIs:
      "The delay between a request and its response, like the gap between tapping a button and seeing something happen. Usually measured in milliseconds.",
    whyPeopleCare:
      "People notice delays far sooner than you'd think, and they leave. Shaving off milliseconds can genuinely move revenue.",
    sayItLikeAPro:
      "The feature works, but the latency is too high for it to feel instant on mobile.",
  },
  {
    word: "UNICORN",
    category: "Startup",
    clue: "A mythical creature, or a private company worth a billion dollars.",
    whatItIs:
      "A privately held startup valued at one billion dollars or more. The name was coined when such companies were rare enough to seem imaginary.",
    whyPeopleCare:
      "It's the status badge of the startup world. Investors hunt for them because one can pay for an entire fund of misses.",
    sayItLikeAPro:
      "They hit unicorn status in the last round, though the valuation looks optimistic to me.",
  },
  {
    word: "STANDUP",
    category: "Culture",
    clue: "The short daily meeting that's meant to be over before your coffee cools.",
    whatItIs:
      "A quick daily team check-in where everyone shares what they did, what's next, and what's in their way. Traditionally held on your feet to keep it short.",
    whyPeopleCare:
      "Done well, it surfaces blockers in minutes. Done badly, it becomes a thirty-minute status report everyone quietly dreads.",
    sayItLikeAPro: "I'll flag the delay at standup tomorrow so nobody is surprised.",
  },
  {
    word: "TOKEN",
    category: "Tech",
    clue: "The bite-sized chunk of text an AI model reads, counts, and bills you for.",
    whatItIs:
      "A small piece of text, roughly a short word or part of a longer one, that AI language models process. The same term also covers digital passes that prove who you are.",
    whyPeopleCare:
      "AI pricing and limits are counted in these, so they decide both your bill and how much the model can read at once.",
    sayItLikeAPro:
      "That prompt is huge; we're burning thousands of tokens on instructions the model doesn't need.",
  },
  {
    word: "CHURN",
    category: "Startup",
    clue: "Customers quietly heading for the exit.",
    whatItIs:
      "The share of customers or revenue a business loses over a period, usually a month or a year, because people cancel or don't renew.",
    whyPeopleCare:
      "Growth means little if customers leak out the bottom as fast as they arrive. Lowering this number is often cheaper than finding new customers.",
    sayItLikeAPro: "Sign-ups look great, but monthly churn is eating most of that growth.",
  },
  {
    word: "SPRINT",
    category: "Culture",
    clue: "A short, fixed burst of team work, usually two weeks long.",
    whatItIs:
      "A set period, commonly one or two weeks, in which a team commits to finishing a specific batch of work before planning the next batch.",
    whyPeopleCare:
      "It breaks big vague projects into small promises you can actually keep, and it gives everyone a regular moment to change course.",
    sayItLikeAPro: "That won't fit in this sprint, but we can make it the priority for the next one.",
  },
  {
    word: "DEPLOY",
    category: "Tech",
    clue: "Pushing new code out so real people can actually use it.",
    whatItIs:
      "The act of releasing a new version of software to the place where users reach it, moving it from a developer's machine into the real world.",
    whyPeopleCare:
      "Nothing counts until it's live. Teams that can do this quickly and safely fix problems faster and learn faster.",
    sayItLikeAPro: "The fix is ready; we'll deploy it after lunch and watch the error rate.",
  },
  {
    word: "EQUITY",
    category: "Startup",
    clue: "A slice of the company instead of, or on top of, a paycheck.",
    whatItIs:
      "Ownership in a company, typically held as shares or options. Founders, employees, and investors each own some portion of the whole.",
    whyPeopleCare:
      "It's how early employees share in the upside if the company succeeds, and it's what founders trade away each time they raise money.",
    sayItLikeAPro:
      "The salary is lower than I'd like, but the equity makes the overall offer competitive.",
  },
  {
    word: "AGENT",
    category: "Tech",
    clue: "An AI that doesn't just answer you; it goes off and does the task.",
    whatItIs:
      "An AI system that works toward a goal over several steps by itself: it decides what to do next, uses tools such as search or code, checks the result, and carries on.",
    whyPeopleCare:
      "It moves AI from answering questions to finishing work. It also raises new questions about how much freedom to give software that acts for you.",
    sayItLikeAPro:
      "Instead of a chatbot, we're building an agent that can look up the order and issue the refund itself.",
  },
  {
    word: "SERVER",
    category: "Tech",
    clue: "The computer somewhere else that actually does what your app asks.",
    whatItIs:
      "A computer, or a program running on one, whose job is to respond to requests from other devices: sending pages, storing data, running the logic behind an app.",
    whyPeopleCare:
      "Almost everything online lives on one. When it goes down, so does the product, which is why reliability gets so much attention.",
    sayItLikeAPro: "The app itself is fine; the server was overloaded for about ten minutes.",
  },
  {
    word: "MOAT",
    category: "Startup",
    clue: "What keeps rivals from storming your castle.",
    whatItIs:
      "A lasting advantage that makes a business hard to copy or compete with, such as a strong brand, unique data, or a network that grows more valuable with each user.",
    whyPeopleCare:
      "Without one, any good idea gets cloned. Investors ask about it constantly because it decides whether profits stick around.",
    sayItLikeAPro: "It's a nice product, but what's the moat once a bigger player builds the same thing?",
  },
  {
    word: "BACKLOG",
    category: "Culture",
    clue: "The ever-growing list of things the team will get to \"eventually\".",
    whatItIs:
      "The prioritized list of work a team hasn't started yet: features, fixes, and ideas waiting their turn.",
    whyPeopleCare:
      "It's where good intentions queue up. Keeping it short and honest is the difference between a plan and a graveyard of wishes.",
    sayItLikeAPro: "Great idea; let's add it to the backlog and weigh it against what's already there.",
  },
  {
    word: "KERNEL",
    category: "Tech",
    clue: "The core of an operating system, or the bit of corn that pops.",
    whatItIs:
      "The central part of an operating system. It sits between the hardware and every app, deciding who gets memory, processor time, and access to devices.",
    whyPeopleCare:
      "Everything on a computer depends on it, so a flaw here affects everything above it. It's some of the most carefully reviewed code in the world.",
    sayItLikeAPro: "This isn't an app bug; it traces back to a kernel update on those machines.",
  },
  {
    word: "VESTING",
    category: "Startup",
    clue: "Earning your shares bit by bit, the longer you stick around.",
    whatItIs:
      "The schedule on which you gradually come to own the shares or options you were promised, commonly over four years with nothing for the first year.",
    whyPeopleCare:
      "It rewards people for staying and protects the company if someone leaves early. It's also why leaving a job can mean leaving money behind.",
    sayItLikeAPro: "I'm two years into a four-year vesting schedule, so half of my options are mine.",
  },
  {
    word: "DOGFOOD",
    category: "Culture",
    clue: "Using your own product before asking anyone else to.",
    whatItIs:
      "The practice of a company using its own product internally, day to day, so the team experiences exactly what customers do.",
    whyPeopleCare:
      "Nothing reveals rough edges faster than relying on the thing yourself. Teams that skip it tend to be surprised by their own bug reports.",
    sayItLikeAPro: "Let's dogfood the new version for a week before we roll it out to customers.",
  },
  {
    word: "WEBHOOK",
    category: "Tech",
    clue: "\"Don't call us, we'll call you\" for apps.",
    whatItIs:
      "A way for one app to notify another automatically the moment something happens, by sending a message to an address you provide.",
    whyPeopleCare:
      "It lets tools talk to each other in real time without constantly asking \"anything new?\". Most integrations between products rely on it.",
    sayItLikeAPro: "We don't need to poll for payments; the provider sends a webhook when one succeeds.",
  },
  {
    word: "BURN",
    category: "Startup",
    clue: "How fast the cash is disappearing each month.",
    whatItIs:
      "The amount of money a company spends beyond what it earns in a given period, usually quoted per month.",
    whyPeopleCare:
      "Together with cash in the bank, it tells you how long the company can survive. High spending is fine while growth justifies it and frightening when it doesn't.",
    sayItLikeAPro: "If we make those three hires, our monthly burn goes up by about a fifth.",
  },
  {
    word: "OFFSITE",
    category: "Culture",
    clue: "A team meeting held anywhere but the office, often with trust falls.",
    whatItIs:
      "A gathering where a team leaves its normal workplace for a day or more to plan, think about the big picture, and get to know each other.",
    whyPeopleCare:
      "Stepping away from daily work makes space for the conversations that never fit into a calendar. For remote teams it may be the only time everyone meets.",
    sayItLikeAPro: "Let's save the strategy debate for the offsite, when we'll have a full day for it.",
  },
  {
    word: "PROMPT",
    category: "Tech",
    clue: "What you type to get an AI to do something.",
    whatItIs:
      "The instructions or question you give an AI model. It can be a single sentence or pages of context, examples, and rules.",
    whyPeopleCare:
      "The quality of what comes out depends heavily on what goes in. Clear, specific instructions are often the cheapest way to get better results.",
    sayItLikeAPro: "Before we blame the model, let's tighten the prompt and give it an example.",
  },
  {
    word: "FUNNEL",
    category: "Startup",
    clue: "Wide at the top, narrow at the bottom: the path from stranger to customer.",
    whatItIs:
      "A picture of the steps people take on the way to becoming customers, such as visiting, signing up, and paying, with some dropping off at each step.",
    whyPeopleCare:
      "It shows exactly where you're losing people, so you know which step to fix first instead of guessing.",
    sayItLikeAPro: "Traffic is fine; the problem is lower in the funnel, between sign-up and first purchase.",
  },
  {
    word: "ANGEL",
    category: "Startup",
    clue: "A wealthy individual who backs a startup with their own money, very early.",
    whatItIs:
      "A person who invests their own money in a very young company, often before any venture capital firm is involved, usually in exchange for a share of ownership.",
    whyPeopleCare:
      "They're often the first outside believers a founder finds. The good ones bring advice and introductions that matter as much as the cheque.",
    sayItLikeAPro:
      "We're raising a small round from a few angels before we talk to any funds.",
  },
  {
    word: "ROLLBACK",
    category: "Tech",
    clue: "The \"undo\" button for a release that went wrong.",
    whatItIs:
      "Returning a system to its previous working version after a new release causes problems.",
    whyPeopleCare:
      "Things break, and the fastest fix is often to go back to what worked. Teams that can do it in one step sleep better.",
    sayItLikeAPro: "Errors spiked right after the release, so we did a rollback and are investigating.",
  },
  {
    word: "SEED",
    category: "Startup",
    clue: "The first proper round of funding, named after what you plant.",
    whatItIs:
      "An early round of investment that helps a young company build its first product and find its first customers.",
    whyPeopleCare:
      "It's often the moment an idea becomes a real company with a team. The investors who come in here are betting mostly on the people.",
    sayItLikeAPro: "They raised a seed round last spring and have about a dozen people now.",
  },
  {
    word: "CLOUD",
    category: "Tech",
    clue: "Someone else's computers, rented by the hour.",
    whatItIs:
      "Computing power, storage, and software delivered over the internet from large data centres, rented as needed instead of bought and run in your own building.",
    whyPeopleCare:
      "A two-person startup can use the same infrastructure as a giant and pay only for what it uses. The bill can also grow alarmingly fast if nobody is watching.",
    sayItLikeAPro:
      "We moved everything to the cloud last year, so adding capacity takes minutes instead of weeks.",
  },
  {
    word: "ENDPOINT",
    category: "Tech",
    clue: "The specific address one piece of software calls to reach another.",
    whatItIs:
      "A specific address where a service can be reached to do one particular thing, like fetching a user's profile or creating an order.",
    whyPeopleCare:
      "They're the doorways between systems. When products connect to each other, this is where the conversation happens.",
    sayItLikeAPro: "The app is calling the wrong endpoint, which is why the profile page comes back empty.",
  },
  {
    word: "TRACTION",
    category: "Startup",
    clue: "Proof that people actually want the thing you built.",
    whatItIs:
      "Evidence that a product is catching on, such as growing users, revenue, or engagement.",
    whyPeopleCare:
      "It turns a pitch from a story into a fact. Investors will forgive a lot if the numbers keep going up.",
    sayItLikeAPro: "We'll have a much easier fundraise once we can show a few months of real traction.",
  },
  {
    word: "BIKESHED",
    category: "Culture",
    clue: "Arguing for an hour about the paint colour while the big decision sails through.",
    whatItIs:
      "Spending far too much time debating a trivial detail because it's easy to have an opinion on, while harder and more important questions get little attention.",
    whyPeopleCare:
      "It quietly eats meetings. Having a name for it lets a team notice the pattern and move on without anyone taking offence.",
    sayItLikeAPro: "I think we're starting to bikeshed the button label; can we decide and get back to pricing?",
  },
];
