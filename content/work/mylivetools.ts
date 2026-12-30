import type { CaseStudy } from "@/content/case-studies";

/** Copy for /case-studies/mylivetools, rendered by app/case-studies/[slug]. */
export const mylivetools: CaseStudy = {
  slug: "mylivetools",
  name: "MyLiveTools",
  kicker: "Own product · Browser-based tools",
  metaTitle: "MyLiveTools: 80 Browser Tools Case Study",
  description:
    "How I rebuilt an old React tools site into MyLiveTools: 80 free browser tools and a PDF editor on a fast, statically generated Next.js site.",
  h1: "MyLiveTools: 80 Free Online Tools That Run in Your Browser",
  intro:
    "Every small task, done live: 80 free tools, no sign-up. I rebuilt an old single-page React tools site into a fast, statically generated Next.js product with its own brand, a design system, original content and a browser-based PDF editor. I did the product, design, development and content solo, in November and December 2026.",
  summary: "80 free online tools that run in the browser, including a full PDF editor, with no sign-up.",
  headlineFact: "80 tools in 8 categories, about 95 static pages",
  stack: ["Next.js (App Router)", "React", "TypeScript", "Tailwind CSS 4", "pdf.js", "pdf-lib", "Vercel"],
  services: ["nextjs-developer", "full-stack-developer"],
  // Moving to mylivetools.com: change this link once that domain is live.
  link: { label: "Visit the live site", href: "https://live-tools-sand.vercel.app" },
  datePublished: "2026-12-30",
  dateModified: "2026-12-30",
  sections: [
    {
      id: "problem",
      title: "The problem",
      blocks: [
        {
          p: "People do small online tasks every day: resize a photo, make a QR code, create a password, format some JSON, sign a PDF. Most tool sites make this harder than it should be, with sign-up walls, heavy ads, and files uploaded to someone else's server.",
        },
        {
          p: "My own tools site had the same weaknesses, plus a few of its own. I built it in early 2026 as a practice project modelled on an existing tools site. When I audited it nine months later, it wasn't something I could ship:",
        },
        {
          ul: [
            "**Invisible to search.** It was a client-rendered single-page app, so all 70 tool pages shared one HTML file and one title. Search is the main way people find tools like these.",
            "**Broken build.** Mismatched file-name casing meant the production build failed on Linux, so it couldn't deploy cleanly.",
            "**Leaked API key.** The AI palette tool called Groq from the browser, shipping the key to every visitor.",
            "**Not mine to publish.** Branding, copy and some data came from the site it was modelled on.",
            "**Features that only looked finished.** A fake AI caption generator, a checkout with no payments, sign-in nobody needed, and buttons that did nothing.",
            "**Inconsistent UI.** About 4,700 hard-coded colours across 144 files, with no shared components.",
          ],
        },
        { p: "The goal was to turn it into a real product that is fast, honest about privacy, found through search, and entirely my own." },
      ],
    },
    {
      id: "features",
      title: "Key features",
      blocks: [
        {
          ul: [
            "**80 tools in 8 categories.** Coding, CSS, Color, Image, Text, Social Media, Miscellaneous and PDF: formatters, minifiers, hash and JWT tools, CSS and colour generators, an image cropper and resizer, QR codes, passwords and more.",
            "**A browser-based PDF suite.** A full PDF editor (text, images, shapes, highlights, drawing, signatures, form filling, page reordering, undo/redo) plus nine focused tools: merge, split, rotate, organise, sign, page numbers, watermark, PDF to images and images to PDF. Files never leave the device.",
            "**Edit text in existing PDFs.** Click a line and the tool reads its position and font, covers it with a background-matched box and drops in an editable copy in the closest matching font.",
            "**Private by default.** 76 of the 80 tools process everything locally. The other four send only what they must (a tweet ID, a video ID or an AI prompt via my own server), and every tool page says which kind it is.",
            "**Find any tool in seconds.** Header search, a Ctrl/Cmd + K command palette, a categories dropdown, category pages and an auto-scrolling marquee of popular tools.",
            "**No accounts.** No sign-up, no cookies, no email gate. Favourites are saved in the browser.",
            "**A live landing page.** The hero promise, \"Any small task. Done live.\", is backed by tools that work the moment the page loads.",
            "**Original guides.** Every tool has its own how-to, options table, tips, privacy note and FAQ, written from the tool's actual behaviour.",
            "**Works on any screen.** Tested for overflow at seven widths from 320 px to 1440 px, before and after real use.",
          ],
        },
      ],
    },
    {
      id: "architecture",
      title: "Architecture",
      blocks: [
        { p: "MyLiveTools is a statically generated Next.js app on Vercel, with almost all the work done in the visitor's browser." },
        {
          p: "Pages are built once at deploy time and served from Vercel's edge network. Tools run as client components on top of a shared UI system. The PDF tools share one engine (load, render, page operations, annotations, export) loaded only on PDF pages. The single serverless route exists only to keep the AI palette's API key on the server.",
        },
        { h3: "What runs where" },
        {
          ul: [
            "**In the visitor's browser:** the tools, search, the PDF engine (pdf.js and pdf-lib) and favourites in localStorage. Files are processed here.",
            "**On Vercel:** about 95 static pages, self-hosted fonts and pdf.js files, cookie-free Web Analytics, and `/api/ai-colors`, the only serverless function.",
            "**External services:** Groq for the AI palette, through my server, and X, YouTube and Vimeo, which receive only a tweet or video ID. Request forms open the visitor's own email app.",
          ],
        },
        { h3: "Quality checks on every commit" },
        { p: "ESLint, a production build, a Playwright overflow check at seven screen widths, and a content overlap check." },
      ],
    },
    {
      id: "decisions",
      title: "Technical decisions",
      blocks: [
        { h3: "Migrate from a Vite SPA to Next.js with static generation" },
        {
          p: "Every tool page gets its own HTML, title, meta description and structured data at build time. That was the biggest SEO gain, worth more than the redesign itself.",
        },
        { h3: "One typed tool registry as the single source of truth" },
        {
          p: "Routes, navigation, search, counts, the sitemap and JSON-LD are all generated from it. Adding a tool means one registry entry and one component, and no count is ever hard-coded.",
        },
        { h3: "Process files in the browser, not on a server" },
        {
          p: "Better privacy, no storage or server costs, and it works instantly. Only one serverless route exists, to keep the Groq key off the client.",
        },
        { h3: "pdf.js for rendering, pdf-lib for writing" },
        { p: "Both run fully in the browser. pdf.js assets and fonts are self-hosted, so the PDF tools contact no third party." },
        { h3: "Annotations stored in page coordinates" },
        {
          p: "They are drawn into the page on export. Rotating a page never moves an annotation, and the result looks the same in every PDF viewer.",
        },
        { h3: "A design system before redesigning pages" },
        {
          p: "Tokens and about 20 shared primitives came first, with a dev-only gallery page to review them. Then templates, then tools. This replaced thousands of hard-coded colours.",
        },
        { h3: "Remove features instead of shipping half-working ones" },
        {
          p: "Sign-in, the fake checkout, the fake caption generator and proxy-based URL loaders were cut. A missing button costs less trust than one that doesn't work.",
        },
        { h3: "Rewrite every explainer from the code, not from the old text" },
        {
          p: "This removes copyright risk and makes the content accurate. An automated check blocks any 8-word overlap with the old text.",
        },
        { h3: "Cookie-free analytics with query strings stripped" },
        {
          p: "Vercel Web Analytics counts page views without cookies, and search terms never leave the page. That keeps the privacy policy short and true.",
        },
        { h3: "Pinned dependencies at least two weeks old" },
        { p: "A simple guard against supply-chain attacks on fresh releases." },
      ],
    },
    {
      id: "challenges",
      title: "Challenges and solutions",
      blocks: [
        { h3: "Restyling 70 tools without breaking them" },
        { p: "Each tool had its own markup and colours, and a redesign could easily change behaviour." },
        {
          p: "I wrote a design brief and a worked example, then ran the restyle category by category using Claude Code agents in separate git worktrees. The rule was \"restyle, never change logic\", with a build check before every commit and a checklist of all 70 tools for manual testing.",
        },
        { h3: "Bugs hiding in plain sight" },
        {
          p: "The redesign surfaced over 100 real bugs. A loader gallery rendered nothing, a cropper saved the wrong part of the image, a password meter could never reach \"Strong\", and a minifier broke code with regexes.",
        },
        {
          p: "Bugs were logged, never fixed silently. Then a dedicated \"fix or hide\" phase reviewed each one: fix it if small, otherwise remove the control so nothing pretends to work. The minifier was moved to terser, loaded only on click.",
        },
        { h3: "Editing text inside a PDF" },
        { p: "PDFs store positioned glyphs, not paragraphs, so true word-processor editing isn't possible in a browser." },
        {
          p: "I built a one-line \"Edit text\" tool that reads the line from pdf.js, samples the background colour, covers the original and adds an editable copy. It reuses the embedded font where its character map allows and falls back to the closest standard or bundled Noto font, including Arabic and Urdu.",
        },
        { h3: "Fixed-size previews on small screens" },
        { p: "Tweet mockups and code images must export at an exact size but still fit a 320 px phone." },
        {
          p: "The full-size element stays in the DOM for export, while a wrapper scales the preview to fit using ResizeObserver. A Playwright script checks every page at seven widths, including after typing a 300-character unbroken string, and fails on any horizontal overflow.",
        },
        { h3: "Content that couldn't be published" },
        { p: "The original explainers came from another site." },
        {
          p: "All 80 explainers were rewritten from each tool's code, with the old text deliberately not consulted. A script compares old and new text and flags any shared 8-word run, plus any 12-word overlap between tools, so the pages don't read as templates.",
        },
        { h3: "Being honest about privacy" },
        { p: "The old privacy page promised \"100% privacy\", which wasn't true for every tool." },
        {
          p: "I inventoried every network request in the code, then rewrote the Privacy Policy and Terms from that inventory. A per-tool badge now shows whether a tool runs locally or which service it contacts.",
        },
      ],
    },
    {
      id: "roadmap",
      title: "What comes next",
      blocks: [
        {
          ul: [
            "**Launch on mylivetools.com** with search console set up, then track which tools people actually find and use.",
            "**More tools from real requests.** The \"Request a tool\" form and searches with no results show what people want next.",
            "**Installable app with offline use.** Most tools already run locally, so a Progressive Web App can work without a connection.",
            "**PDF compression,** once in-browser size savings are reliable enough to promise.",
            "**Urdu and Arabic.** Nastaliq-style Urdu in the PDF editor, then a translated interface.",
            "**Dark mode** across the whole site, built on the existing design tokens.",
          ],
        },
      ],
    },
  ],
};
