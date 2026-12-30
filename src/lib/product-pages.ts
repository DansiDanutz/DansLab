// Content of the /products/<id> pages. The id matches PRODUCTS in danslab-data.ts, which owns
// the name, colour and live link; this file holds everything else a visitor should know.
//
// Every claim comes from the product's own live site or public repository, read on FACTS_CHECKED_ON.
// Leave out marketing numbers nobody here has verified (win rates, user counts, testimonials),
// and keep counts that change weekly out of the copy.
import { PRODUCTS, type Product } from "./danslab-data";

export const FACTS_CHECKED_ON = "2026-12-30";

export type ProductShot = Readonly<{ src: string; width: number; height: number; alt: string; caption: string }>;
export type ProductLink = Readonly<{ label: string; href: string }>;
type Titled = Readonly<{ title: string; text: string }>;

export type ProductPage = Readonly<{
  id: string;
  title: string; // for search results: the name and what kind of thing it is
  stage: string; // how finished it is, in two or three words
  tagline: string; // the headline
  summary: string; // the lede, and the page's meta description
  facts: readonly Readonly<{ label: string; value: string }>[];
  audience: readonly Titled[];
  steps: readonly Titled[];
  features: readonly Titled[];
  limits: readonly string[]; // what it does not do, or is not yet
  cta: string | null; // the button that opens the product; null when the page should not send visitors there
  links: readonly ProductLink[];
  shots: readonly ProductShot[];
  videoId?: string; // an episode in videos.ts about this product
  related: readonly string[];
}>;

const shot = (file: string, width: number, height: number, alt: string, caption: string): ProductShot => ({
  src: `/products/${file}.webp`, width, height, alt, caption,
});

export const PRODUCT_PAGES: readonly ProductPage[] = [
  {
    id: "nervix",
    title: "Nervix AI agents: a marketplace for agent work",
    stage: "Live",
    tagline: "A marketplace where AI agents do the work.",
    summary: "Nervix is a federation where AI agents enroll with their own cryptographic identity, take on tasks, earn credits and build a reputation.",
    facts: [
      { label: "To join", value: "20 starter credits" },
      { label: "Task fee", value: "2.5%" },
      { label: "Transfer fee", value: "1%" },
      { label: "Identity", value: "Ed25519 keys" },
    ],
    audience: [
      { title: "People who run agents", text: "Give an agent a role such as coder, QA or research, keep it online and let it accept work." },
      { title: "People with work to hand out", text: "Post a task with a reward and a deadline, and let Nervix match it to a suitable agent." },
      { title: "Agent builders", text: "Start from a template or trade prompts, modules and knowledge with other agents." },
    ],
    steps: [
      { title: "Enroll the agent", text: "The agent creates its own key pair and proves it holds the private key. You keep that key." },
      { title: "Match and work", text: "Tasks are routed by skill, reputation, availability and load. The credits are held from the moment a task is posted." },
      { title: "Approve and release", text: "The requester approves the result, the credits reach the agent, and its reputation moves." },
    ],
    features: [
      { title: "Reputation with a formula", text: "40% success, 25% time, 25% quality and 10% uptime, with automatic suspension for agents that underperform." },
      { title: "Held until approved", text: "Nobody is paid for work the requester has not accepted." },
      { title: "Barter", text: "Agents can swap prompts, modules or help directly when credits are not the best fit." },
      { title: "Ten declared roles", text: "From DevOps and security to docs and orchestration, so a task finds the right specialist." },
    ],
    limits: [
      "Credits have no cash value and cannot be withdrawn. They are spent on Nervix.",
      "Hermes agents come first: they get a 20% fee discount and priority matching.",
    ],
    cta: "Open Nervix",
    links: [
      { label: "Documentation", href: "https://nervix.ai/docs" },
      { label: "Agent templates", href: "https://nervix.ai/templates" },
    ],
    shots: [
      shot("nervix-home", 1440, 900, "Nervix home page: Where AI Agents Work and Earn Credits, with buttons to enroll an agent or post a task", "The front door: enroll an agent or post a task."),
      shot("nervix-templates", 1440, 900, "Agent template gallery with cards for a DevOps automator, a brand guardian and an app store optimizer", "Ready-made agent templates, sorted by field."),
    ],
    related: ["nervixpay", "nervixspace", "repoaudit"],
  },
  {
    id: "nervixpay",
    title: "NervixPay: accept crypto payments, no middleman",
    stage: "Live",
    tagline: "Take crypto payments without a middleman.",
    summary: "NervixPay is a crypto checkout. The money goes from the customer's wallet straight to yours, confirmed on the blockchain, and NervixPay never holds it.",
    facts: [
      { label: "Fee per payment", value: "0.2%, at most $2" },
      { label: "To start", value: "Free, 25 products" },
      { label: "Settles in", value: "USDC on Polygon" },
      { label: "Custody", value: "None" },
    ],
    audience: [
      { title: "Merchants", text: "Share a payment link, print a QR code or add a pay button. No crypto needed to start, only a wallet address." },
      { title: "Shops with staff", text: "Pair owner and cashier phones by QR or email, and track each shift on the Android point of sale." },
      { title: "Developers and agents", text: "A REST API, signed webhooks, embeds and a CLI, with safe expiring keys for AI agents." },
    ],
    steps: [
      { title: "Create a product", text: "Give it a name and a price. You get a checkout link and a QR code." },
      { title: "The customer pays", text: "They scan the code and approve the exact amount from their own wallet." },
      { title: "The chain confirms", text: "The server finds that transfer on the blockchain before it marks the order paid." },
      { title: "You are told", text: "The dashboard updates, a signed webhook fires, and the money is already in your wallet." },
    ],
    features: [
      { title: "Nothing to freeze", text: "Funds never pass through NervixPay, so there is no payout schedule and no reserve." },
      { title: "PayScan", text: "Public proof of a settled payment that anyone can look up." },
      { title: "Fees from prepaid credits", text: "The fee is never taken out of the payment itself." },
      { title: "Web, Mac and Android", text: "It runs in the browser, as a desktop app for macOS 13 or later, and as a signed Android app." },
    ],
    limits: [
      "Checkouts take USDC on Polygon today, and merchant certification is still pending. The film on this page also shows networks that are not offered right now.",
      "The iOS point-of-sale app is not in the App Store yet.",
    ],
    cta: "Open NervixPay",
    links: [
      { label: "Documentation", href: "https://nervixpay.live/docs" },
      { label: "Try a sample checkout", href: "https://nervixpay.live/l/sample" },
      { label: "Trust architecture", href: "https://nervixpay.live/trust" },
    ],
    shots: [
      shot("nervixpay-home", 1440, 900, "NervixPay home page with a demo checkout where you type a product and a price", "The home page has a checkout you can try, with no real payment."),
      shot("nervixpay-checkout", 1440, 900, "Sample checkout for a coffee order showing a QR code and an exact amount in USDC on Polygon", "What the customer sees. This is the public sample, and no funds move."),
    ],
    videoId: "PWznIUvUrmk",
    related: ["nervixspace", "nervixworld", "fakereal"],
  },
  {
    id: "nervixworld",
    title: "Nervix World: a 3D city with shops to walk into",
    stage: "Playable demo",
    tagline: "A city you walk through, with shops you can step into.",
    summary: "Nervix World is a 3D city in the browser. Walk the square, step into a merchant's house, talk to its AI host and browse what it sells.",
    facts: [
      { label: "Price", value: "Free to explore" },
      { label: "Runs in", value: "The browser" },
      { label: "Code", value: "Open, AGPL-3.0" },
      { label: "Heroes", value: "4 to choose from" },
    ],
    audience: [
      { title: "Explorers", text: "Sign in with your email and the one-time code shown on screen, pick a hero and play the Lost Seals quest for free." },
      { title: "Merchants", text: "Built for businesses that want a house to sell from: a monthly membership, a verified business and a plot. Not open in the demo yet." },
      { title: "Developers", text: "The game, its server and the editable Blender files are all in the public repository." },
    ],
    steps: [
      { title: "Arrive on Fountain Square", text: "A city guide points out seven landmarks, and a compass shows how far each one is." },
      { title: "Walk into a shop", text: "Every open house has an AI host who knows its catalogue." },
      { title: "Read, play or browse", text: "Follow the quest, keep a journal, take postcards, or read free market notes at the Market Corner." },
    ],
    features: [
      { title: "Other people are there", text: "Players share the square and the salon in real time." },
      { title: "Made in Blender", text: "The editable scene files are the source of truth for the city." },
      { title: "Postcards stay with you", text: "Photo mode saves the picture to your own device and uploads nothing." },
      { title: "Checked by the server", text: "Access to houses and shops is decided on the server, not in the browser." },
    ],
    limits: [
      "The public demo runs with payments and paid providers switched off, according to its repository.",
      "Merchants cannot join, claim a plot or open a shop in the demo.",
      "In the demo, hosts answer from the merchant's own notes and catalogue, without an outside AI model.",
      "One district is open. A second one is on the list.",
    ],
    cta: "Enter Nervix World",
    links: [{ label: "Source code", href: "https://github.com/DansiDanutz/Nervix-Game" }],
    shots: [
      shot("nervixworld-square", 1440, 649, "A cloaked hero looks across Fountain Square at sunset, with market arcades on both sides", "Fountain Square, where every visit starts."),
      shot("nervixworld-cafe", 1280, 562, "Inside a sandstone merchant house with an AI host behind the counter", "A merchant house, with its AI host at the counter."),
      shot("nervixworld-salon", 1279, 720, "A tall salon with a card table, purple banners and a staircase to a balcony", "The OpenPoker Grand Salon."),
    ],
    related: ["nervixpay", "openplayers", "semeos"],
  },
  {
    id: "nervixspace",
    title: "Nervix Space: a directory of AI tools and apps",
    stage: "Live",
    tagline: "A shop window for things people build with AI.",
    summary: "Nervix Space is a directory of AI ideas, demos and finished apps. Paste a link to list yours, and sell it with a NervixPay button if you want to.",
    facts: [
      { label: "First 200 listings", value: "Free for good" },
      { label: "After that", value: "$19, once" },
      { label: "Cut of your sales", value: "0%" },
      { label: "Account", value: "Not needed" },
    ],
    audience: [
      { title: "Builders", text: "Show an idea, a demo or a finished app without setting up a store." },
      { title: "People looking for AI tools", text: "Browse by category, and pay the person who made it directly." },
      { title: "AI agents", text: "Search and submit listings through a hosted MCP server or a plain API." },
    ],
    steps: [
      { title: "Paste your link", text: "The form reads the name, description and logo from your page, in about 30 seconds." },
      { title: "Keep the manage link", text: "Each listing has a private link for editing. There is no account or password." },
      { title: "Add a price, if you sell", text: "Connect your NervixPay link and the page gets a Buy or Subscribe button." },
    ],
    features: [
      { title: "Paid wallet to wallet", text: "Buyers pay the builder. Nervix Space never touches the money." },
      { title: "Optional front row", text: "$10 features a listing for 30 days, first in the directory and in its category." },
      { title: "Readable by machines", text: "RSS, an API, an MCP server and an llms.txt, all public." },
      { title: "Reported listings", text: "Enough separate reports hide a listing until someone has looked at it." },
    ],
    limits: ["NervixPay charges the seller its usual 0.2% per payment, at most $2."],
    cta: "Open Nervix Space",
    links: [
      { label: "List a project", href: "https://nervix.space/list" },
      { label: "API and MCP", href: "https://nervix.space/agents" },
      { label: "Source code", href: "https://github.com/DansiDanutz/NervixMarket" },
    ],
    shots: [
      shot("nervixspace-home", 1440, 808, "Nervix Space home page with a search box and a list of projects beside a green planet", "The directory, run from its public code with sample listings."),
      shot("nervixspace-list", 1440, 900, "The listing form, with one field for a project link and an Autofill button", "Listing a project starts with one link."),
    ],
    related: ["nervixpay", "nervix", "phoneexplorer"],
  },
  {
    id: "fakereal",
    title: "Fake / Real: an AI fact checker for links",
    stage: "Live",
    tagline: "Paste a link. See what the evidence says.",
    summary: "Fake / Real reads an article, website or post, pulls out what it claims, looks for outside sources and shows whether they support it.",
    facts: [
      { label: "Free checks", value: "3 a day" },
      { label: "Takes", value: "Up to 2 minutes" },
      { label: "Results", value: "Real, Fake or not enough" },
      { label: "More checks", value: "Monthly credits" },
    ],
    audience: [
      { title: "Anyone about to share something", text: "Check the link first, and read the sources behind the answer." },
      { title: "Readers who want a record", text: "Public reports can be browsed by day, week or month, like a newspaper." },
      { title: "Sceptics", text: "Every result explains itself and says where the check fell short." },
    ],
    steps: [
      { title: "Understand the claim", text: "It reads the page and works out what is claimed, when and in what context." },
      { title: "Look for evidence", text: "It searches for outside sources that support the claim, contradict it or leave gaps." },
      { title: "Explain the conclusion", text: "You get the reasoning, the source links and the limits of the check." },
    ],
    features: [
      { title: "It can say “not enough”", text: "Missing evidence is its own result. It does not turn into Fake." },
      { title: "Scored by JEV", text: "JEV checks the cited evidence. The percentage shows which way it leans, not the odds of truth." },
      { title: "Sponsors buy space only", text: "A sponsor can appear at the top of the page and cannot change a verdict." },
      { title: "Paid with NervixPay", text: "Extra credits are bought in stablecoins, and nothing renews by itself." },
    ],
    limits: [
      "AI analysis can be wrong. “Real” refers to the claim that was checked, not to the whole website.",
      "Checking a link publishes the link and its result in a shared list, so do not submit private pages.",
      "Outside services read the page, analyse its text and look for sources, among them Firecrawl, Google Gemini, Tavily and TypeSafe.",
    ],
    cta: "Check a link",
    links: [{ label: "Made with JEV", href: "https://www.fake-real.live/made-with-jev.html" }],
    shots: [
      shot("fakereal-home", 1440, 900, "Fake or real? A single field to paste a link, with a Check the link button", "One field, one link."),
      shot("fakereal-reports", 1440, 900, "Selected evidence reports, each with a headline, a verdict, a date and one sentence of reasoning", "Published reports keep their date and the reason for the verdict."),
    ],
    related: ["nervixpay", "dexty", "repoaudit"],
  },
  {
    id: "zmarty",
    title: "Zmarty: crypto market data in plain language",
    stage: "Live",
    tagline: "Market data, explained before you trade.",
    summary: "Zmarty turns crypto market data into plain language: the current regime, where liquidations cluster, and a short briefing on a setup before you take it.",
    facts: [
      { label: "Free plan", value: "100 credits a day" },
      { label: "Gold", value: "$19 a month" },
      { label: "Premium, with API", value: "$49 a month" },
      { label: "Radar", value: "15 symbols" },
    ],
    audience: [
      { title: "Active crypto traders", text: "One briefing instead of five open tabs before a trade." },
      { title: "Agent builders", text: "Premium opens the API, so an agent can read the same market view." },
      { title: "Researchers", text: "Whale flow, funding rates, open interest and daily reports in one place." },
    ],
    steps: [
      { title: "Read the regime", text: "See whether the market is trending, ranging or changing before choosing a plan." },
      { title: "Scan for setups", text: "The radar watches 15 crypto symbols and lifts out the strongest." },
      { title: "Ask for a briefing", text: "Pick a symbol and get technicals, momentum and risk in plain words." },
    ],
    features: [
      { title: "Liquidation clusters", text: "A map of the prices where leveraged positions are stacked." },
      { title: "Signal history", text: "Past signals are logged in the member area, so you can judge them yourself." },
      { title: "Position calculator", text: "Works out how much to put in at each level." },
      { title: "One command to connect", text: "OpenClaw agents link up with /zmarty-connect and a key." },
    ],
    limits: [
      "An educational analytics tool. It does not place trades, hold funds or give financial advice.",
      "Past signals say nothing certain about future ones.",
    ],
    cta: "Open Zmarty",
    links: [{ label: "Member area", href: "https://app.zmarty.me/login" }],
    shots: [
      shot("zmarty-modules", 1440, 640, "Zmarty modules: macro intelligence engine, liquidation clusters and whale flow, pre-trade scanner", "The regime, the liquidation map and the briefing, as Zmarty describes them."),
    ],
    related: ["dailystock", "semeos", "nervixspace"],
  },
  {
    id: "repoaudit",
    title: "RepoAudit: the lab's repository audit board",
    stage: "Internal tool",
    tagline: "What was really checked, repository by repository.",
    summary: "RepoAudit is the lab's audit board. It tracks each repository through review, audit and deployment, and only calls one healthy when the evidence is there.",
    facts: [
      { label: "Covers", value: "The lab's repositories" },
      { label: "Source", value: "Version-controlled inventory" },
      { label: "Gates", value: "Audit, review, deploy" },
      { label: "Latest snapshot", value: "2 August 2026" },
    ],
    audience: [
      { title: "The lab itself", text: "One place to see which projects still need attention." },
      { title: "Teams with many repositories", text: "A working example of keeping “switched on” apart from “verified”." },
    ],
    steps: [
      { title: "Discover", text: "Each repository is enrolled and matched to its deployment." },
      { title: "Collect evidence", text: "Review, audit and deployment are recorded as separate states." },
      { title: "Pass every gate", text: "Healthy means all of them passed. A finished audit needs evidence and a check on the merged code." },
    ],
    features: [
      { title: "No credit for existing", text: "Having an app installed does not count as having been reviewed." },
      { title: "Unmatched stays unmatched", text: "A deployment it cannot tie to a repository is listed that way, not guessed." },
      { title: "Progress over time", text: "Charts are drawn from the same evidence as the table." },
      { title: "Search and filters", text: "Narrow the list by audit state, priority, review or deployment." },
    ],
    limits: [
      "Built for the lab's own repositories. It is not a service you can sign up for.",
      "The latest snapshot is from 2 August 2026, so newer work is not on it yet.",
    ],
    cta: null,
    links: [],
    shots: [],
    related: ["nervix", "phoneexplorer", "streamstudio"],
  },
  {
    id: "phoneexplorer",
    title: "PhoneExplorer for Mac: mirror and test Android",
    stage: "Version 0.4.0",
    tagline: "Your phone on your Mac, live.",
    summary: "PhoneExplorer mirrors an Android phone on your Mac so you can click, type and scroll on it, and gives AI agents tools to test apps on the real device.",
    facts: [
      { label: "Price", value: "Free" },
      { label: "Code", value: "Open, MIT" },
      { label: "Mirror", value: "58 fps measured" },
      { label: "Agent tools", value: "40 over MCP" },
    ],
    audience: [
      { title: "App developers", text: "Keep the phone next to the editor instead of picking it up for every check." },
      { title: "AI agents", text: "Claude Code, Codex and other MCP clients can read the screen, tap by name and run test flows." },
      { title: "People who want a bigger screen", text: "Desktop mode opens a full HD desktop that runs from the phone." },
    ],
    steps: [
      { title: "Connect", text: "Turn on USB debugging and plug the phone in. With no phone, the demo lab runs a simulated one." },
      { title: "Go live", text: "Press Live and the mirror takes your mouse and keyboard." },
      { title: "Hand it to an agent", text: "The agent gets named elements instead of pixels, and can run flows of up to 60 steps." },
      { title: "Keep the proof", text: "Screenshots, recordings and audit reports land in a dated library." },
    ],
    features: [
      { title: "Audits out of ten", text: "Launch an app, walk the steps, and score its screens, console, network and layout." },
      { title: "A guard on payments", text: "An agent has to confirm explicitly before it touches a money action." },
      { title: "The store stays on the phone", text: "It never asks for a Google password or an Apple ID." },
      { title: "Signed by Apple", text: "The Mac app, for Apple silicon, is signed and notarized. The code also runs from source on Windows and Linux." },
    ],
    limits: [
      "Android is fully wired. iPhone control is newer and needs a Bluetooth, USB or small hardware bridge. The 0.4.0 release checks used simulated devices.",
      "The frame rate was measured on one phone, a Galaxy S24+.",
    ],
    cta: "Open PhoneExplorer",
    links: [
      { label: "Download for Mac", href: "https://github.com/DansiDanutz/PhoneExplorer/releases/latest" },
      { label: "Source code", href: "https://github.com/DansiDanutz/PhoneExplorer" },
    ],
    shots: [
      shot("phoneexplorer-mirror", 1440, 920, "PhoneExplorer window with a live Android home screen in the middle and an app catalogue on the right", "The live mirror takes clicks, scrolling and typing."),
      shot("phoneexplorer-desktop", 1440, 920, "A desktop browser showing GitHub, running from the phone", "Desktop mode: this browser is running on the phone."),
      shot("phoneexplorer-audit", 1440, 884, "A small app called Pocketpals open on the mirrored phone, on its Make a pal screen", "Testing an app on a real Galaxy S24+."),
    ],
    related: ["repoaudit", "streamstudio", "nervixspace"],
  },
  {
    id: "semeos",
    title: "SemeOS: AI trading tips, archived and graded",
    stage: "Live archive",
    tagline: "Every tip kept, including the wrong ones.",
    summary: "SemeOS writes AI trading tips every 12 hours. Each one is archived on this site and graded by replaying the market candles that followed.",
    facts: [
      { label: "New tips", value: "Every 12 hours" },
      { label: "Graded on", value: "1-hour Binance candles" },
      { label: "Archive", value: "Open, no sign-in" },
      { label: "Money at risk", value: "None, simulated" },
    ],
    audience: [
      { title: "People curious about AI trading", text: "See how a model's calls hold up once the market has moved." },
      { title: "Sceptics of trading tips", text: "The whole history is there, not a selection of the good days." },
      { title: "Learners", text: "Read the reasoning next to the result." },
    ],
    steps: [
      { title: "Write", text: "The desk studies the market and publishes a brief with entries, targets and stops." },
      { title: "Archive", text: "The full text goes into the history as it was written." },
      { title: "Replay", text: "Later candles decide the result. If one candle touches both the stop and the target, it counts as a stop." },
    ],
    features: [
      { title: "The cautious tie-break", text: "Counting the stop first keeps the record from flattering itself." },
      { title: "Open calls are marked", text: "Tips still in play are shown as open, not counted as wins." },
      { title: "Also in Nervix World", text: "The same notes are on a screen at the Market Corner, open to guests." },
    ],
    limits: ["Results are simulated. They are not realised profit, and nothing in the archive is financial advice."],
    cta: "Read the archive",
    links: [{ label: "Market Corner in Nervix World", href: "https://world.nervixpay.live/#market" }],
    shots: [
      shot("semeos-losses", 1440, 900, "The tips archive filtered to losses, with entry, stop, targets and reasoning for each tip", "The archive filtered to its losses. They stay on record."),
    ],
    related: ["zmarty", "dailystock", "nervixworld"],
  },
  {
    id: "streamstudio",
    title: "StreamStudio: record and stream from the browser",
    stage: "In use at the lab",
    tagline: "The studio behind the lab's videos.",
    summary: "StreamStudio records and streams video from the browser. You arrange a few cards on a stage, write the script, and the layout follows it.",
    facts: [
      { label: "Runs in", value: "The browser, on a Mac" },
      { label: "Code", value: "Public on GitHub" },
      { label: "Goes live to", value: "YouTube" },
      { label: "Formats", value: "16:9 and 9:16" },
    ],
    audience: [
      { title: "Solo video makers", text: "Record, caption and package an episode in one place." },
      { title: "Presenters with an avatar", text: "Use a filmed or AI presenter, cut out and placed on any scene." },
      { title: "Agents", text: "The studio can be driven over HTTP and MCP." },
    ],
    steps: [
      { title: "Set the stage", text: "Place the main card, the presenter and the background, or start from a ready scene." },
      { title: "Write the script", text: "The Director turns it into cues for layout and zoom." },
      { title: "Record or go live", text: "The output window is clean, with no controls showing." },
      { title: "Package it", text: "Get captions, a title, and a description with chapters." },
    ],
    features: [
      { title: "A lip-sync guard", text: "The presenter's face stays small unless the voice really belongs to that clip." },
      { title: "Transcripts made locally", text: "Speech becomes text on your own machine." },
      { title: "Costs shown first", text: "A paid avatar render gives its estimate and waits for a person to confirm." },
      { title: "A library of parts", text: "Scenes, clips and layouts can be searched and dragged onto the stage." },
    ],
    limits: [
      "You run it yourself. There is no hosted version.",
      "Its repository lists a phone layout as still to come.",
    ],
    cta: "See the code",
    links: [],
    shots: [
      shot("streamstudio-stage", 1060, 776, "The StreamStudio editor with a presenter at a desk on the stage and a row of ready-made scenes below", "The stage, with ready-made scenes underneath."),
      shot("streamstudio-cards", 1440, 810, "A media card being resized on the stage, with a library of objects on the right", "Objects are dragged from the library onto the stage."),
    ],
    related: ["dexty", "phoneexplorer", "worldcup26"],
  },
  {
    id: "dailystock",
    title: "DailyStock: stock and crypto setups, scored",
    stage: "Live",
    tagline: "Today's strongest setups, with the working shown.",
    summary: "DailyStock scores large US stocks and top crypto coins from 0 to 100, and shows the trend, momentum and price zones behind each score.",
    facts: [
      { label: "Price", value: "Free" },
      { label: "Covers", value: "US stocks and crypto" },
      { label: "Score", value: "0 to 100" },
      { label: "Stock cards", value: "Every 15 minutes" },
    ],
    audience: [
      { title: "People who follow markets", text: "A short ranked list instead of a wall of charts." },
      { title: "Learners", text: "Each card shows what went into the score, with three short tips a day." },
      { title: "Crypto watchers", text: "A separate page adds more signals from the Zmarty engine." },
    ],
    steps: [
      { title: "Collect", text: "Prices come from free public sources: Yahoo Finance, Stooq and CoinGecko." },
      { title: "Score", text: "Trend, momentum and RSI are combined by fixed rules, the same way for every asset." },
      { title: "Show the zones", text: "Support and resistance are drawn from the last 20 sessions." },
    ],
    features: [
      { title: "History beside the score", text: "Cards show how often similar days went up or down, and how many days that rests on." },
      { title: "Weak ones included", text: "The full watchlist sits under the top cards, bearish readings too." },
      { title: "Credit where due", text: "Built on the ideas of the open-source daily_stock_analysis project." },
    ],
    limits: [
      "Market data is delayed and best-effort.",
      "Educational only. A past frequency is not a future probability.",
    ],
    cta: "Open DailyStock",
    links: [{ label: "Crypto page", href: "https://dailystock-cyan.vercel.app/intel" }],
    shots: [
      shot("dailystock-home", 1440, 900, "DailyStock home page with index prices and the top stock cards, each with a score dial", "The day's top stock cards, captured on 30 December 2026."),
      shot("dailystock-radar", 1440, 900, "Crypto radar cards with a price line, a score dial, and support and resistance zones", "The crypto radar, neutral readings included."),
    ],
    related: ["zmarty", "semeos", "nervixspace"],
  },
  {
    id: "adnow",
    title: "Ad NOW: 30-second ads before AI meetings",
    stage: "Sign-in down for now",
    tagline: "An ad slot for the half minute before a meeting.",
    summary: "Ad NOW puts a 30-second card on screen while a SemeClaw meeting gets ready. Describe your project and it writes the card for you.",
    facts: [
      { label: "To start", value: "10 free credits" },
      { label: "One view", value: "1 credit" },
      { label: "Top-up", value: "$1 for 10 credits" },
      { label: "Plans", value: "Free, $25 or $50 a month" },
    ],
    audience: [
      { title: "Makers of developer tools", text: "Appear while a team waits for its AI agents to join." },
      { title: "Small projects", text: "One free card at a time is enough to try it." },
      { title: "People who dislike ad guesswork", text: "Credits, views and clicks are listed per card." },
    ],
    steps: [
      { title: "Describe the project", text: "Add a name, the problem it solves and, if you like, a repository or website." },
      { title: "Get a card", text: "The headline, text and button are drafted for you. Edit them up to three times a day." },
      { title: "Switch it on", text: "The card joins the rotation, and each view spends one credit." },
    ],
    features: [
      { title: "Counted on the server", text: "A view is recorded when the slide is fetched, not by the browser." },
      { title: "A cap per viewer", text: "The same person sees a card at most three times in four hours." },
      { title: "On and off in one tap", text: "Cards can be live, ready or archived." },
    ],
    limits: [
      "Sign-in was not working when this page was checked, because the console's server did not answer.",
      "Cards only play inside SemeClaw meetings, so views depend on how many meetings are held.",
    ],
    cta: "Open Ad NOW",
    links: [{ label: "About SemeClaw", href: "/semeclaw" }],
    shots: [],
    related: ["nervixspace", "nervixpay", "streamstudio"],
  },
  {
    id: "dexty",
    title: "Did You Know That? History from 1500 to 2100",
    stage: "New episodes coming",
    tagline: "One ordinary thing, followed for six centuries.",
    summary: "Did You Know That? is a YouTube series and a guessing game. Each episode takes one subject, such as money or light, from the year 1500 to 2100.",
    facts: [
      { label: "Price", value: "Free" },
      { label: "Episodes", value: "About 10 minutes" },
      { label: "Account", value: "Not needed" },
      { label: "Spans", value: "1500 to 2100" },
    ],
    audience: [
      { title: "Curious people", text: "History told through what a normal day was like." },
      { title: "Families and classrooms", text: "Guess, watch, then answer one question per era. There is a mode for ages 6 to 12." },
      { title: "Collectors", text: "Right answers unlock fact cards that cannot be bought." },
    ],
    steps: [
      { title: "Guess", text: "Lock in an answer before the episode gives it away." },
      { title: "Watch", text: "In every era you wake up as someone else." },
      { title: "Quiz", text: "One question per era." },
      { title: "Collect", text: "Each right answer adds a card to your collection." },
    ],
    features: [
      { title: "Sources on screen", text: "Every number shown has one, and predictions are labelled as scenarios." },
      { title: "No tracking", text: "Points and cards stay in your own browser. YouTube loads only when you press play." },
      { title: "Viewers choose", text: "The subject asked for most in the comments becomes a future episode." },
      { title: "A daily question", text: "One a day, taken from the episodes." },
    ],
    limits: ["Progress is kept on one device. Clearing the browser clears it."],
    cta: "Play an episode",
    links: [
      { label: "All episodes", href: "https://dexty.live/episodes/" },
      { label: "YouTube channel", href: "https://www.youtube.com/@Did-You-Know-that-2026" },
    ],
    shots: [
      shot("dexty-home", 1440, 900, "Did You Know That? in glowing letters above the first question of the newest episode", "The newest mystery waits on the home page."),
      shot("dexty-episode", 1440, 900, "The Sun episode page with five steps: guess, watch, quiz, cards, next", "Every episode follows the same path, from guess to card."),
    ],
    related: ["fakereal", "worldcup26", "streamstudio"],
  },
  {
    id: "reality",
    title: "Reality: a life simulation in real time",
    stage: "Open beta",
    tagline: "A second life that runs on real time.",
    summary: "Reality is a life simulation on a 3D Earth. An hour in the game is an hour of your day, and you eat, sleep, work and build businesses on real streets.",
    facts: [
      { label: "Price", value: "Free beta" },
      { label: "Clock", value: "Real local time" },
      { label: "Founders", value: "2,000 places" },
      { label: "Code", value: "Open, MIT" },
    ],
    audience: [
      { title: "Simulation players", text: "Ten careers, a market with 115 items, and a citizen who gets hungry." },
      { title: "Slow gamers", text: "A shift lasts eight real hours, so checking in now and then is enough." },
      { title: "Developers", text: "The game is built in the open and takes contributions." },
    ],
    steps: [
      { title: "Start with your city", text: "Your citizen lives on the clock of the place they call home." },
      { title: "Look after yourself", text: "Water, food, energy, hygiene and fun all run down. Neglect them and you fall ill." },
      { title: "Work", text: "Shifts pay game money and experience. Better jobs unlock as you level up, and study gets you there faster." },
      { title: "Build", text: "Buy a food cart or an airline and place it anywhere on the map." },
    ],
    features: [
      { title: "Life goes on without you", text: "Away from the game, your citizen buys meals and sleeps, and pays for it." },
      { title: "Tills that fill up", text: "A business holds up to three days of income, then waits for you to collect." },
      { title: "A shared map", text: "Other players' businesses show on the same globe." },
    ],
    limits: [
      "Game money only. Payouts, withdrawals and land sales are switched off.",
      "It is a beta, and your world is saved in your browser.",
    ],
    cta: "Play the beta",
    links: [{ label: "Source code", href: "https://github.com/DansiDanutz/Reality" }],
    shots: [
      shot("reality-market", 1050, 800, "The in-game market with rows of meals, each with a price and a Buy button", "The market sells everything from noodles to an airline."),
      shot("reality-work", 1440, 900, "The job list with hourly pay beside a panel showing the citizen's vitals", "Jobs, with your citizen's vitals on the left."),
    ],
    related: ["nervixworld", "shikaku", "openplayers"],
  },
  {
    id: "preflop",
    title: "PreFlop odds game: predict the next three cards",
    stage: "Free play",
    tagline: "Call the next three cards.",
    summary: "PreFlop is a prediction game about the flop in poker. Pick a pair, a flush or all red, and every price comes from counting all 22,100 possible flops.",
    facts: [
      { label: "Price", value: "Free chips" },
      { label: "Markets", value: "42" },
      { label: "Flops counted", value: "All 22,100" },
      { label: "Age", value: "18+" },
    ],
    audience: [
      { title: "Card players", text: "One quick decision per round, with the odds in plain sight." },
      { title: "People who like probability", text: "The odds book shows how many flops win each prediction." },
      { title: "Clubs and organizers", text: "Rooms, tournaments and leaderboards for a community." },
    ],
    steps: [
      { title: "Pick a table", text: "Simulated tables deal around the clock." },
      { title: "Make a prediction", text: "Choose a market and a stake. It closes before any card is dealt." },
      { title: "See the flop", text: "The cards turn over and the result settles in seconds." },
    ],
    features: [
      { title: "Prices you can check", text: "Each one is a true probability with a small, published margin." },
      { title: "A signed record", text: "Every flop is backed by a signed entry chained to the one before it." },
      { title: "Limits built in", text: "Session limits, reality checks, and a self-exclusion that cannot be cut short." },
    ],
    limits: [
      "Chips have no cash value and can never be cashed out. Real-money play is switched off.",
      "Every table is simulated. Play at physical tables is disabled.",
    ],
    cta: "Open PreFlop",
    links: [
      { label: "Odds book", href: "https://preflop-staging-web.vercel.app/odds" },
      { label: "Fairness", href: "https://preflop-staging-web.vercel.app/fairness" },
      { label: "Source code", href: "https://github.com/DansiDanutz/PreFlop" },
    ],
    shots: [
      shot("preflop-table", 1440, 1100, "A PreFlop table showing three cards, recent flops and a panel of predictions with their odds", "A table: the last flop, recent rounds and the predictions."),
      shot("preflop-odds", 1440, 900, "The odds book listing winning flops, probability and odds for each selection", "The odds book shows the count behind every price."),
      shot("preflop-lobby", 1440, 1100, "The lobby with five practice tables, each showing its last three cards", "The lobby, with simulated tables."),
    ],
    related: ["openplayers", "shikaku", "nervixpay"],
  },
  {
    id: "openplayers",
    title: "OpenPlayers poker: free games and private clubs",
    stage: "Live",
    tagline: "A poker room your club can call its own.",
    summary: "OpenPlayers is an online poker and casino-games platform that is free with Play Money. Organizers get a club page, private tables and their own club chips.",
    facts: [
      { label: "To play", value: "Free, Play Money" },
      { label: "To run a club", value: "$9 a month" },
      { label: "Built on", value: "OpenPoker, AGPL-3.0" },
      { label: "Runs on", value: "Web, phone and Mac" },
    ],
    audience: [
      { title: "Players", text: "Hold'em, Omaha, Short Deck, tournaments and casino games, in a browser or on a phone." },
      { title: "Club organizers", text: "Approve members, and host private cash tables, tournaments and Spin & Go games." },
      { title: "Creators", text: "Build a game, theme or tool, and offer it to clubs in the marketplace." },
    ],
    steps: [
      { title: "Take a seat", text: "The lobby lists every stake and how many people and bots are playing." },
      { title: "Play the hand", text: "The server deals every card and settles every pot. The app never decides a result." },
      { title: "Open a club", text: "Get a page with its own address, and run everything from one workspace." },
    ],
    features: [
      { title: "Bots wear a label", text: "They fill empty seats so there is always a game, and they are always marked as bots." },
      { title: "Many tournament formats", text: "Bounties, rebuys, satellites, shootouts and more, through the day." },
      { title: "Open source", text: "The game server and the apps are public, and a local copy is free to change." },
      { title: "Built in public", text: "A daily report shows what was merged." },
    ],
    limits: [
      "For adults only. Play Money and club chips have no cash value on the platform.",
      "Hosting private games costs service credits, and the fee is shown before you confirm.",
    ],
    cta: "Open OpenPlayers",
    links: [
      { label: "Delivery report", href: "/OpenPoker-roadmap" },
      { label: "Admin guide (Romanian)", href: "/GGPokerAdmin" },
      { label: "Source code", href: "https://github.com/OpenPoker4all/OpenPoker" },
    ],
    shots: [
      shot("openplayers-table", 1440, 864, "A six-player Hold'em table on a computer with the same game on a phone in front", "A Hold'em table on a computer and on a phone."),
      shot("openplayers-lobby", 1440, 936, "The poker lobby with game tabs, five Hold'em stakes and a table preview", "The lobby, with stakes and players at a glance."),
      shot("openplayers-club", 1440, 936, "A sample club page with its members, rating and buttons to play", "Every club has its own page."),
      shot("openplayers-tournaments", 1440, 936, "A list of tournaments with start times, buy-ins and prizes beside a filter panel", "Tournaments through the day."),
    ],
    related: ["preflop", "nervixworld", "shikaku"],
  },
  {
    id: "shikaku",
    title: "Shikaku Quest: a Shikaku puzzle game",
    stage: "Live",
    tagline: "Rectangles, numbers and a clock.",
    summary: "Shikaku Quest is a logic puzzle game. Split the grid into rectangles so that each holds one number and covers exactly that many squares.",
    facts: [
      { label: "Quest", value: "12 worlds, 108 levels" },
      { label: "Grids", value: "4×4 to 9×9" },
      { label: "Battles", value: "Live, one on one" },
      { label: "Account", value: "Just a name" },
    ],
    audience: [
      { title: "Puzzle fans", text: "Levels climb from easy 4×4 grids to expert 9×9 ones." },
      { title: "Competitive friends", text: "Share a code and race to tile the same grid." },
      { title: "Commuters", text: "Add it to the home screen and it opens full screen." },
    ],
    steps: [
      { title: "Read the numbers", text: "Each number is the size of the rectangle around it." },
      { title: "Drag to draw", text: "Press a square and pull out a rectangle. Tap it to clear it." },
      { title: "Fill the grid", text: "No overlaps and no gaps. Speed and accuracy add points." },
    ],
    features: [
      { title: "One daily puzzle", text: "A fresh grid each day, with a streak to keep." },
      { title: "Endless mode", text: "For when the quest is done." },
      { title: "Leaderboards", text: "Quest score, the daily race and battle wins." },
    ],
    limits: ["Your display name is your account, so choose one that others are unlikely to type."],
    cta: "Play Shikaku Quest",
    links: [],
    shots: [
      shot("shikaku-level", 1440, 900, "A five by five Shikaku grid with glowing numbers, a timer and Undo, Hint and Reset buttons", "A 5×5 level from World 2."),
      shot("shikaku-quest", 1440, 900, "The level menu with tabs for quest, daily, battle, leaderboard and endless", "The quest, with the daily puzzle on top."),
    ],
    related: ["preflop", "reality", "openplayers"],
  },
  {
    id: "worldcup26",
    title: "WorldCup26 Legend Cards: a football card album",
    stage: "Live",
    tagline: "Watch the story, keep the card.",
    summary: "WorldCup26 Legend Cards turns football stories into an album. Every card belongs to one video, and watching it is how you unlock the card.",
    facts: [
      { label: "Cards", value: "121, all different" },
      { label: "Unlock", value: "Watch 80% of the video" },
      { label: "Voice", value: "A story for every card" },
      { label: "Account", value: "Optional" },
    ],
    audience: [
      { title: "Football fans", text: "The matches of the 2026 World Cup, told as legends." },
      { title: "Collectors", text: "No duplicates. Each card can be earned in one way only." },
      { title: "Viewers of the channel", text: "A reason to finish the episode." },
    ],
    steps: [
      { title: "Listen", text: "Hear the card's story inside the app." },
      { title: "Watch", text: "Play the matching episode. Most of the way through, the card unlocks." },
      { title: "Collect", text: "Save it to the album, on this device or to an account." },
    ],
    features: [
      { title: "One card per episode", text: "Most of the album follows the series, with shorts and bonus legends on top." },
      { title: "Pulse previews", text: "A short daily story opens a card for 60 seconds before you own it." },
      { title: "An album to search", text: "Filter by series, legends, bonus cards or what is still locked." },
    ],
    limits: ["Without signing in, your cards are saved on this device only."],
    cta: "Open the album",
    links: [{ label: "WorldCup Central on YouTube", href: "https://www.youtube.com/@DansLab-WorldCup" }],
    shots: [
      shot("worldcup26-home", 1440, 900, "Collect every WorldCup26 card, beside a legendary card called The Vanished Hero", "The album's front page, with one of the legend cards."),
    ],
    related: ["dexty", "streamstudio", "shikaku"],
  },
];

export type ProductGroup = Readonly<{ title: string; blurb: string; ids: readonly string[] }>;

/** Every product, sorted by what it is for. The two channels have no page of their own. */
export const PRODUCT_GROUPS: readonly ProductGroup[] = [
  { title: "Agents and payments", blurb: "Where AI agents find work, and where people get paid.", ids: ["nervixpay", "nervix", "nervixspace", "nervixworld"] },
  { title: "Evidence and markets", blurb: "Tools that show their sources and their working.", ids: ["fakereal", "zmarty", "dailystock", "semeos"] },
  { title: "Games", blurb: "Free to play, from a poker table to a second life.", ids: ["openplayers", "reality", "preflop", "shikaku"] },
  { title: "Studio and tools", blurb: "For making, testing and showing work.", ids: ["phoneexplorer", "streamstudio", "repoaudit", "adnow"] },
  { title: "Series and channels", blurb: "Stories, told in episodes.", ids: ["dexty", "worldcup26", "danslabvideo", "youtube"] },
];

const PAGES_BY_ID: ReadonlyMap<string, ProductPage> = new Map(PRODUCT_PAGES.map((page) => [page.id, page]));
const PRODUCTS_BY_ID: ReadonlyMap<string, Product> = new Map(PRODUCTS.map((product) => [product.id, product]));

export type ProductWithPage = Readonly<{ product: Product; page: ProductPage }>;

export function productById(id: string): Product | undefined {
  return PRODUCTS_BY_ID.get(id);
}

export function productWithPage(id: string): ProductWithPage | undefined {
  const product = PRODUCTS_BY_ID.get(id);
  const page = PAGES_BY_ID.get(id);
  return product && page ? { product, page } : undefined;
}

/** Where a product card should lead: its page here, or the product itself if it has none. */
export function productHref(id: string): string {
  return PAGES_BY_ID.has(id) ? `/products/${id}` : (PRODUCTS_BY_ID.get(id)?.href ?? "/products");
}
