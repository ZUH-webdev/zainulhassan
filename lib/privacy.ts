/**
 * What the privacy policy may say, derived from the same environment variables the code checks.
 * Evaluated at build time, so the published policy describes only the services that deployment
 * actually has switched on (env changes on Vercel need a redeploy, which rebuilds the page).
 */

type Env = Record<string, string | undefined>;

export type Processor = { name: string; role: string; policy: string };

export function privacyFacts(env: Env = process.env) {
  const analytics = env.NEXT_PUBLIC_GA_ID ? "ga4" : env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? "plausible" : null;
  // Same conditions as lib/contact-server.ts and lib/rate-limit.ts.
  const turnstile = Boolean(env.TURNSTILE_SECRET_KEY && env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const supabase = Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
  const upstash = Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
  const autoReply = env.CONTACT_SEND_AUTOREPLY === "true";

  const processors: Processor[] = [
    {
      name: "Vercel",
      role: "hosts this website and runs the form handler. It processes the technical details of every request, such as your IP address, to serve pages, and tells the form handler which country a request came from.",
      policy: "https://vercel.com/legal/privacy-policy",
    },
    {
      name: "Resend",
      role: autoReply
        ? "delivers form submissions to my inbox and sends you a confirmation email."
        : "delivers form submissions to my inbox.",
      policy: "https://resend.com/legal/privacy-policy",
    },
    ...(supabase
      ? [
          {
            name: "Supabase",
            role: "stores a backup copy of each form submission, so an enquiry is not lost if an email fails.",
            policy: "https://supabase.com/privacy",
          },
        ]
      : []),
    ...(upstash
      ? [
          {
            name: "Upstash",
            role: "counts recent form submissions per IP address to limit spam.",
            policy: "https://upstash.com/trust/privacy.pdf",
          },
        ]
      : []),
    ...(turnstile
      ? [
          {
            name: "Cloudflare",
            role: "runs the Turnstile check on the form, which helps tell people from bots.",
            policy: "https://www.cloudflare.com/privacypolicy/",
          },
        ]
      : []),
    {
      name: "Google",
      role: `runs the Google Calendar booking page that calls are arranged through, and Google Search Console, which shows me how this site appears in Google search.${
        analytics === "ga4" ? " Google Analytics also measures visits to this site (see Cookies and tracking)." : ""
      }`,
      policy: "https://policies.google.com/privacy",
    },
    ...(analytics === "plausible"
      ? [
          {
            name: "Plausible",
            role: "measures visits to this site without cookies (see Cookies and tracking).",
            policy: "https://plausible.io/privacy",
          },
        ]
      : []),
    {
      name: "WhatsApp (Meta)",
      role: "carries our messages if you contact me on WhatsApp.",
      policy: "https://www.whatsapp.com/legal/privacy-policy",
    },
  ];

  return { analytics, turnstile, supabase, upstash, autoReply, processors } as const;
}
