import type { CSSProperties } from "react";

function Spark() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z" stroke="currentColor" strokeWidth="1.4" /></svg>;
}

export function Dashboard() {
  return <div className="ec-dashboard" aria-hidden="true">
    <aside className="ec-dash-sidebar"><div className="ec-product-mark"><Spark /><b>orbit<span> / </span></b></div><div className="ec-workspace">O <span>Workspace</span><small>⌄</small></div><div className="ec-dash-nav"><span className="ec-selected"><i>▦</i> Overview</span><span><i>↗</i> Analytics</span><span><i>◷</i> Customers</span><span><i>▤</i> Subscriptions</span></div><div className="ec-sidebar-bottom"><span className="ec-avatar">JD</span><span>Demo workspace<small>Pro plan</small></span></div></aside>
    <div className="ec-dash-main"><div className="ec-dash-top"><span>Workspace <i>/</i> Overview</span><span className="ec-live"><i /> Production</span></div><div className="ec-dash-heading"><b>Product overview</b><span>Last 30 days ⌄</span></div>
      <div className="ec-metrics"><div><small>Monthly revenue</small><strong>$12,840<sup>USD</sup></strong><span>Recurring subscriptions</span></div><div><small>Active customers</small><strong>248</strong><span>Across all workspaces</span></div></div>
      <div className="ec-chart"><div><b>Revenue overview</b><span><i /> Subscriptions</span></div><svg viewBox="0 0 390 114" preserveAspectRatio="none"><defs><linearGradient id="ec-revenue-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D4FF36" stopOpacity=".18" /><stop offset="100%" stopColor="#D4FF36" stopOpacity="0" /></linearGradient></defs><g stroke="#ffffff" strokeOpacity=".06" strokeDasharray="3 4"><path d="M0 18h390M0 52h390M0 86h390" /></g><path d="M0 96 24 90 48 94 72 76 96 82 120 63 144 68 168 50 192 58 216 31 240 38 264 24 288 32 312 12 336 19 360 7 390 3V114H0Z" fill="url(#ec-revenue-fill)" /><path className="ec-chart-line" pathLength="1" d="M0 96 24 90 48 94 72 76 96 82 120 63 144 68 168 50 192 58 216 31 240 38 264 24 288 32 312 12 336 19 360 7 390 3" fill="none" stroke="#D4FF36" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg><div className="ec-chart-axis"><span>01 JUN</span><span>10 JUN</span><span>20 JUN</span><span>30 JUN</span></div></div>
      <div className="ec-activity"><div><b>Recent activity</b><span>Plan / status</span></div><div><span><i className="ec-avatar">AL</i> Alex joined the workspace</span><span className="ec-plan">Pro <i /> Active</span></div><div><span><i className="ec-avatar">MK</i> Morgan upgraded their plan</span><span className="ec-plan">Team <i /> Active</span></div></div>
    </div>
  </div>;
}

export function AiPipeline() {
  return <div className="ec-pipeline"><div className="ec-viz-label"><span>RETRIEVAL-AUGMENTED GENERATION</span><span className="ec-mini-status">● CONNECTED</span></div><div className="ec-flow"><div className="ec-source"><span>≡</span><b>Your content</b><small>Docs · Product data</small></div><div className="ec-wire" /><div className="ec-retrieval"><svg width="30" height="32" viewBox="0 0 30 32" fill="none" stroke="currentColor"><ellipse cx="15" cy="7" rx="11" ry="5" /><path d="M4 7v17c0 7 22 7 22 0V7M4 15c0 7 22 7 22 0" /></svg><b>pgvector</b><small>Retrieve context</small></div><div className="ec-wire" /><div className="ec-models"><span><Spark /> OpenAI</span><span><Spark /> Claude</span></div></div><div className="ec-pipeline-output"><span>↳</span><span>Relevant context. Intelligent output.</span><i>✓</i></div></div>;
}

export function Billing() {
  return <div className="ec-billing-ui"><div className="ec-invoice"><div className="ec-invoice-top"><span className="ec-billing-mark">↗</span><span>Subscription<small>Monthly · sample checkout</small></span><i>Active</i></div><div className="ec-invoice-price"><strong>$49<span> / month</span></strong><span>Pro plan</span></div><div className="ec-invoice-rule" /><div className="ec-invoice-bottom"><span>•••• 4242</span><span>✓ Payment confirmed</span></div></div><div className="ec-payment-flow"><span>Checkout</span><i /><span>Webhook</span><i /><span>Access <b>✓</b></span></div></div>;
}

export function Security() {
  return <div className="ec-security-ui"><div className="ec-security-orbit ec-orbit-one" /><div className="ec-security-orbit ec-orbit-two" /><div className="ec-shield"><svg viewBox="0 0 64 72" width="56" height="64" fill="none"><path d="M32 4 56 13v22c0 17-24 31-24 31S8 52 8 35V13Z" fill="#152328" stroke="#96CBC7" strokeWidth="1.4" /><path d="m22 34 7 7 14-15" stroke="#B9F0D3" strokeWidth="2" /></svg></div><span className="ec-security-tag ec-tag-one"><i /> Row Level Security</span><span className="ec-security-tag ec-tag-two"><i /> Protected API</span><div className="ec-security-caption">USER → POLICY → YOUR DATA</div></div>;
}

export function Frontend() {
  return <div className="ec-frontend-ui"><div className="ec-design-token"><span>DESIGN SYSTEM</span><div><i /><i /><i /><b>Aa</b></div></div><div className="ec-browser"><div className="ec-browser-top"><i /><i /><i /><span>your-product.app</span></div><div className="ec-browser-body"><div className="ec-mini-sidebar"><i /><i /><i /></div><div className="ec-mini-content"><b>A little more possibility.</b><span /><div><i /><i /><i /></div><em>Make it yours ↗</em></div></div></div><div className="ec-phone"><div /><b>Aa.</b><span /><span /><i /></div><div className="ec-cursor"><svg width="18" height="20" viewBox="0 0 18 20"><path d="m2 1 13 11-7 1-3 6Z" fill="#D4FF36" stroke="#090A0B" /></svg><span>Built with precision</span></div></div>;
}

export function Blueprint() {
  return <div className="ec-blueprint"><div className="ec-blueprint-label">PRODUCT ARCHITECTURE / v.01</div><div className="ec-blueprint-root"><Spark /> Your vision</div><div className="ec-branch"><span /><span /><span /></div><div className="ec-blueprint-nodes"><span>Interface</span><span>Platform</span><span>Data</span></div><div className="ec-roadmap">{["Define", "Build", "Launch"].map((step, i) => <span key={step} style={{ "--step": i } as CSSProperties}><i />{step}</span>)}</div></div>;
}

export function Conversation() {
  return <div className="ec-conversation"><div className="ec-chat-window"><div className="ec-chat-top"><span><Spark /> Product assistant</span><span><i /> Knowledge connected</span></div><div className="ec-message-user">How do I invite my team?</div><div className="ec-message-answer"><span className="ec-assistant-icon"><Spark /></span><div><p>Open <b>Settings → Team</b>, select <b>Invite member</b> and add their email. You can set their role before sending the invite.</p><span className="ec-citation">↗ Getting started / Team members <b>01</b></span></div></div><div className="ec-chat-input"><span>Ask a question about your product…</span><span>↑</span></div></div><div className="ec-chat-source"><span>YOUR KNOWLEDGE, CONNECTED</span><div><span>≡ Help center</span><span>≡ Documentation</span><span>≡ Product data</span></div></div></div>;
}
