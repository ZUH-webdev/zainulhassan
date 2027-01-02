import type { Post } from "./types";

const paymentExample = `-- Illustrative example only, not production code.
-- Each payment reference from the provider can be stored once.
alter table payments
  add constraint payments_provider_reference_key unique (provider_reference);

-- If the same payment arrives again, nothing is added.
insert into payments (provider_reference, user_id, amount)
values ('example_reference', '00000000-0000-0000-0000-000000000001', 2900)
on conflict (provider_reference) do nothing;`;

export const post: Post = {
  slug: "lovable-app-production-ready",
  shortTitle: "Is your Lovable app production ready?",
  title: "Your Lovable App Works. Is It Ready for Real Users?",
  metaTitle: "Is Your Lovable App Production Ready?",
  fullTitle: "Is Your Lovable App Production Ready? Fix or Rebuild",
  description:
    "Is your Lovable app production ready? How to tell what to keep, fix or rebuild before real users and payments, and what to prepare before hiring help.",
  keyword: "lovable app production ready",
  datePublished: "2027-01-02",
  dateModified: "2027-01-02",
  service: "ai-developer",
  caseStudy: "leadsmind",
  related: ["vibe-coded-app-security-checklist", "saas-mvp-cost", "build-ai-assistant-inside-saas-product"],
  intro:
    "A working demo does not make a Lovable app production ready, but it rarely means you have to start again. Keep the screens that work, check who can see and change data, and test payments before you let real users in. Rebuild only the parts that cannot be repaired. This guide helps you decide which parts those are, without reading code, and what to prepare if you want a developer to finish the job.",
  takeaways: [
    "A demo proves that the app works for you. Production means it works for strangers, including when something goes wrong.",
    "The interface is usually worth keeping. The database, permissions and payments need the closest look.",
    "Test with two accounts, a declined card and a lost connection before you invite real users.",
    "Fix access to data first, then payments, then backups. Code cleanup comes last.",
    "Rebuild when the database cannot represent your business correctly, not because the code looks untidy.",
  ],
  sections: [
    {
      id: "what-it-means",
      title: "What \"production ready\" means",
      blocks: [
        { p: "Production is the live version of your app, the one real people use. Ready does not mean perfect. It means you can answer yes to four questions:" },
        {
          ul: [
            "**Is each person's data private?** Users see and change only what they are allowed to.",
            "**Does it handle failure?** A declined card or a lost connection gives a clear message, not a blank page or a duplicate order.",
            "**Will you know when it breaks?** Errors are recorded somewhere you will look, so you do not rely on customers to report them.",
            "**Can you change it safely?** You can test an update, undo it, and recover your data.",
          ],
        },
        {
          p: "Lovable is good at getting you to a working version fast, and that has real value: you can show people a product instead of describing one. You also [own the code it creates](https://docs.lovable.dev/introduction/faq), so the work is not locked away. The same questions apply if you used Bolt or a similar tool.",
        },
      ],
    },
    {
      id: "warning-signs",
      title: "Signs your app is not ready",
      blocks: [
        { p: "You can find many problems by using the app like a stranger would. Create two test accounts, use made-up data, and look for these signs:" },
        {
          ul: [
            "**One account can see the other's data.** Copy a link to a private page from the first account and open it while signed in as the second. If it loads, stop and fix that first.",
            "**Information disappears or appears twice.** Refresh halfway through a form, press the back button, and click Save twice.",
            "**Payment and access do not match.** Use your payment provider's test mode. Try a declined card, close the tab after paying, and cancel a subscription. Check what the user can still open.",
            "**Errors are silent.** Turn off your internet and submit a form. A spinner that never stops, or a success message for something that failed, is a problem.",
            "**Fixing one thing breaks another.** If each new prompt brings back an old bug, the same rule probably lives in several places.",
            "**Nobody can explain the basics.** You should know where the data is stored, which accounts the app depends on, and how you would restore it.",
          ],
        },
        {
          p: "One sign is easy to miss. Lovable's [preview and published app share the same backend and data](https://docs.lovable.dev/features/projects/preview). The backend is the part that stores data and runs work outside the browser. A test record you delete in the preview is deleted from the live app too.",
        },
      ],
    },
    {
      id: "keep-fix-rebuild",
      title: "Keep, fix or rebuild: a part-by-part guide",
      blocks: [
        { p: "Do not judge the app as one thing. Judge each part, because a good interface can sit on top of a weak database." },
        {
          table: {
            head: ["Part", "Keep it when", "Fix it when", "Rebuild it when"],
            rows: [
              ["UI (screens)", "Users finish the main task without help", "Mobile layouts, forms or loading states break", "The screens follow a workflow you no longer want"],
              ["Database structure", "Each fact is stored once and linked to its owner", "Links, required fields or limits are missing", "It cannot separate customers or describe how the business works"],
              ["Auth and permissions", "Each role sees only what it should, tested with real logins", "Some pages or actions miss a check", "There is no clear model of who owns what"],
              ["Payments", "Paying, failing, cancelling and refunding all update access correctly", "One of those cases is missing", "The browser alone decides who has paid"],
              ["Integrations", "Accounts are yours and failures are handled", "Failed calls are lost or keys are in the wrong place", "The service does not support what you need"],
              ["Error handling", "Users get clear messages and you get a record", "Some failures are silent", "Rarely needed: add it to the code you have"],
              ["Deployment", "You can release, undo and restore with confidence", "Testing or recovery steps are missing", "The hosting cannot meet a firm requirement"],
            ],
          },
        },
        { p: "Auth means authentication: proving who a user is. Permissions decide what that user may do next. An app can have a perfect login screen and still get permissions wrong." },
      ],
    },
    {
      id: "fix-first",
      title: "What to fix first, in order",
      blocks: [
        { p: "If you want to fix a Lovable app without wasting money, start with the mistakes that hurt other people or cannot be undone." },
        {
          ol: [
            "**Access to data.** A leak harms your users, and you cannot take it back. Nothing else matters until this is right.",
            "**Payments.** Charging twice, or giving access without payment, costs money and trust. If you connected [your own Stripe account](https://docs.lovable.dev/integrations/stripe) with a live key, payments made from the Lovable preview are real.",
            "**Backups and safe testing.** You need a way back before making larger changes. In Lovable, [reverting to an earlier version restores the code, not your database data](https://docs.lovable.dev/features/projects/history). [Database backups](https://docs.lovable.dev/features/database-backups) are separate, and they do not include uploaded files.",
            "**Errors and logs.** A log is a record of what the app did. Without one, every bug report becomes guesswork.",
            "**Integrations.** Email, calendars and AI services will fail at some point. Decide what the user sees and whether the app tries again.",
            "**Code cleanup.** Tidy the parts you are about to change. Users do not notice untidy code that works, so it can wait.",
          ],
        },
        { p: "Some fixes are small. This Supabase example tells the database to refuse a second copy of the same payment, even if the app sends it twice:" },
        { code: paymentExample, lang: "sql" },
        { p: "It does not replace a full payment check, and existing duplicates must be cleaned up first. It does show why database rules matter: they still apply when a screen or a prompt gets something wrong." },
      ],
    },
    {
      id: "security",
      title: "Security needs its own check",
      blocks: [
        {
          p: "Lovable and Bolt both include security checks, and you should run them. Lovable also says its checks [cannot guarantee that your app is secure or replace a full security review](https://docs.lovable.dev/features/security). Bolt's [full project audit](https://support.bolt.new/building/security) is available on paid plans.",
        },
        {
          p: "I audited 157 API routes on [LeadsMind](/case-studies/leadsmind), a multi-tenant platform I built. An API route is an address the app uses to read or change data. That work included closing gaps where a record could be requested without an ownership check. For the steps, use my [vibe-coded app security checklist](/blog/vibe-coded-app-security-checklist).",
        },
        { p: "If your app has an AI feature that reads user data, it needs permission checks too. I explain them in [how to build an AI assistant inside your SaaS product](/blog/build-ai-assistant-inside-saas-product)." },
      ],
    },
    {
      id: "rebuild",
      title: "When a rebuild is the better choice",
      blocks: [
        { p: "A rebuild makes sense when the foundation is wrong, not when the surface is rough. Consider one when:" },
        {
          ul: [
            "The database cannot separate one customer's data from another's, and most screens depend on that structure.",
            "The product has changed so much that most of the current app no longer applies.",
            "You have a firm technical requirement the current setup cannot meet. For example, Lovable [does not let you choose Next.js](https://docs.lovable.dev/introduction/faq) as the framework, which is the base the app's code is built on.",
          ],
        },
        { h3: "When it wastes money" },
        {
          p: "A rebuild is a poor choice when the main reason is that AI wrote the code, a developer prefers other tools, or a few screens have bugs. You would pay again for decisions you have already tested, and a new codebase brings new bugs.",
        },
        {
          p: "There is a middle path. Keep the interface and the lessons, and replace one weak part at a time. Ask anyone who recommends a full rebuild to name the specific thing that cannot be repaired. If they cannot, get a second opinion. My guide to [what a SaaS MVP costs to build](/blog/saas-mvp-cost) covers what drives the price if you do start again.",
        },
      ],
    },
    {
      id: "before-hiring",
      title: "What to prepare before hiring a developer",
      blocks: [
        { p: "If you plan to hire a developer to finish your Lovable app, good preparation gives them less to guess and you a clearer estimate. Gather these five things:" },
        {
          ol: [
            "**Repo access.** A repo, short for repository, is where the code and its history are stored. You can [sync a Lovable project to GitHub](https://docs.lovable.dev/integrations/github) and invite the developer there.",
            "**A list of known bugs.** For each one, write what you did, what you expected and what happened. Add a screenshot.",
            "**User roles.** List each type of user and what they can see, create, change and delete.",
            "**Must-have features.** Separate what you need for launch from what can wait.",
            "**Third-party accounts.** List hosting, domain, database, payments, email and AI services, and who owns each one.",
          ],
        },
        {
          p: "**Share access through invites, never by sending passwords or secret keys.** An invite can be limited to one role and removed when the work ends. If you have already sent a secret key by chat or email, replace it with a new one. Keep every account in your own name or your company's.",
        },
        {
          p: "Ask for a short review before a large commitment. You should get a written list of what to keep, fix and rebuild, in order, with reasons. Taking over existing products is part of my work as a [full-stack developer for SaaS products](/services/full-stack-developer).",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "Can I launch a Lovable app to real users?",
      a: "Yes, if you have tested access to data, payments, errors and recovery. A small beta with no sensitive data is a sensible first step. Storing personal data or taking payments calls for a more careful review.",
    },
    {
      q: "Should I fix my Lovable app or rebuild it?",
      a: "Fix it if the database matches how your business works and the problems are specific. Rebuild it if the structure cannot separate customers or support the product you now need. Often the answer is to keep most of it and replace one part.",
    },
    {
      q: "Do I have to leave Lovable to go to production?",
      a: "No. Lovable can publish and host your app. You can also sync the code to GitHub and host it elsewhere. Moving is worth it when you have a clear reason, not as a default step in taking a Lovable app to production.",
    },
    {
      q: "Can a developer work on the app while I keep using Lovable?",
      a: "Yes. Lovable's GitHub sync works in both directions, one branch at a time. A branch is a separate line of changes to the code. Agree who changes what, so you do not both edit the same part at once.",
    },
    {
      q: "Can I hire you to review my app?",
      a: "Yes. Tell me what you built, who will use it and what worries you most. You can send a message or book a free 30-minute call, and I will suggest where to start.",
    },
  ],
  cta: {
    title: "Not sure what to keep, fix or rebuild?",
    text: "Tell me what you built and what happens next: real users, payments or both. I will suggest what to check first and whether you need a developer at all.",
    booking: true,
  },
  sources: [
    { label: "Lovable: FAQ (code ownership and tech stack)", href: "https://docs.lovable.dev/introduction/faq" },
    { label: "Lovable: Preview and test your app", href: "https://docs.lovable.dev/features/projects/preview" },
    { label: "Lovable: Version history", href: "https://docs.lovable.dev/features/projects/history" },
    { label: "Lovable: Database backups and exports", href: "https://docs.lovable.dev/features/database-backups" },
    { label: "Lovable: Security overview", href: "https://docs.lovable.dev/features/security" },
    { label: "Lovable: Connect your own Stripe account", href: "https://docs.lovable.dev/integrations/stripe" },
    { label: "Lovable: Sync your project with GitHub", href: "https://docs.lovable.dev/integrations/github" },
    { label: "Bolt: Check your project's security", href: "https://support.bolt.new/building/security" },
  ],
  sourcesChecked: "2027-01-02",
};
