// Words carried over from the current site: the list of models, the problems on the lattice, and the explainers.
export const MODELS = [
 {
  "id": "first-principles",
  "day": 1,
  "title": "First principles"
 },
 {
  "id": "inversion",
  "day": 2,
  "title": "Inversion"
 },
 {
  "id": "second-order-thinking",
  "day": 3,
  "title": "Second-order thinking"
 },
 {
  "id": "opportunity-cost",
  "day": 4,
  "title": "Opportunity cost"
 },
 {
  "id": "circle-of-competence",
  "day": 5,
  "title": "Circle of competence"
 },
 {
  "id": "map-territory",
  "day": 6,
  "title": "The map is not the territory"
 },
 {
  "id": "probabilistic-thinking",
  "day": 8,
  "title": "Probabilistic thinking"
 },
 {
  "id": "occams-razor",
  "day": 9,
  "title": "Occam's razor"
 },
 {
  "id": "hanlons-razor",
  "day": 10,
  "title": "Hanlon's razor"
 },
 {
  "id": "sunk-cost-fallacy",
  "day": 11,
  "title": "Sunk cost fallacy"
 },
 {
  "id": "margin-of-safety",
  "day": 12,
  "title": "Margin of safety"
 },
 {
  "id": "incentives",
  "day": 13,
  "title": "Incentives"
 },
 {
  "id": "compounding",
  "day": 15,
  "title": "Compounding"
 },
 {
  "id": "feedback-loops",
  "day": 16,
  "title": "Feedback loops"
 },
 {
  "id": "leverage",
  "day": 17,
  "title": "Leverage"
 },
 {
  "id": "bottlenecks",
  "day": 18,
  "title": "Bottlenecks"
 },
 {
  "id": "regret-minimization",
  "day": 19,
  "title": "Regret minimization"
 },
 {
  "id": "latticework",
  "day": 20,
  "title": "The latticework"
 }
];

export const PROBLEMS = [
 {
  "id": "job",
  "label": "Should I take the new job?",
  "uses": {
   "first-principles": "Strip the offer to what you actually want from work, not what the title signals.",
   "inversion": "Ask what would make this move a disaster, and check for those.",
   "second-order-thinking": "Then what? Commute, team, what the role leads to in 3 years.",
   "opportunity-cost": "What you give up by saying yes, including other offers you won't look for.",
   "circle-of-competence": "Is the new role inside what you know, or a stretch you can learn?",
   "probabilistic-thinking": "Put rough odds on the good and bad outcomes instead of picturing just one.",
   "sunk-cost-fallacy": "Years already spent at the current job aren't a reason to stay.",
   "regret-minimization": "At 80, which would you rather have tried?",
   "compounding": "Which path compounds skills and relationships faster?",
   "margin-of-safety": "Keep a cash buffer so the move survives a bad first year."
  }
 },
 {
  "id": "deadlines",
  "label": "Our team keeps missing deadlines",
  "uses": {
   "bottlenecks": "Find where work waits: reviews, approvals, one overloaded person.",
   "feedback-loops": "Late projects cause overtime, which causes mistakes, which causes more lateness.",
   "hanlons-razor": "Assume overload or unclear priorities before laziness.",
   "second-order-thinking": "Adding people to a late project can make it later, at least at first.",
   "map-territory": "The plan on the board isn't the work as it actually happens.",
   "first-principles": "What does \"done\" actually require? Cut the rest.",
   "incentives": "What is the team actually rewarded for: starting things or finishing them?",
   "inversion": "How would we guarantee missing the next deadline? Stop doing those things.",
   "occams-razor": "Prefer the simple explanation (too much work in progress) to a complicated one.",
   "margin-of-safety": "Pad estimates for the unknowns instead of planning to the day.",
   "leverage": "Automate or template the repeated parts so effort goes further."
  }
 },
 {
  "id": "side",
  "label": "My side project isn't growing",
  "uses": {
   "compounding": "Is anything accumulating, such as an email list, content or users who refer others?",
   "feedback-loops": "Look for a reinforcing loop, where happy users bring more users, and feed it.",
   "leverage": "Code and media scale; hours of one-to-one work don't.",
   "bottlenecks": "Is the limit discovery, sign-up, activation or your own time?",
   "first-principles": "What does a user actually need from it, stripped of what similar products do?",
   "sunk-cost-fallacy": "Time already spent isn't a reason to keep the current version.",
   "opportunity-cost": "What else could those evenings build?",
   "probabilistic-thinking": "Most side projects stay small; what evidence says this one is different?",
   "circle-of-competence": "Are you good at building it, at selling it, or both?",
   "margin-of-safety": "Keep your main income until the project covers its costs with room to spare.",
   "occams-razor": "The likeliest reason is usually that not enough people see it."
  }
 },
 {
  "id": "conflict",
  "label": "A colleague ignored my request",
  "uses": {
   "hanlons-razor": "Busy or unaware is more likely than hostile.",
   "occams-razor": "The simplest story is that it got buried in their inbox.",
   "probabilistic-thinking": "One ignored email is weak evidence. Update a little, not a lot.",
   "map-territory": "Your picture of their week isn't their week.",
   "second-order-thinking": "A sharp reply now affects the next ten requests.",
   "inversion": "How would you make them ignore you next time? Avoid that.",
   "feedback-loops": "Coldness invites coldness: a reinforcing loop worth not starting.",
   "incentives": "Is helping you part of what they're measured on?",
   "regret-minimization": "Which response will you be glad you chose?"
  }
 }
];

export const BODY = {
'first-principles': `
<section>
  <h2>What it says</h2>
  <p>Most of the time we reason by analogy: this is how it has been done, so this is how it is done. That is fast and usually fine. First-principles thinking is the slow alternative. You take a thing apart until you reach pieces you are confident are true (physical limits, raw costs, hard constraints), throw away the assumptions stacked on top of them, and rebuild a solution from those pieces alone.</p>
  <p>The idea is old. Aristotle described a first principle as the first basis from which a thing is known. Descartes made a method out of doubting everything he could until only what he could not doubt was left. The modern business version comes from Elon Musk explaining why he thought batteries could get much cheaper: the quoted price of a pack was far above what its metals cost on a commodity exchange.</p>
</section>
<section>
  <h2>A worked example</h2>
  <p>The scene uses that battery story with rounded, illustrative figures. Quoted price: $600 per kWh. Ask what a pack is <em>made of</em> and price each ingredient: nickel, cobalt, lithium, graphite, aluminium, steel, polymers. Together they come to about $80. That doesn't mean a pack should cost $80. Turning metal into cells takes energy, factories and labour. But it moves the question from "why would it ever be cheaper?" to "what exactly are we paying the other $520 for, and which parts of that are habit?"</p>
  <p>The same move works on small things. A $14 cocktail is roughly $2 of ingredients. The other $12 pays for rent, staff and the evening. Once you see that, you can decide which of those parts you actually want.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>It's expensive. Rebuilding every belief from scratch would leave no time to live, so save it for decisions where the usual answer is costly or clearly stuck. It's also only as good as the "truths" you start from: one wrong base fact and the whole rebuild is wrong, but it feels rigorous. And existing solutions often hide knowledge nobody wrote down. Before you knock down a fence because you can't see its purpose, find out why it was put up.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Pick one thing you pay for every month (a phone plan, a gym, takeaway lunches). List its raw inputs and guess what each costs. Then ask what the gap between that total and the price is paying for, and whether you need every part of it.</p>
  </div>
</section>`,

'inversion': `
<section>
  <h2>What it says</h2>
  <p>Some problems are easier to solve backwards. Instead of "how do I make this go well?", ask "what would make it go badly, for sure?" The answers to the second question are usually more concrete, easier to list and easier to act on. Then you steer around them.</p>
  <p>The mathematician Carl Jacobi advised his students to "invert, always invert" when stuck: restate a problem in its opposite form. Charlie Munger made it a life rule, joking that all he wanted to know was where he was going to die, so he'd never go there. Psychologist Gary Klein turned it into a team tool, the <em>pre-mortem</em>: imagine the project has already failed, then write the story of why.</p>
</section>
<section>
  <h2>A worked example</h2>
  <p>"How do I save $10k this year?" invites vague answers: be disciplined, spend less. Inverted: "What would make sure I save nothing?" No budget, so you never know where the money goes. Subscriptions you forgot about. Spending every raise. No emergency fund, so one car repair goes on a credit card. Impulse buys on payday. Each of those has an obvious fix, and fixing them gets you most of the way without any heroic willpower.</p>
  <p>In the scene, the forward plan is a straight line because that's what hope draws. It walks straight into the first thin ice it never looked for.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Avoiding failure is not the same as succeeding. You can dodge every pit and still never get anywhere if you have no forward plan at all, so use inversion to check a plan, not to replace one. The list of possible failures is also endless. Rank by likely and costly and stop at a handful, or the exercise turns into anxiety.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Pick something you're working on. Set a five-minute timer and write: "It's a year from now and this failed completely. Here's why:" List at least five reasons. Pick the two most likely and decide one thing to do about each this week.</p>
  </div>
</section>`,

'second-order-thinking': `
<section>
  <h2>What it says</h2>
  <p>First-order thinking stops at the immediate result: cut prices, sell more. Second-order thinking keeps going. What will people do in response to that result, and what happens after <em>that</em>? The first effect is usually the one you intended. The later ones are where the surprises live, and they often point the other way.</p>
  <p>The economist Frédéric Bastiat wrote about it in 1850 as "what is seen and what is not seen": a broken window makes work for the glazier (seen) but takes money from whatever the owner would otherwise have bought (not seen). Ecologist Garrett Hardin boiled it down to one question, "and then what?" Investor Howard Marks calls it second-level thinking: the obvious first-level view is already in the price, so the edge is in the next step.</p>
</section>
<section>
  <h2>A worked example</h2>
  <p>The classic cautionary tale, possibly more legend than history, is the "cobra effect". A government pays a bounty for dead cobras to reduce their number. First order: people kill cobras. Second order: people start breeding cobras for the bounty. Third order: the bounty is scrapped, breeders release their now-worthless snakes, and there are more cobras than before.</p>
  <p>It cuts both ways. Starting to exercise looks bad at first (sore, tired, less free time) and only shows a payoff further out. Many good decisions look like mistakes at first, and many bad ones look like wins.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Each step out is less certain than the last. By the third order you're guessing, and if you insist on mapping every branch you'll never decide anything. Use it to find the <em>direction</em> of the big effects and whether you could undo the decision if you're wrong. You aren't trying to predict the future exactly.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Take one decision you're facing this week. Write the obvious result, then ask "and then what?" twice more, noting who reacts and how. Mark each effect + or −. Does the sign of the total change by the third line?</p>
  </div>
</section>`,

'opportunity-cost': `
<section>
  <h2>What it says</h2>
  <p>Every yes is a no to something else. The price tag of a choice is what you pay, but its cost includes the value of the best alternative you didn't take. That part is easy to ignore, because the road you didn't take leaves no receipt.</p>
  <p>The Austrian economist Friedrich von Wieser named the idea in the early 1900s, building on Bastiat's "what is not seen". It's behind the line "there's no such thing as a free lunch": even a free meal costs the hour you spent eating it.</p>
</section>
<section>
  <h2>A worked example</h2>
  <p>In the scene you hold $10,000 and also owe $10,000 on a card at 20% a year. Leaving the cash in savings earns about $250 over five years, which feels like a gain. Putting it in an index fund might make around $4,000. Paying off the card avoids roughly $14,900 of interest, a guaranteed 20% return that almost nothing else beats. Measured against that best alternative, "safe" savings leaves you about $14,650 worse off. (All figures are rounded and illustrative.)</p>
  <p>Note what's counted: the <em>single best</em> option given up, not the sum of all of them. You could only have taken one road.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>The value of a road not taken is always an estimate, and often a flattering one, which can feed endless regret. Many alternatives (rest, friendship, fun) don't convert neatly into money. And weighing every option for every small choice is a cost too: your time. Save it for choices that are large, lasting or repeated.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Before your next purchase over $50 or your next "yes" to a weekly commitment, finish the sentence: "Instead, I could have…" with one specific alternative. If that alternative sounds better, you've just found the cost.</p>
  </div>
</section>`,

'circle-of-competence': `
<section>
  <h2>What it says</h2>
  <p>Everyone has areas where their judgment is genuinely good, built from years of practice and feedback. Around them is a wide space where they only feel like they know. The model says to draw that boundary honestly. Act with confidence inside it, slow down at the edge, and outside it either learn properly or hand the call to someone whose circle it is.</p>
  <p>Warren Buffett popularised it in his 1996 shareholder letter, arguing that the size of your circle matters far less than knowing exactly where it ends. Long before that, IBM's Thomas Watson said much the same: he was smart in spots, and he stayed around those spots.</p>
</section>
<section>
  <h2>A worked example</h2>
  <p>A nurse with ten years on a ward can spot early sepsis and dose common drugs better than most doctors fresh out of school. That's well inside the circle. Reading a tricky ECG sits near the edge. A dietary plan for diabetes is just outside it. Picking stocks or fixing a roof are far outside. The danger isn't the far questions, which are obviously "not my area". It's the ones just past the edge, which feel familiar enough to answer with confidence.</p>
  <p>In the scene, claiming too much turns those near questions red: confident mistakes. Claiming too little is safer but wasteful, because you defer on things you actually know.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>The edge is hard to see from the inside. The less you know about a field, the less you can tell how much you're missing, so self-assessment is least reliable exactly where it matters most. Get outside feedback: a track record, a test, someone who will say "that's wrong". And the circle only grows if you sometimes step out of it on purpose, somewhere mistakes are cheap. Used as an excuse never to learn, it shrinks you.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Write three questions you'd bet a week's pay on answering correctly, three you'd feel fairly sure about, and three you'd pass on. For the middle three, what single piece of evidence would show you're wrong? Those are your edge.</p>
  </div>
</section>`,

'map-territory': `
<section>
  <h2>What it says</h2>
  <p>A map is useful because it leaves things out. It shrinks the world, smooths it and freezes it at the moment it was made. That's fine as long as you remember it happened. Trouble starts when people forget they're looking at a summary and treat the map's silence as proof that nothing is there.</p>
  <p>The phrase comes from Alfred Korzybski, a Polish-American scholar, in 1931. Jorge Luis Borges took it to its absurd end in a one-paragraph story about an empire whose cartographers drew a map as large as the empire itself. It was perfectly accurate and completely useless, and it was left to rot in the desert. Statistician George Box put the same point another way: all models are wrong, some are useful.</p>
</section>
<section>
  <h2>A worked example</h2>
  <p>The scene's ground has a big hill, a lake, a ridge, a narrow ravine and a sinkhole. A coarse map averages them away. Only the hill survives a 4 × 4 grid. Finer maps catch more, but they get harder to read, and some things are smaller than any map you'd bother to make. One problem shows up at no resolution at all: the bridge on the map's road washed out last week. The map isn't too coarse there. It's out of date.</p>
  <p>Everyday versions: a satnav routing you onto a closed road; a sales dashboard showing green while customers quietly leave; a CV versus the actual person; your bank balance versus the bill that hasn't cleared yet.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>The lesson isn't "throw away maps". You can't act without simplifying, and a map as detailed as the ground is no map at all. The useful habits are to know what your map leaves out, know how old it is, and go and look at the ground when the stakes are high or the map and your eyes disagree.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Pick one number you check regularly: your weight, a step count, a team metric. Write three things that matter which that number can't see, and one way it could look fine while the reality gets worse.</p>
  </div>
</section>`,

'probabilistic-thinking': `
<section>
  <h2>What it says</h2>
  <p>Most things you care about are not yes-or-no certainties. They are spreads of possible outcomes, some more likely than others. Probabilistic thinking means swapping "will it happen?" for "how likely is it, and what is the range?", then making choices that hold up across that range.</p>
  <p>The board above is the whole idea in miniature. Each ball makes twelve left-or-right bounces. Nobody can tell you where the next ball goes. But drop a thousand and they build almost exactly the shape the white marks predict. Individual outcomes are unpredictable; the distribution is not.</p>
  <div class="points">
    <div><h3>Ranges, not points</h3><p>"Probably 25 minutes, 1 day in 10 it's 45" is more useful than "25 minutes".</p></div>
    <div><h3>Judge the bet, not the result</h3><p>A good decision can land badly. One ball in an unlikely bin doesn't mean the odds were wrong.</p></div>
    <div><h3>Update as you go</h3><p>New evidence should nudge your numbers, not flip them from 0% to 100%.</p></div>
  </div>
</section>
<section>
  <h2>Where it comes from</h2>
  <p>Modern probability started in 1654, when Blaise Pascal and Pierre de Fermat traded letters about how to split the stakes of an unfinished gambling game. Thomas Bayes and Pierre-Simon Laplace later turned it into a method for updating beliefs on evidence. Francis Galton built the bean machine you see here in the 1870s to show how many small random pushes add up to a predictable bell curve. Annie Duke's <em>Thinking in Bets</em> (2018) popularised the everyday version: treat decisions as bets and stop "resulting", judging a choice only by how it turned out.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <p>A forecast says 30% chance of rain and it stays dry. The forecaster wasn't wrong; on days they say 30%, it should rain about 3 times in 10. You can only check a probability over many cases, exactly like the board. The same goes for your own plans: if a job interview "probably" goes well, decide what you'd do in the 3-in-10 case where it doesn't, before it happens.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>The board is honest: every bounce is independent and the odds never change. Real life is less polite. Odds drift, events move together (in 2008, mortgages that were "unlikely" to fail together did exactly that), and rare extremes can be far bigger than a bell curve suggests. Precise-looking numbers can also give false confidence; "about 70%" is often all you really know. And when one bad outcome would ruin you, the average across many tries doesn't help, because you only get one.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Set the slider to 70% and press "Drop 1" five times, guessing the bin each time. Then drop 1,000 and watch the mismatch figure shrink. Off the screen: write down one thing you're "sure" happens this week, put a percentage on it, and check at the end of the week.</p>
  </div>
</section>`,

'occams-razor': `
<section>
  <h2>What it says</h2>
  <p>Faced with competing explanations that all account for what you see, start with the one that makes the fewest assumptions. It isn't that simple stories are always true. It's that each extra assumption has to hold <em>as well</em>, and chances multiply. Four assumptions that are each 80% likely only all hold about 41% of the time.</p>
  <div class="math">P(explanation holds) = P(a₁) × P(a₂) × … × P(aₙ)
1 assumption at 80%  → 80%
2 assumptions at 80% → 64%
4 assumptions at 80% → 41%</div>
  <p>That is what the cairns show: every stone is a part that can fail, and a cairn with more stones falls more often.</p>
</section>
<section>
  <h2>Where it comes from</h2>
  <p>It's named after William of Ockham, a 14th-century English friar and logician who argued against piling up unnecessary entities in explanations. The famous wording, "entities must not be multiplied beyond necessity", was written down by later scholars. Isaac Newton's first rule of reasoning says much the same: admit no more causes than are true and enough to explain what you see.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <p>Your laptop has become slow. Explanation one: you have 40 browser tabs open. Explanation two: a hacker has installed hidden mining software that only runs when you're watching. The second could be true, but it needs a hacker, a reason to target you, software that evades your antivirus, and some odd timing. Close the tabs first. It's cheap to check and needs one assumption.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>The razor picks the simplest explanation <em>that fits all the evidence</em>, not the simplest one overall. Switch on both pieces of evidence above: "it rained" would now need rain that somehow missed the street and your car, while the longer prank story fits everything. The world is sometimes genuinely complicated (biology, economics, most of history), and "simpler" is slippery: count the assumptions, not the words. Treat the razor as a guide to what to test first, not as proof.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Press "Test 1,000 times" with no evidence, then with "Street is dry", then with both chips. Notice the winner changes. Next time something goes wrong at home or work, write three explanations, count each one's assumptions, and check the cheapest one first.</p>
  </div>
</section>`,

'sunk-cost-fallacy': `
<section>
  <h2>What it says</h2>
  <p>A sunk cost is anything you've already paid and can't get back: money, time, effort. The fallacy is letting it push you to keep going ("I've put so much in already"). A clean decision compares only what lies ahead: what will it cost from here, and what will it be worth? The past appears on both sides of that comparison, so it cancels out.</p>
  <div class="math">Finish:  − cost still to pay + value when done
Stop:    0
Already spent: in both lines, so it changes nothing</div>
  <p>In the scene, every "Keep building" turns some future cost into sunk cost (grey), and the foundation keeps sinking, which raises the remaining bill and lowers the final value. The grey pile grows, and walking away feels worse each time. The lit numbers are the only ones that should matter.</p>
</section>
<section>
  <h2>Where it comes from</h2>
  <p>Economists have long said sunk costs should be ignored. Hal Arkes and Catherine Blumer showed in 1985 how hard that is: theatre-goers who paid full price for a season ticket went to more plays than those randomly given a discount, even though the money was spent either way. It's also called the Concorde fallacy, after the British and French governments kept funding the supersonic jet long after it was clear it would never pay its way.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <p>You're an hour into a film you're not enjoying. The ticket is paid for whatever you do. The only question is whether the next hour is better spent watching or leaving. The same logic applies to a course you've stopped believing in, a relationship you stay in "because of the years", or a car you keep repairing because of the last three repairs.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Don't overcorrect. Press "Keep building" once or twice: at first, finishing still pays, and quitting then would be a mistake of its own. The rule isn't "quit when it's hard"; it's "decide on what's ahead". And sometimes past effort really does change the future: you've learned things, a half-built thing has resale value, or keeping your word has value of its own. Those count, because they're future benefits. The past spend itself still doesn't.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Click "Keep building" until the verdict changes, then try walking away one step earlier and one step later. Then pick something you're persisting with and ask: "If someone handed me this today, exactly as it is, for free, would I take on what it still costs?"</p>
  </div>
</section>`,

'margin-of-safety': `
<section>
  <h2>What it says</h2>
  <p>You never know the future load exactly, and you rarely know your own strength exactly either. A margin of safety is the gap you deliberately leave between them. If you expect 20 tonnes, you don't build for 20; you build for 30 or 40, so that a bad day plus a bad estimate still doesn't bring the bridge down.</p>
  <p>The bar under the controls shows it. The shaded band is the range of loads you might realistically see; the marker is what the bridge can take. With a 1× factor, the marker sits in the middle of the band and the bridge fails about half the time. Each step up pushes the marker further past the band's edge.</p>
</section>
<section>
  <h2>Where it comes from</h2>
  <p>Engineers have used safety factors for as long as they've built bridges, boilers and lifts; the more uncertain the load and the worse the failure, the bigger the factor. Benjamin Graham brought the idea to investing in <em>Security Analysis</em> (1934, with David Dodd) and <em>The Intelligent Investor</em>, where he called margin of safety the central concept: only buy when the price is well below your estimate of value, so you can be wrong and still be fine.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <p>Your rent and bills come to £1,800 a month. Planning to earn exactly £1,800 is a 1× bridge: any surprise bill breaks it. Keeping a few months of costs in savings, or leaving 40 minutes early for a flight instead of "just enough", is the same move. You trade a little efficiency for a lot of robustness.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>A margin isn't free. A 3× bridge uses roughly three times the material; cash held as a buffer earns little. Too much margin is waste, so the right size depends on how uncertain things are and how bad failure would be. A margin also only protects against the kind of uncertainty you allowed for: a shock far outside your band (a flood, a pandemic) can overwhelm any factor. And people tend to spend margins: give drivers better brakes and some drive faster.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Set uncertainty to 40% and find the smallest safety factor that keeps failures under 1 in 100 days. Then halve the uncertainty and notice how much less margin you need: knowing more is itself a kind of safety. Off-screen: pick one plan this month and add a deliberate buffer of time or money.</p>
  </div>
</section>`,

'incentives': `
<section>
  <h2>What it says</h2>
  <p>If you want to predict what people will do, look at what they're rewarded for: pay, praise, promotion, avoiding blame. They will mostly do that, and they will find the cheapest way to do it. The trap is that you can only reward what you can measure, and the measurement is never quite the thing you want.</p>
  <p>That's Goodhart's law: when a measure becomes a target, it stops being a good measure. In the scene, paying per weed pulled makes the count soar while the big thorn bushes sit untouched and grow, and rushed jobs grow back. Paying for hours in the field rewards slowness. Rewarding harm removed sends people to the big thorns first: fewer weeds pulled, far more real value.</p>
</section>
<section>
  <h2>Where it comes from</h2>
  <p>Charlie Munger, Warren Buffett's partner, put it bluntly: show me the incentive and I'll show you the outcome. The economist Charles Goodhart made his observation about monetary targets in 1975; the anthropologist Marilyn Strathern later gave it the well-known wording above. A real case: in 2016 Wells Fargo admitted staff, under aggressive sales targets, had opened millions of accounts customers never asked for.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <p>Pay a child per chore and you may get ten rushed chores instead of one clean kitchen. Judge a call centre on call length and agents start hanging up on hard calls. Before you set any target, for yourself or others, ask: "What is the laziest way to hit this number, and would I be happy if that's what happened?"</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>People aren't just reward-chasing machines. Pride, curiosity and fairness matter too, and clumsy incentives can crowd them out: when Israeli day-care centres introduced a fine for late pick-ups (Gneezy and Rustichini, 2000), lateness went <em>up</em>, because parents now saw it as a paid service instead of a favour. And not every bad outcome is an incentive problem; sometimes people lack the skill, the information or the tools. Look at incentives first, but don't stop there.</p>
  <div class="try">
    <h3>Try it</h3>
    <p>Leave the reward on "Weeds pulled" for 20 seconds and note both numbers, then switch to "Harm removed" and compare. Off-screen: pick one number you're judged by (at work, at the gym, on social media) and write down how you could hit it while making the real thing worse.</p>
  </div>
</section>`,

'compounding': `
<section>
  <h2>What it says</h2>
  <p>Compounding happens when this period's output becomes part of next period's input. Interest earned on interest is the textbook case, but the same shape shows up in skills, reputations, relationships, codebases and audiences. Each step adds a percentage of what is already there rather than a fixed amount, so the absolute additions keep getting bigger.</p>
  <div class="math">simple:    value = start × (1 + rate × years)
compound:  value = start × (1 + rate) ^ years
rule of 72: doubling time ≈ 72 ÷ rate%</div>
  <p>The idea is old. The Rule of 72 appears in Luca Pacioli's 1494 <em>Summa de arithmetica</em>, and the quote calling compound interest "the eighth wonder of the world" is often credited to Einstein, though there is no good evidence he said it. For mental-model reading, Charlie Munger's talks are where most people meet it: "the first rule of compounding is never to interrupt it unnecessarily."</p>
</section>
<section>
  <h2>An everyday example</h2>
  <div class="points">
    <div><h3>Money</h3><p>100 a month invested at 7% for 40 years ends up at roughly five times what was put in. Most of that arrives in the last decade.</p></div>
    <div><h3>Skill</h3><p>Every hour of practice makes the next hour more productive, because you understand more of what you are reading and building. Early progress feels slow.</p></div>
    <div><h3>Trust</h3><p>Every kept promise makes the next request easier to grant. One broken promise can reset the base.</p></div>
  </div>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Nothing compounds forever. Growth runs into limits such as market size, attention, physics or competitors, and the exponential curve flattens into an S. Compounding also works on bad things: debt, technical shortcuts and small habits of neglect grow the same way. The slider can't show the hardest part, which is that the payoff sits at the far end, so the years when it looks like nothing is happening are exactly when people quit or interrupt the process.</p>
  <div class="try"><h3>Try it</h3><p>Set the rate to 7% and the years to 10, then 20, then 40. Each time, read how many of the final years produced half the growth. Then name one thing in your life that grows by a percentage of itself, and one thing that grows by a fixed amount. Which would you rather be investing in?</p></div>
</section>`,

'feedback-loops': `
<section>
  <h2>What it says</h2>
  <p>A feedback loop exists when a system's result changes the thing that produced it. There are two kinds. A <strong>balancing</strong> (negative) loop measures the gap from a target and acts to close it: a thermostat, hunger, a manager who adds people when a project falls behind. A <strong>reinforcing</strong> (positive) loop amplifies whatever change happens: a microphone picking up its own speaker, a bank run, word of mouth, a snowball rolling downhill.</p>
  <p>The vocabulary comes from cybernetics, in Norbert Wiener's 1948 <em>Cybernetics</em>, and from Jay Forrester's system dynamics work at MIT. It reached a general audience through Donella Meadows' <em>Thinking in Systems</em> (2008), which is still the clearest introduction.</p>
</section>
<section>
  <h2>Delay is the troublemaker</h2>
  <p>A balancing loop with a fast, accurate signal settles calmly. Add delay, so the system acts on old information, and it overshoots: it keeps heating after the room is warm, then keeps cooling after it's cold. Make the response stronger at the same time and the swings grow instead of fading. Meadows uses a car dealer ordering stock with a lag as the example. Turn up the delay slider and you get the same thing as a shower that is scalding, then freezing.</p>
  <div class="points">
    <div><h3>Balancing, no delay</h3><p>Gap closes smoothly. Most of the stability you see in the world, from body temperature to prices, works like this.</p></div>
    <div><h3>Balancing, long delay</h3><p>Overshoot and oscillation. Boom-and-bust hiring, inventory cycles, over-steering a car.</p></div>
    <div><h3>Reinforcing</h3><p>Small gaps grow until something external stops them: the speaker's limit, the size of the market, the run on the bank ending in collapse.</p></div>
  </div>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Real systems have many loops at once, and which one dominates can switch: a viral product grows (reinforcing) until it saturates its market (balancing). Labelling a loop is easy; working out its delay and strength is the hard, empirical part. Be wary of loop diagrams drawn from intuition alone.</p>
  <div class="try"><h3>Try it</h3><p>Pick one situation you're in that keeps swinging back and forth (sleep schedule, budget, team workload). Write down what is measured, who acts on it, and how long the gap is between the change and the reaction. Is the fix a faster signal or a gentler response?</p></div>
</section>`,

'leverage': `
<section>
  <h2>What it says</h2>
  <p>A lever converts a small force over a long distance into a large force over a short one. Archimedes worked out the law of the lever (effort × effort-arm = load × load-arm) and is said to have boasted, "Give me a place to stand and I will move the Earth." As a mental model, leverage asks: <em>what multiplies my input?</em> Effort applied without leverage produces results in proportion to the effort. Effort applied through a lever produces results in proportion to the effort times the length of the arm.</p>
  <div class="math">lifts when:  effort × effort-arm  ≥  load × load-arm
advantage =  effort-arm ÷ load-arm</div>
  <p>Naval Ravikant's 2018 essay-thread "How to Get Rich (without getting lucky)" popularised the modern split: labour and capital, which need someone else's permission, and code and media, which need nobody's permission and cost nothing to copy.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <p>You answer the same customer question by email 30 times a week. Writing a help article takes 3 hours once; after that, each answer costs a link. The article is the long arm. Put the fulcrum near the load (understand the problem well enough to write it once) and the effort side gets cheap. The same applies to a checklist, a script, a template or a recorded explanation.</p>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Leverage amplifies mistakes as easily as good work: a bug in widely used code, a bad post that spreads, borrowed money on a bad bet. It also always charges something on the other side, whether that's distance in physics, build time in code or risk in finance. In the scene you'll see that the longer the effort arm, the further your end has to travel. People who talk about leverage while ignoring that cost are usually selling something.</p>
  <div class="try"><h3>Try it</h3><p>List three tasks you repeat every week. For each, name the lever that could multiply it (code, a document, delegation, money, an audience) and the up-front "distance" you'd pay to build it. Do the one with the best ratio first.</p></div>
</section>`,

'bottlenecks': `
<section>
  <h2>What it says</h2>
  <p>In any chain of dependent steps, throughput is set by the slowest one, which is called the constraint or bottleneck. Work piles up in front of it, and the steps after it sit waiting. Speeding up a step that isn't the bottleneck makes no difference to output; it just grows the pile in front of the constraint.</p>
  <p>This is the core of Eliyahu Goldratt's <em>Theory of Constraints</em>, introduced in his 1984 business novel <em>The Goal</em>, where a plant manager learns it from a scout troop hike: the whole troop moves at the pace of the slowest walker, Herbie. Goldratt's five focusing steps: <strong>identify</strong> the constraint, <strong>exploit</strong> it (never let it sit idle), <strong>subordinate</strong> everything else to it, <strong>elevate</strong> it (add capacity), then <strong>repeat</strong>, because the bottleneck moves.</p>
</section>
<section>
  <h2>An everyday example</h2>
  <div class="points">
    <div><h3>Software team</h3><p>Developers ship pull requests faster than one reviewer can read them. Hiring more developers lengthens the review queue. Adding reviewers, or making changes smaller, raises output.</p></div>
    <div><h3>Your week</h3><p>If the scarce thing is two hours of focused attention, saving 20 minutes on email does nothing for the project. Protecting the focus block does.</p></div>
    <div><h3>A kitchen</h3><p>Ten cooks, one oven. Prep speed doesn't matter; whatever keeps the oven full all evening does.</p></div>
  </div>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>Real systems are noisy: rates vary, and a step that is usually fine can become the constraint for a day. Sometimes the constraint isn't a station at all but a policy, such as a batch size or an approval rule. And a pile isn't always in front of the true bottleneck if work is being pushed in faster than it's pulled. Look for where work waits, then check the rates.</p>
  <div class="try"><h3>Try it</h3><p>Speed up Glue three times and watch the exit rate. Then speed up Paint until the bottleneck moves. Now map one process you're part of as 3–5 steps, guess the rate of each, and look for the pile. Where does work wait longest?</p></div>
</section>`,

'regret-minimization': `
<section>
  <h2>What it says</h2>
  <p>When a decision is big, uncertain and personal, project yourself to the end of your life and ask which choice you'd regret less. Jeff Bezos described using this "regret minimization framework" in 1994, when deciding whether to leave a well-paid job at D. E. Shaw to start an online bookshop: "I knew that when I was 80 I was not going to regret having tried this... I knew the one thing I might regret is not ever having tried."</p>
  <p>It works because it changes the timescale. In the moment, the vivid fear is of failing and looking foolish. From 80, short-term embarrassment fades and the unanswered "what if?" stays.</p>
</section>
<section>
  <h2>Why the scale tips over time</h2>
  <p>Psychologists Thomas Gilovich and Victoria Medvec (1995, <em>The experience of regret: what, when, and why</em>) found that in the short term people regret their actions more, but looking back over a lifetime they regret their inactions more, by roughly two to one in their surveys. Regret for things done tends to fade: we explain them, learn from them and move on. Regret for things not done grows, because the imagined alternative stays perfect. The curves in the scene are illustrative and show only that shape; the exact weights are invented.</p>
  <div class="math">regret(tried, failed)  : high at first, fades
regret(never tried)    : small at first, grows
choose the path with the lower weight at age 80</div>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>It's a tool for choices where the downside is survivable and the main cost is fear. It's poor at weighing irreversible harm, such as risking your health, someone else's money or a family's security, because the 80-year-old version of you also lives with those consequences. It also ignores the person who would have been affected if you didn't do it. Use it alongside inversion and margin of safety, not instead of them.</p>
  <div class="try"><h3>Try it</h3><p>Name one thing you've been putting off because you might fail. Write two sentences from yourself at 80: one if you tried and it didn't work, one if you never tried. Which one hurts more to read? Then check the downside: is failure survivable?</p></div>
</section>`,

'latticework': `
<section>
  <h2>What it says</h2>
  <p>Charlie Munger, in his 1994 talk at USC Business School ("A Lesson on Elementary, Worldly Wisdom"), argued that isolated facts don't stick and don't help: "You've got to have models in your head. And you've got to array your experience, both vicarious and direct, on this latticework of models." He added the warning that goes with it: "To a man with a hammer, everything looks like a nail." One model, applied to everything, distorts what you see.</p>
  <p>The latticework is the habit of reaching for several models at once and noticing where they agree, where they conflict, and what each one sees that the others miss.</p>
</section>
<section>
  <h2>How to use the lattice</h2>
  <div class="points">
    <div><h3>Collect</h3><p>Learn the big ideas from many fields, which is what the last 19 days were for. Depth in one field plus a few key ideas from many others beats depth alone.</p></div>
    <div><h3>Cross-check</h3><p>When three models point the same way, act with confidence. When two disagree, you've found the part of the problem worth thinking about.</p></div>
    <div><h3>Sequence</h3><p>Models often chain: inversion finds the risk, second-order thinking traces it, margin of safety sizes the buffer.</p></div>
  </div>
</section>
<section>
  <h2>Where it breaks down</h2>
  <p>A long list of models can become a ritual: running through a checklist without actually understanding the situation. Models are simplifications, so which ones fit is a judgement call, and in the scene the links come from a fixed list, not from any real reasoning about your case. Over time the goal is fluency, so the right two or three come to mind without the checklist.</p>
  <div class="try"><h3>Try it</h3><p>Write down one problem you're facing this week. Pick three models from this hub that apply. For each, write one sentence about what it tells you. Where do they agree, and where do they pull in different directions?</p></div>
</section>`,

'hanlons-razor': `
<section>
  <h2>A joke submission that stuck</h2>
  <p>Robert J. Hanlon sent the line to Arthur Bloch for <i>Murphy's Law Book Two</i> (1980), a collection of tongue-in-cheek laws about why things go wrong. The idea is older: Goethe wrote in 1774 that misunderstandings and neglect cause more trouble than wickedness, and Robert Heinlein made the same point in a 1941 story. It's called a "razor" because, like Occam's, it shaves away an explanation you don't need.</p>
  <p>Read "stupidity" generously. In practice it means ordinary error: not knowing, not noticing, forgetting, being overloaded, or having different priorities than you assumed.</p>
</section>

<section>
  <h2>The crowd is mostly harmless</h2>
  <div class="points">
    <div><h3>Base rates</h3><p>Mistakes are cheap and constant. Malice takes motive, effort and attention on you specifically. Across everyone who might have done it, the careless vastly outnumber the cruel.</p></div>
    <div><h3>You see outcomes, not intent</h3><p>A missed email looks identical whether it was ignored or buried. Your brain fills the gap with a story, and stories about villains are more vivid than stories about inboxes.</p></div>
    <div><h3>The costs are lopsided</h3><p>Wrongly accusing someone damages a relationship that may be hard to repair. Wrongly giving the benefit of the doubt is cheap and easy to revise once more evidence arrives.</p></div>
  </div>
</section>

<section>
  <h2>The key word is “adequately”</h2>
  <p>The razor is a starting assumption, not a verdict. It tells you to begin with error and move off it only when error stops explaining what you see. Drag the repeat slider above and watch the red group grow: one incident says little, but a pattern is evidence.</p>
  <div class="points">
    <div><h3>Repetition</h3><p>One bad merge is a mistake. The same person reverting your work six sprints in a row is a pattern that error explains poorly.</p></div>
    <div><h3>Incentives</h3><p>If the "mistake" always lands in the other person's favour, ask who benefits. Errors are random; self-serving errors are suspicious.</p></div>
    <div><h3>Adversarial settings</h3><p>Phishing emails, fraud and security incidents are full of people trying to look clumsy. There the base rate of malice is high, so the razor doesn't apply.</p></div>
  </div>
</section>

<section>
  <h2>Updating on a pattern</h2>
  <p>Start with the chance it was deliberate, the red share for the situation you picked (around 5%). Assume someone acting on purpose would do it again 90% of the time, and someone careless would repeat the same slip 30% of the time. Each repeat multiplies the odds toward malice by 3.</p>
  <div class="math">prior odds (malice : error)  = 0.05 : 0.95
each repeat multiplies by      0.90 / 0.30 = 3

after 1 time:    5%    after 4 times:  59%
after 2 times:  14%    after 5 times:  81%
after 3 times:  32%    after 6 times:  93%</div>
  <p>The exact numbers matter less than the shape: a low prior survives one incident, starts to wobble at three, and gives way by four or five. That's the razor working as intended.</p>
</section>

<section>
  <h2>Its neighbours</h2>
  <dl class="kin">
    <div><dt>Occam's razor</dt><dd>Prefer the explanation that needs the fewest assumptions. Malice needs a motive, a plan and a target; error needs only a person.</dd></div>
    <div><dt>Fundamental attribution error</dt><dd>We blame other people's behaviour on their character and our own on circumstances. Hanlon's razor is a deliberate correction for it.</dd></div>
    <div><dt>Grey's law</dt><dd>A reply in the spirit of Clarke: incompetence that is advanced enough looks the same as malice. Sometimes the effect on you is identical, and you should respond to the effect.</dd></div>
  </dl>
</section>
  `,

};
