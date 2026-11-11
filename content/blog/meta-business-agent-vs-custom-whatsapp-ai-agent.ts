import type { Post } from "./types";

/* Architecture diagram: authored inline SVG, colours from the site palette (same helpers as the security checklist post). */
const box = (x: number, y: number, w: number, h: number, lines: string[], accent = false) => {
  const [head, ...rest] = lines;
  const cx = x + w / 2;
  const top = y + h / 2 - (rest.length * 18) / 2 + 5;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#121418" stroke="${accent ? "#D4FF3F" : "#2E323B"}" stroke-width="1.5"/>
<text x="${cx}" y="${top}" text-anchor="middle" font-size="16" font-weight="700" fill="#ECEAE4">${head}</text>
${rest.map((l, i) => `<text x="${cx}" y="${top + 20 + i * 18}" text-anchor="middle" font-size="13" fill="#9A9DA6">${l}</text>`).join("\n")}`;
};
const arrow = (x1: number, y1: number, x2: number, y2: number) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#D4FF3F" stroke-width="1.5" marker-end="url(#wa-arrow)"/>`;
const line = (x1: number, y1: number, x2: number, y2: number) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#D4FF3F" stroke-width="1.5"/>`;
const label = (x: number, y: number, text: string, anchor = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" fill="#9A9DA6">${text}</text>`;

const architectureSvg = `<svg viewBox="0 0 720 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="wa-title wa-desc" font-family="inherit">
<title id="wa-title">Architecture of a custom WhatsApp AI agent</title>
<desc id="wa-desc">A customer sends a message on WhatsApp. The WhatsApp Cloud API delivers it to your webhook endpoint, which checks the signature, skips duplicate messages and queues the message. The agent picks it up and uses a language model, retrieval over your knowledge and tools. The agent reads and writes your database, which uses row level security, and calls your CRM and payment provider through tools. Replies go back to the customer through the Cloud API. When the agent hands over, your team takes the conversation in the shared inbox and replies through the same Cloud API.</desc>
<defs><marker id="wa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#D4FF3F"/></marker></defs>
${box(16, 24, 196, 88, ["Customer", "on WhatsApp,", "from their own phone"])}
${box(262, 24, 196, 88, ["WhatsApp Cloud API", "Meta's hosted", "Business Platform"])}
${box(508, 24, 196, 88, ["Webhook endpoint", "check signature,", "skip duplicates, queue"], true)}
${arrow(212, 68, 260, 68)}
${label(236, 58, "sends")}
${arrow(458, 68, 506, 68)}
${label(482, 58, "POST")}
${box(262, 172, 196, 88, ["Your team", "human handoff in", "the shared inbox"])}
${box(508, 172, 196, 88, ["The agent", "LLM, retrieval", "and tools"], true)}
${arrow(606, 112, 606, 170)}
${label(616, 146, "queued", "start")}
${arrow(508, 216, 460, 216)}
${label(484, 206, "handoff")}
${arrow(530, 172, 446, 114)}
${label(502, 136, "reply", "start")}
${arrow(330, 172, 330, 114)}
${label(320, 148, "replies", "end")}
${box(262, 320, 196, 88, ["Your database", "messages, contacts,", "row level security"], true)}
${box(508, 320, 196, 88, ["CRM and payments", "CRM, calendar,", "Paystack or Stripe"])}
${arrow(606, 260, 606, 318)}
${label(616, 294, "tools", "start")}
${line(560, 260, 560, 290)}
${line(560, 290, 380, 290)}
${arrow(380, 290, 380, 318)}
${label(470, 282, "read and write")}
${label(114, 150, "every message is")}
${label(114, 166, "untrusted input")}
</svg>`;

const webhookExample = `// Illustrative, not production code.
// app/api/whatsapp/webhook/route.ts
import { createHmac, timingSafeEqual } from "node:crypto";
import { enqueue } from "@/lib/queue"; // your queue: e.g. a jobs table with a unique message ID

const APP_SECRET = process.env.META_APP_SECRET!; // server-only, never NEXT_PUBLIC_

function isValidSignature(rawBody: Buffer, header: string | null): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", APP_SECRET).update(rawBody).digest();
  const received = Buffer.from(header.slice("sha256=".length), "hex");
  // timingSafeEqual throws on different lengths, so check the length first.
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(req: Request) {
  // Verify the exact bytes Meta signed, before any JSON parsing.
  const rawBody = Buffer.from(await req.arrayBuffer());
  if (!isValidSignature(rawBody, req.headers.get("x-hub-signature-256"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  const payload = JSON.parse(rawBody.toString("utf8"));
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) {
        // message.id is unique: the queue ignores an ID it has already stored.
        await enqueue({ id: message.id, from: message.from, message });
      }
    }
  }

  // Acknowledge fast. The agent runs in a background worker, not in this request.
  return new Response("OK", { status: 200 });
}`;


export const post: Post = {
  slug: "meta-business-agent-vs-custom-whatsapp-ai-agent",
  shortTitle: "Meta Business Agent vs custom WhatsApp AI",
  title: "Meta Business Agent or a Custom WhatsApp AI Agent: Which Should You Use?",
  metaTitle: "Meta Business Agent vs Custom WhatsApp AI",
  fullTitle: "Meta Business Agent vs a Custom WhatsApp AI Agent",
  description:
    "A WhatsApp AI agent decision guide: what Meta Business Agent does, where it stops, and when a custom agent connected to your CRM and payments is better.",
  keyword: "WhatsApp AI agent",
  datePublished: "2026-11-11",
  dateModified: "2026-11-11",
  service: "ai-chatbot-development",
  caseStudy: "leadsmind",
  related: ["build-ai-assistant-inside-saas-product", "rag-chatbot-openai-pgvector", "stripe-vs-paystack"],
  intro:
    "If you want a WhatsApp AI agent for your business, Meta's built-in Meta Business Agent is the fastest way to start: you give it your knowledge and rules, and it answers customers on the WhatsApp Business Platform without custom code. A custom WhatsApp AI agent is the better choice when your own systems, rules or data need to be in the loop: a CRM to update, a payment to confirm, or a quote that follows your pricing. Here is what Meta's agent does, where it stops, and how to decide.",
  takeaways: [
    "Meta Business Agent is a configurable AI layer inside the WhatsApp Business Platform: you supply knowledge, tone, rules and a handoff, and Meta runs the agent.",
    "It suits FAQs, product questions, bookings and lead qualification, especially for a small team that wants to start quickly.",
    "Build a custom agent when conversations must read or write your own systems: CRM records, calendar slots, payments or multi-step rules.",
    "Some business categories are ineligible for Meta's agent at the time of writing, and eligibility and pricing can change. Check Meta's current rules.",
    "Either way, a clear route to a human and reliable webhooks matter more than the model.",
  ],
  sections: [
    {
      id: "what-meta-does",
      title: "What Meta Business Agent does",
      blocks: [
        {
          p: "According to a [June 3, 2026 report by TechLabari](https://techlabari.com/?p=63216), Meta is rolling out its AI agent for WhatsApp Business, now called Meta Business Agent, to companies worldwide, after nearly two years of testing in markets including India and Mexico.",
        },
        {
          p: "The same report says it can answer customer questions, recommend products, book appointments and qualify leads, and hand the conversation to a human when it reaches its limits. It also works in Instagram DMs.",
        },
        { h3: "How it fits into the WhatsApp Business Platform" },
        {
          p: "[Vonage's overview of Meta Business Agent](https://www.vonage.com/resources/articles/meta-business-agent) describes it as a configurable AI layer inside the WhatsApp Business Platform. Setting it up means four jobs:",
        },
        {
          ul: [
            "**Knowledge:** FAQs, your website and files.",
            "**Behaviour:** its tone and the rules it must follow.",
            "**Systems:** your tools, connected through APIs and webhooks.",
            "**Handoff:** when and how a person takes over.",
          ],
        },
        {
          p: "Per Vonage, the phone number must run on the WhatsApp Business Platform through the WhatsApp Cloud API. While the agent has control, partner apps receive a different set of \"standby\" webhooks, and a handover webhook fires when control transfers. An existing inbox or CRM must handle both, or it will miss messages or talk over the agent.",
        },
        {
          p: "Vonage also notes that Meta bills by usage tokens, not per message. The product is new, so check Meta's current documentation and pricing before relying on any detail.",
        },
      ],
    },
    {
      id: "custom-agent",
      title: "What a custom WhatsApp AI agent is",
      blocks: [
        { p: "A custom agent is software you own, on the same official channel. You run each piece:" },
        {
          ul: [
            "**Your own server** receives WhatsApp Cloud API webhooks for incoming messages and sends replies through the same API.",
            "**A language model with retrieval** answers from your help articles, product data and policies, because it is handed the relevant passages instead of guessing. My guide to [building a RAG chatbot with OpenAI and pgvector](/blog/rag-chatbot-openai-pgvector) covers that part.",
            "**Tools** are functions the model can ask your code to run: look up a CRM contact, check a calendar slot, create a payment link. Your code decides whether each call is allowed.",
            "**Your own database** stores conversations, contacts and decisions, so you can report on them.",
          ],
        },
        { h3: "WhatsApp chatbot vs AI agent: what is the difference?" },
        {
          p: "A WhatsApp chatbot follows a script of menus, buttons and keywords, and breaks when a customer says something the script did not expect. An AI agent understands free text, decides what to do next and uses tools to do it. That flexibility is the point and the risk, so tools and handoff rules need the most care. More in [how to build an AI assistant inside your SaaS product](/blog/build-ai-assistant-inside-saas-product).",
        },
        {
          p: "Meta Business Agent is an AI agent too. The real difference is who controls the logic, the integrations and the data.",
        },
      ],
    },
    {
      id: "how-to-choose",
      title: "WhatsApp AI agent: how to choose",
      blocks: [
        { p: "Meta's product is changing quickly, so treat its column as a snapshot at the time of writing." },
        {
          table: {
            head: ["Factor", "Meta Business Agent", "Custom agent"],
            rows: [
              ["Control over behaviour", "Knowledge, tone, rules and handoff, within Meta's settings", "Full: your prompts, rules, tools and code"],
              [
                "Connecting to your CRM and payments",
                "Through APIs and webhooks, per Vonage; depth depends on Meta's options",
                "Direct: tools read and write your CRM, calendar and payment provider",
              ],
              [
                "Eligibility",
                "Some categories ineligible at the time of writing; check Meta's rules",
                "No agent category list, but WhatsApp's business and commerce policies still apply",
              ],
              [
                "Who owns the conversation data",
                "Partner apps get messages via standby webhooks; the agent lives in Meta's product",
                "Every message and decision sits in your database, under your rules",
              ],
              ["Analytics and reporting", "What Meta's and your provider's dashboards show", "Anything you log, joined to CRM and revenue data"],
              ["Time to launch", "Fastest: configure, not build", "Slower: design, build and test first"],
              ["Ongoing effort", "Low: keep knowledge and rules current", "Higher: hosting, monitoring, prompts and fixes"],
              ["Risk", "Platform risk: Meta sets features, eligibility and pricing", "Engineering risk: bugs and missed webhooks are yours to catch"],
            ],
          },
        },
        { h3: "Should I use Meta Business Agent or build my own?" },
        {
          p: "Start from the conversations, not the technology. List your five most common customer conversations and what must happen in your systems to resolve each. If it is mostly information or a booking, Meta's agent fits. If it involves your CRM, pricing rules or a payment, you are describing a custom agent.",
        },
      ],
    },
    {
      id: "when-meta-is-enough",
      title: "When Meta's agent is enough",
      blocks: [
        { p: "For many businesses, starting with Meta Business Agent is the right call. It is usually enough when:" },
        {
          ul: [
            "**Most questions are FAQs:** opening hours, delivery areas, returns, what a service includes.",
            "**You need product Q&A and recommendations** from a catalogue or website you already maintain.",
            "**Bookings are simple,** and a person handles anything unusual.",
            "**Your team is small** and nobody wants to run servers.",
            "**You want to start fast** and learn what customers actually ask.",
          ],
        },
        {
          p: "Even if you expect to build later, running Meta's agent first is useful research: the conversations it cannot handle become the specification for the custom work.",
        },
      ],
    },
    {
      id: "when-to-build",
      title: "When you should build your own",
      blocks: [
        { p: "Build your own when conversations must do real work in your business." },
        { h3: "Custom logic" },
        {
          p: "Quotes from your pricing rules, eligibility checks before a booking, or multi-step workflows such as collecting and checking documents before scheduling. Your code makes these decisions; the model handles the conversation.",
        },
        { h3: "Can a WhatsApp AI agent connect to my CRM and payments?" },
        {
          p: "Yes, and this is where a custom build pays off. Proper WhatsApp CRM integration means the agent updates contacts, logs each conversation against the right deal, sends a payment link, and confirms an order only when your provider does, for example through a Paystack or Stripe webhook. See my [Stripe and Paystack payments integration service](/services/payments-integration) and [Stripe vs Paystack for SaaS in Africa](/blog/stripe-vs-paystack).",
        },
        { h3: "Ineligible business categories" },
        {
          p: "Vonage lists finance, government, health, alcohol, gambling, over-the-counter drugs and matrimony services as ineligible for Meta's agent. A custom agent on the WhatsApp Business Platform may be your route, though WhatsApp's own policies still apply; check Meta's current rules first.",
        },
        { h3: "One inbox, with your own data" },
        {
          p: "If WhatsApp, Instagram DMs, Messenger and email should share one inbox and one contact history, that inbox and its data need to be yours. So does analytics: knowing which questions lead to sales needs every message in your own database.",
        },
        { h3: "Local languages, tone and African markets" },
        {
          p: "Many customers, in Africa and elsewhere, switch between English and a local language and pay through local providers such as Paystack. A custom agent lets you test answers in the languages customers actually write in, tune the tone, and use the payment provider your market prefers.",
        },
      ],
    },
    {
      id: "architecture",
      title: "Architecture of a custom WhatsApp AI agent",
      blocks: [
        { p: "Most custom agents share the same shape:" },
        {
          svg: architectureSvg,
          caption:
            "Messages flow through the Cloud API to your webhook, which verifies and queues them. The agent uses your database, CRM and payments, replies through the Cloud API, and hands over to your team.",
        },
        {
          ul: [
            "**Customer on WhatsApp.** Everything they send is untrusted input.",
            "**WhatsApp Cloud API.** Meta's hosted API: it delivers messages to your webhook and accepts your replies.",
            "**Webhook endpoint.** Checks Meta's signature so nobody can post fake messages, skips duplicates, saves and acknowledges quickly.",
            "**The agent.** A background worker loads the conversation, retrieves knowledge, and asks the model to answer, call a tool or hand over.",
            "**Your database.** Messages, contacts and decisions, with row level security keeping each business or team to its own rows.",
            "**CRM and payments.** Reached only through tools your code defines, using IDs from the conversation record, never from model output.",
            "**Human handoff.** When the agent is unsure or the customer asks for a person, your team's inbox flags the conversation and the agent stays quiet until handed back.",
          ],
        },
        { h3: "A minimal webhook handler" },
        {
          p: "**Illustrative, not production code.** Meta signs the raw request body with your app secret using HMAC-SHA256 and sends it in the `X-Hub-Signature-256` header. Verify the exact bytes before parsing, compare in constant time, acknowledge quickly and queue the work:",
        },
        { code: webhookExample, lang: "ts" },
        {
          p: "It omits Meta's GET verification request, status updates and error handling. More on securing endpoints like this in my [pre-launch security checklist for vibe-coded apps](/blog/vibe-coded-app-security-checklist).",
        },
      ],
    },
    {
      id: "mistakes",
      title: "Mistakes that break WhatsApp AI agents",
      blocks: [
        {
          ul: [
            "**Webhook failures nobody notices.** If the endpoint errors or times out, messages can vanish silently. I have fixed exactly this in a production inbox (below). Log deliveries and alert when traffic stops.",
            "**No de-duplication or retry handling.** The same webhook can arrive twice; without a unique check on the message ID, the agent replies twice. When your processing fails, you need a retry, not a lost message.",
            "**The agent guessing prices or stock.** These should come from a tool that reads your system. When the tool has no answer, the agent should say so and offer a person.",
            "**No clear route to a human.** Customers should be able to ask for a person at any point, and your team should see why the agent handed over.",
            "**Ignoring the customer-service window and template rules.** WhatsApp limits when businesses can send free-form messages, and outside that window you generally need an approved template. Check Meta's current policy before designing follow-ups.",
            "**Automating a personal number.** Unofficial tools that drive a personal WhatsApp account are not the Business Platform, and the number can be banned.",
            "**No monitoring.** Track message volume, failed sends, handoffs and tool errors.",
            "**No opt-in and consent handling.** Record how each customer agreed to hear from you, honour opt-outs, and check WhatsApp's current opt-in rules before messaging anyone first.",
          ],
        },
      ],
    },
    {
      id: "real-example",
      title: "A real example from my work",
      blocks: [
        {
          p: "For LeadsMind, a multi-tenant CRM, LMS and marketing platform, I built the Communications Hub: one inbox that brings Messenger and Instagram DMs, received through Meta webhooks, together with WhatsApp. The Meta webhooks had been failing silently. I traced and fixed those failures so messages were not lost. The rest of the build is in the [LeadsMind CRM and LMS case study](/case-studies/leadsmind).",
        },
        {
          p: "I also co-founded and built Velocity, an AI product that recovers missed calls and books appointments for local businesses. It follows the same pattern as a messaging agent: an event arrives, the server decides what happens next, and the conversation moves towards a booking. See the [Velocity missed-call recovery case study](/case-studies/velocity).",
        },
      ],
    },
    {
      id: "rollout",
      title: "A sensible rollout",
      blocks: [
        { p: "Whether you start with Meta's agent or a custom one, add capability in stages and move on only when each stage is reliable." },
        {
          ol: [
            "**FAQ answers and human handoff.** Answer common questions, hand over cleanly, and fix gaps found in real conversations.",
            "**Bookings.** The agent checks availability and books; your system sends the confirmation.",
            "**CRM updates.** Create and update contacts, log conversations and tag leads, starting with easily corrected writes.",
            "**Payments.** Send payment links, and confirm orders only after your payment provider's webhook confirms payment.",
          ],
        },
        { h3: "How to hire a developer to build it" },
        {
          p: "Hire someone who has shipped webhooks and payments in production, not only chatbot demos. Ask how they verify signatures, de-duplicate messages, handle handoff and monitor failures. A good developer asks about your conversations and systems before models.",
        },
        {
          p: "This is the work I do as an [AI chatbot developer for customer-facing assistants](/services/ai-chatbot-development), and, for the server, database and integrations around it, as a [full-stack developer](/services/full-stack-developer). If the agent is one of several AI features in your product, see my [AI developer service](/services/ai-developer).",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "What is the difference between Meta Business Agent and a chatbot?",
      a: "A chatbot follows menus and keyword rules. Meta Business Agent is an AI agent: per TechLabari, it answers questions, recommends products, books appointments, qualifies leads and hands over to a human.",
    },
    {
      q: "Can Meta Business Agent connect to my CRM?",
      a: "Vonage says it connects to your systems through APIs and webhooks; how deep that goes depends on your CRM and provider. If every conversation must read and write CRM records, a custom agent gives full control.",
    },
    {
      q: "Is a custom agent better than Meta Business Agent?",
      a: "Not by default. Meta's agent is faster to launch and easier to run. A custom agent wins when you need your own logic, deep CRM or payment integration, your own data, or your category is ineligible.",
    },
    {
      q: "Which businesses cannot use Meta Business Agent?",
      a: "At the time of writing, Vonage lists finance, government, health, alcohol, gambling, over-the-counter drugs and matrimony services as ineligible. These rules can change, so check Meta's current eligibility rules.",
    },
    {
      q: "Do I need the WhatsApp Cloud API?",
      a: "For Meta Business Agent, Vonage says the number must run on the WhatsApp Business Platform through the Cloud API. A custom agent uses it too, to receive and send messages.",
    },
    {
      q: "Can you build a WhatsApp AI agent for me?",
      a: "Yes. I build custom agents on the WhatsApp Cloud API, connected to your CRM, calendar and payments, with human handoff and monitoring. I can also tell you if Meta's agent is enough. Use Hire me, book a free call or message me on WhatsApp.",
    },
  ],
  cta: {
    title: "Want a WhatsApp AI agent connected to your business?",
    text: "I build WhatsApp agents on the Cloud API, connected to your CRM, calendar and payments, with a clear handoff to your team. Tell me what your customers ask most and I will suggest where to start.",
    booking: true,
    whatsapp: true,
  },
  sources: [
    { label: "TechLabari: Meta Business Agent rollout report (June 3, 2026)", href: "https://techlabari.com/?p=63216" },
    { label: "Vonage: Meta Business Agent overview", href: "https://www.vonage.com/resources/articles/meta-business-agent" },
  ],
  sourcesChecked: "2026-11-11",
};
