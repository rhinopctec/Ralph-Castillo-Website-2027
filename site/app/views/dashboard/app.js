  // =================================================================
  // BRAND CONFIG — this is the ONLY place you need to edit to
  // re-brand this whole dashboard (outer shell + all 3 tools inside
  // it) for a different company. Swap name/tagline/logo/accent below
  // and everything else updates automatically.
  // =================================================================
  const BRAND = {
    name: 'Ralph Castillo',                      // company / product name, shown everywhere
    tagline: 'IT and security |',                  // small label in the Link Directory header
    logo: '__RPT_LOGO_URL__',                 // avatar (served by the website)
    accent: '#067089'                       // primary accent color used across all tools 
  };
  // ---- everything below this line is plumbing; no need to touch it ----

  // Stamps BRAND.name / BRAND.logo / BRAND.tagline / BRAND.accent into a
  // tool's HTML before it's loaded into its iframe.
  function applyBrand(html){
    return html
      .split('__BRAND_NAME__').join(BRAND.name)
      .split('__BRAND_LOGO_DATA__').join(BRAND.logo)
      .split('__BRAND_TAGLINE__').join(BRAND.tagline)
      .split('__BRAND_ACCENT__').join(BRAND.accent)
      // no third-party font requests: the site's own fonts are mapped in by RPT_THEME_CSS
      .replace(/@import url\('https:\/\/fonts\.googleapis\.com[^)]*\);?/g, '')
      .replace('</head>', function(){ return '<style id="rpt-theme">' + RPT_THEME_CSS + '</style></head>'; }); // first </head> only
  }

  document.title = BRAND.name + ' | Staff Dashboard';

  // Sign-in is handled by the website (staff account + session), not in the browser.


  // Each tool keeps its own full, self-contained HTML/CSS/JS and runs inside
  // its own iframe document, so the two tools' global styles and JS globals
  // never collide.
  //
  // NOTE ON STORAGE: iframes loaded via srcdoc run on an "about:srcdoc"
  // document. Depending on the browser, localStorage writes made from inside
  // a srcdoc iframe can fail to persist reliably across a reload. To avoid
  // silently losing saved links or a shift-report draft, each tool document
  // is instead loaded from a Blob URL created in this parent page. A Blob
  // URL iframe inherits the origin of the page that created it, so
  // localStorage inside the iframe behaves the same as localStorage in the
  // parent page -- no cross-origin surprises, and nothing needs to be typed
  // or escaped by hand.
  const LINKS_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n<title>__BRAND_NAME__ \u2014 Link Directory</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');\n\n  :root {\n    --ink: #06131b;\n    --navy: #14171C;\n    --brand-blue: #3d5f8f;\n    --brand-orange: #D9333F;\n    --orange-dim: #fde0e0;\n    --blue-dim: #cdeaf1;\n    --teal: #8a4b14;\n    --teal-dim: #fbe9d8;\n    --plum: #5a5f7a;\n    --plum-dim: #e6e7f2;\n    --yellow: #7a5a00;\n    --yellow-dim: #fff1cc;\n    --cyan: #0b6a94;\n    --cyan-dim: #d5f0fa;\n    --navy: #17744a;\n    --navy-dim: #ddf5e6;\n    --paper: #14171C;\n    --card: #1B1F27;\n    --field-bg: #e4f5f9;\n    --line: #2B303B;\n    --slate: #9AA1AD;\n    --slate-light: #626A78;\n    --danger: #b42318;\n    --danger-dim: #fde0e0;\n  }\n  * { box-sizing: border-box; }\n  html, body { margin: 0; padding: 0; }\n  body {\n    font-family: 'Inter', sans-serif;\n    background: var(--paper);\n    color: var(--ink);\n    min-height: 100vh;\n    font-size: 14px;\n    line-height: 1.5;\n  }\n  .disp { font-family: 'Manrope', sans-serif; }\n  .mono { font-family: 'JetBrains Mono', monospace; }\n  :focus-visible { outline: 2px solid var(--brand-orange); outline-offset: 2px; }\n\n  /* ---------- Header ---------- */\n  header.topbar {\n    background: var(--card);\n    border-bottom: 1px solid var(--line);\n    color: #06131b;\n    display: flex;\n    align-items: center;\n    gap: 18px;\n    padding: 14px 26px;\n  }\n  .logo-mark { height: 40px; display: block; }\n  .brand-divider { width: 1px; height: 26px; background: #C5D4EE; }\n  .brand-sub {\n    font-family: 'Manrope', sans-serif; font-weight: 700; font-size: 13.5px;\n    letter-spacing: 0.02em; color: #3b5663;\n  }\n  .brand-sub span { color: var(--brand-orange); }\n  .topbar-spacer { flex: 1; }\n  .clock {\n    font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: #3b5663;\n    display: flex; align-items: center; gap: 7px; white-space: nowrap;\n  }\n  .clock .led { width: 6px; height: 6px; border-radius: 50%; background: #17744A; box-shadow: 0 0 6px #17744A; }\n  .search-wrap { position: relative; width: 280px; }\n  .search-wrap input {\n    width: 100%; background: #FFFFFF; border: 1px solid #C5D4EE;\n    color: #06131b; padding: 9px 12px 9px 32px; border-radius: 7px; font-size: 13px; font-family: 'Inter', sans-serif;\n  }\n  .search-wrap input::placeholder { color: #4c6875; }\n  .search-wrap .ico { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #4c6875; font-size: 13px; pointer-events: none; }\n  .btn-add {\n    background: var(--brand-orange); color: #FFFFFF; border: none; font-weight: 700;\n    padding: 9px 16px; border-radius: 7px; cursor: pointer; font-size: 13px; font-family: 'Manrope', sans-serif;\n    white-space: nowrap;\n  }\n  .btn-add:hover { filter: brightness(1.07); }\n\n  /* ---------- Layout ---------- */\n  .shell { display: flex; min-height: calc(100vh - 58px); }\n  .rail {\n    width: 232px; flex-shrink: 0; background: var(--card); border-right: 1px solid var(--line);\n    padding: 20px 14px;\n  }\n  .rail h4 { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--slate-light); margin: 4px 0 10px 8px; font-weight: 700; }\n  .rail-item {\n    display: flex; align-items: center; gap: 9px; width: 100%; text-align: left;\n    padding: 8px 9px; border-radius: 7px; cursor: pointer; border: none; background: none;\n    font-family: 'Inter', sans-serif; font-size: 13px; color: var(--ink); margin-bottom: 1px;\n  }\n  .rail-item:hover { background: var(--field-bg); }\n  .rail-item.active { background: var(--orange-dim); color: #06131b; box-shadow: inset 2px 0 0 var(--brand-orange); }\n  .rail-item .jack { width: 9px; height: 9px; border-radius: 2px; flex-shrink: 0; }\n  .rail-item .lbl { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .rail-item .cnt { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--slate-light); }\n  .rail-item.active .cnt { color: #27434f; }\n  .rail-manage-btn {\n    width: 100%; margin-top: 6px; background: none; border: 1.5px dashed var(--line); color: var(--slate);\n    padding: 8px; border-radius: 7px; font-size: 12px; cursor: pointer; font-family: 'Inter', sans-serif;\n  }\n  .rail-manage-btn:hover { border-color: var(--slate-light); color: var(--ink); }\n\n  .main { flex: 1; padding: 22px 28px 60px; min-width: 0; }\n  .main-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 18px; }\n  .main-head h2 { font-family: 'Manrope', sans-serif; font-size: 20px; font-weight: 800; margin: 0; }\n  .main-head .cnt-sub { color: var(--slate); font-size: 12.5px; }\n\n  .grid {\n    display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 12px;\n  }\n\n  /* ---------- Port / link card (signature element) ---------- */\n  .port-card {\n    display: block; background: var(--card); border: 1px solid var(--line); border-radius: 10px;\n    padding: 14px 14px 12px; text-decoration: none; color: inherit; position: relative;\n    transition: box-shadow .15s, transform .15s, border-color .15s;\n  }\n  .port-card:hover { box-shadow: 0 6px 18px rgba(10,22,56,.14); transform: translateY(-1px); border-color: var(--slate-light); }\n  .port-top { display: flex; align-items: flex-start; gap: 10px; }\n  .jack-plate {\n    width: 34px; height: 34px; border-radius: 8px; flex-shrink: 0; position: relative;\n    display: flex; align-items: center; justify-content: center;\n  }\n  .jack-plate .pin { width: 6px; height: 6px; border-radius: 1px; background: rgba(255,255,255,0.9); }\n  .jack-plate .pin + .pin { margin-left: 4px; }\n  .port-title-wrap { min-width: 0; flex: 1; }\n  .port-num { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: var(--slate-light); letter-spacing: 0.03em; }\n  .port-title { font-weight: 700; font-size: 14px; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .port-url { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--slate); margin-top: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .port-notes { font-size: 12px; color: var(--slate); margin-top: 6px; }\n  .port-actions { position: absolute; top: 10px; right: 10px; display: flex; gap: 4px; opacity: 0; transition: opacity .12s; }\n  .port-card:hover .port-actions, .port-card:focus-within .port-actions { opacity: 1; }\n  .port-actions button {\n    width: 24px; height: 24px; border-radius: 6px; border: 1px solid var(--line); background: var(--card);\n    color: var(--slate); cursor: pointer; font-size: 12px; display: flex; align-items: center; justify-content: center;\n  }\n  .port-actions button:hover { background: var(--field-bg); color: var(--ink); }\n  .port-actions button.pinned { color: var(--yellow); border-color: var(--yellow); }\n  .favicon { width: 16px; height: 16px; border-radius: 3px; flex-shrink: 0; }\n\n  .empty-cat { grid-column: 1 / -1; text-align: center; padding: 50px 20px; border: 1.5px dashed var(--line); border-radius: 10px; color: var(--slate); }\n  .empty-cat .disp { font-size: 15.5px; color: var(--ink); margin-bottom: 5px; font-weight: 700; }\n  .empty-cat button { margin-top: 12px; }\n\n  /* ---------- Modal ---------- */\n  .overlay { position: fixed; inset: 0; background: rgba(10,22,56,.5); z-index: 50; display: none; align-items: center; justify-content: center; padding: 20px; }\n  .overlay.show { display: flex; }\n  .modal { background: var(--card); border-radius: 12px; width: 100%; max-width: 440px; max-height: 88vh; overflow-y: auto; box-shadow: 0 24px 60px rgba(0,0,0,0.28); }\n  .modal.wide { max-width: 560px; }\n  .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--line); }\n  .modal-head h3 { font-family: 'Manrope', sans-serif; font-size: 16px; margin: 0; font-weight: 800; }\n  .modal-x { background: none; border: none; font-size: 19px; color: var(--slate); cursor: pointer; line-height: 1; padding: 4px; }\n  .modal-x:hover { color: var(--ink); }\n  .modal-body { padding: 18px 20px; }\n  .modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid var(--line); }\n  .field { margin-bottom: 14px; }\n  .field label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--slate-light); font-weight: 700; margin-bottom: 6px; }\n  .field input[type=text], .field input[type=url], .field select, .field textarea {\n    width: 100%; border: 1px solid var(--line); border-radius: 7px; padding: 9px 11px; font-size: 13px;\n    font-family: 'Inter', sans-serif; background: var(--field-bg); color: var(--ink);\n  }\n  .field textarea { resize: vertical; min-height: 56px; }\n  .field-error { color: var(--danger); font-size: 12px; margin-top: 5px; }\n  .modal-error { background: var(--danger-dim); color: var(--danger); font-size: 12.5px; padding: 9px 12px; border-radius: 7px; margin-bottom: 14px; }\n  .req-star { color: var(--danger); }\n  .swatch-row { display: flex; gap: 8px; margin-top: 6px; }\n  .swatch-opt { width: 30px; height: 30px; border-radius: 7px; border: 2px solid transparent; cursor: pointer; position: relative; }\n  .swatch-opt.sel { border-color: var(--ink); }\n  .swatch-opt.sel::after { content: '\u2713'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; font-size: 12px; }\n\n  .btn-primary { background: var(--brand-orange); border: none; color: #fff; padding: 9px 16px; border-radius: 7px; font-weight: 700; font-size: 13px; cursor: pointer; font-family: 'Manrope', sans-serif; }\n  .btn-primary:hover { filter: brightness(1.08); }\n  .btn-secondary { background: var(--field-bg); border: 1px solid var(--line); color: var(--ink); padding: 9px 16px; border-radius: 7px; font-weight: 600; font-size: 13px; cursor: pointer; }\n  .btn-secondary:hover { background: var(--line); }\n  .btn-danger-text { background: none; border: none; color: var(--danger); font-size: 12px; cursor: pointer; font-weight: 600; padding: 0; }\n\n  /* category manager */\n  .cat-row { display: flex; align-items: center; gap: 10px; padding: 9px 4px; border-bottom: 1px solid var(--line); }\n  .cat-row:last-of-type { border-bottom: none; }\n  .cat-row .jack { width: 11px; height: 11px; border-radius: 2px; flex-shrink: 0; }\n  .cat-row .name { flex: 1; font-size: 13px; font-weight: 600; }\n  .cat-row .cnt { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--slate-light); }\n  .cat-add-row { display: flex; gap: 8px; margin-top: 14px; }\n  .cat-add-row input { flex: 1; }\n\n  .toast {\n    position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%) translateY(10px);\n    background: var(--card); border: 1px solid var(--line); color: #06131b; padding: 10px 18px; border-radius: 8px; font-size: 13px;\n    z-index: 60; opacity: 0; transition: opacity .2s, transform .2s; pointer-events: none;\n  }\n  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }\n  .toast.error { background: var(--danger); }\n\n  @media (max-width: 760px) {\n    .shell { flex-direction: column; }\n    .rail { width: 100%; display: flex; overflow-x: auto; gap: 6px; padding: 12px 16px; border-right: none; border-bottom: 1px solid var(--line); }\n    .rail h4 { display: none; }\n    .rail-item { flex-shrink: 0; white-space: nowrap; }\n    .rail-manage-btn { display: none; }\n    .search-wrap { width: 170px; }\n    header.topbar { flex-wrap: wrap; row-gap: 10px; }\n    .clock { display: none; }\n  }\n</style>\n</head>\n<body>\n\n<header class=\"topbar\">\n  <span class=\"brand-sub\"> __BRAND_TAGLINE__ <span>__BRAND_NAME__</span></span>\n  <div class=\"brand-divider\"></div>\n  <div class=\"clock\"><span class=\"led\"></span><span id=\"clockText\">--:--:--</span></div>\n  <div class=\"topbar-spacer\"></div>\n  <div class=\"search-wrap\"><span class=\"ico\">&#8981;</span><input type=\"text\" id=\"searchInput\" placeholder=\"Search links\u2026\" aria-label=\"Search links\"></div>\n  <button class=\"btn-add\" id=\"addLinkBtn\">+ Add link</button>\n</header>\n\n<div class=\"shell\">\n  <nav class=\"rail\" id=\"rail\" aria-label=\"Categories\"></nav>\n  <main class=\"main\">\n    <div class=\"main-head\">\n      <h2 class=\"disp\" id=\"mainTitle\">All links</h2>\n      <span class=\"cnt-sub\" id=\"mainCount\"></span>\n    </div>\n    <div class=\"grid\" id=\"grid\"></div>\n  </main>\n</div>\n\n<div class=\"overlay\" id=\"linkModalOverlay\">\n  <div class=\"modal\">\n    <div class=\"modal-head\"><h3 id=\"linkModalTitle\">Add link</h3><button class=\"modal-x\" id=\"closeLinkModal\" aria-label=\"Close\">&times;</button></div>\n    <div class=\"modal-body\" id=\"linkModalBody\"></div>\n    <div class=\"modal-foot\">\n      <button class=\"btn-secondary\" id=\"cancelLinkModal\">Cancel</button>\n      <button class=\"btn-primary\" id=\"saveLinkModal\">Save link</button>\n    </div>\n  </div>\n</div>\n\n<div class=\"overlay\" id=\"catModalOverlay\">\n  <div class=\"modal\">\n    <div class=\"modal-head\"><h3>Manage categories</h3><button class=\"modal-x\" id=\"closeCatModal\" aria-label=\"Close\">&times;</button></div>\n    <div class=\"modal-body\" id=\"catModalBody\"></div>\n    <div class=\"modal-foot\"><button class=\"btn-secondary\" id=\"doneCatModal\">Done</button></div>\n  </div>\n</div>\n\n<div class=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n\n<script>\n(function(){\n  const STORE_KEY = 'msp-dashboard-links-v2';\n  const SWATCHES = [\n    { key: 'blue',   jack: 'var(--brand-blue)', dim: 'var(--blue-dim)' },\n    { key: 'orange', jack: 'var(--brand-orange)', dim: 'var(--orange-dim)' },\n    { key: 'teal',   jack: 'var(--teal)', dim: 'var(--teal-dim)' },\n    { key: 'plum',   jack: 'var(--plum)', dim: 'var(--plum-dim)' },\n    { key: 'slate',  jack: 'var(--slate)', dim: '#e3e8f1' },\n    { key: 'yellow', jack: 'var(--yellow)', dim: 'var(--yellow-dim)' },\n    { key: 'cyan',   jack: 'var(--cyan)', dim: 'var(--cyan-dim)' },\n    { key: 'green',  jack: 'var(--navy)', dim: 'var(--navy-dim)' },\n  ];\n\n  function uid(){ return Math.random().toString(36).slice(2,9); }\n\n  function seed(){\n    const cats = [\n      { id: uid(), name: 'Infrastructure & Servers', color: 'blue' },\n      { id: uid(), name: 'Security & Access', color: 'orange' },\n      { id: uid(), name: 'Vendors & Support', color: 'teal' },\n      { id: uid(), name: 'Documentation', color: 'plum' },\n      { id: uid(), name: 'Communication', color: 'slate' },\n      { id: uid(), name: 'Internal In-House Sites', color: 'yellow' },\n      { id: uid(), name: 'Diagnostics & Status', color: 'cyan' },\n    ];\n\n    const links = [\n   { id: uid(), title: 'Microsoft 365 Admin Center', url: 'https://admin.microsoft.com', categoryId: cats[0].id, notes: '', pinned: false },\n   { id: uid(), title: 'UniFi Web Portal', url: 'https://account.ui.com/login', categoryId: cats[0].id, notes: '', pinned: false },\n    { id: uid(), title: 'Microsoft Admin Portals', url: 'https://msportals.io/?search=', categoryId: cats[0].id, notes: '', pinned: false },\n   { id: uid(), title: 'Create seriously strong passwords | By Bitwarden', url: 'https://bitwarden.com/password-generator/', categoryId: cats[1].id, notes: '', pinned: false },\n   { id: uid(), title: 'Hybrid Analysis | CrowdStrike Falcon® Sandbox', url: 'https://hybrid-analysis.com', categoryId: cats[1].id, notes: '', pinned: false },\n    { id: uid(), title: 'OpenTracker | IP Tracker', url: 'https://www.opentracker.net/feature/ip-tracker', categoryId: cats[6].id, notes: '', pinned: false },\n   { id: uid(), title: 'Cloudflare Tunnels', url: 'https://dash.cloudflare.com/', categoryId: cats[0].id, notes: 'Create secure, outbound-only connections from your infrastructure to Cloudflare without opening inbound ports.', pinned: false },\n    { id: uid(), title: 'Google Workspace Admin', url: 'https://admin.google.com', categoryId: cats[0].id, notes: '', pinned: false },\n      { id: uid(), title: 'Have I Been Pwned', url: 'https://haveibeenpwned.com', categoryId: cats[1].id, notes: 'Check breached credentials', pinned: false },\n      { id: uid(), title: 'VirusTotal', url: 'https://www.virustotal.com', categoryId: cats[1].id, notes: 'Scan suspicious files/links', pinned: false },\n      { id: uid(), title: 'CRUCIX \u2014 Intelligence Terminal', url: 'https://www.crucix.live/', categoryId: cats[1].id, notes: '', pinned: false },\n      { id: uid(), title: 'World Monitor \u2014 Real-Time Global Intelligence Dashboard', url: 'https://www.worldmonitor.app/dashboard?lat=20.0000&lon=0.0000&zoom=2.10&view=global&timeRange=24h&layers=conflicts%2Chotspots%2Cweather%2Coutages%2CcyberThreats%2Cprotests%2Cnatural%2Cfires%2CucdpEvents%2Cdisplacement', categoryId: cats[1].id, notes: '', pinned: false },\n      { id: uid(), title: 'Dell Support', url: 'https://www.dell.com/support', categoryId: cats[2].id, notes: '', pinned: false },\n      { id: uid(), title: 'HP Support', url: 'https://support.hp.com', categoryId: cats[2].id, notes: 'Warranty lookup & drivers', pinned: false },\n      { id: uid(), title: 'Lenovo Support', url: 'https://pcsupport.lenovo.com', categoryId: cats[2].id, notes: 'Warranty lookup & drivers', pinned: false },\n      { id: uid(), title: 'Apple Support', url: 'https://support.apple.com', categoryId: cats[2].id, notes: 'Coverage check & repair', pinned: false },\n      { id: uid(), title: 'Cisco Support', url: 'https://www.cisco.com/c/en/us/support/index.html', categoryId: cats[2].id, notes: '', pinned: false },\n      { id: uid(), title: 'HP Printer Drivers', url: 'https://support.hp.com/us-en/drivers', categoryId: cats[2].id, notes: '', pinned: true },\n      { id: uid(), title: 'Brother Printer Drivers', url: 'https://support.brother.com', categoryId: cats[2].id, notes: '', pinned: false },\n      { id: uid(), title: 'Canon Printer Drivers', url: 'https://www.usa.canon.com/support', categoryId: cats[2].id, notes: '', pinned: false },\n      { id: uid(), title: 'Microsoft 365 Status', url: 'https://status.office365.com', categoryId: cats[6].id, notes: 'Is it just us?', pinned: true },\n      { id: uid(), title: 'Google Workspace Status', url: 'https://www.google.com/appsstatus/dashboard/', categoryId: cats[6].id, notes: '', pinned: false },\n      { id: uid(), title: 'Downdetector', url: 'https://downdetector.com', categoryId: cats[6].id, notes: 'Third-party outage reports', pinned: true },\n      { id: uid(), title: 'Cloudflare Status', url: 'https://www.cloudflarestatus.com', categoryId: cats[6].id, notes: '', pinned: false },\n      { id: uid(), title: 'AWS Status', url: 'https://health.aws.amazon.com/health/status', categoryId: cats[6].id, notes: '', pinned: false },\n      { id: uid(), title: 'Speedtest by Ookla', url: 'https://www.speedtest.net', categoryId: cats[6].id, notes: 'Bandwidth complaints', pinned: true },\n      { id: uid(), title: 'MXToolbox', url: 'https://mxtoolbox.com', categoryId: cats[6].id, notes: 'Email / DNS / blacklist diagnostics', pinned: false },\n        { id: uid(), title: 'IP Chicken | What is my IP address?', url: 'https://www.ipchicken.com', categoryId: cats[6].id, notes: 'Email / DNS / blacklist diagnostics', pinned: false },\n    { id: uid(), title: 'WhatIsMyIP', url: 'https://whatismyipaddress.com', categoryId: cats[6].id, notes: '', pinned: false },\n      { id: uid(), title: 'DNS Checker', url: 'https://dnschecker.org', categoryId: cats[6].id, notes: 'Propagation check', pinned: false },\n      { id: uid(), title: 'SSL Checker', url: 'https://www.sslshopper.com/ssl-checker.html', categoryId: cats[6].id, notes: '', pinned: false },\n    ];\n    return { categories: cats, links: links };\n  }\n\n  function load(){\n    try {\n      const raw = localStorage.getItem(STORE_KEY);\n      if (raw) return JSON.parse(raw);\n    } catch (e) { /* fall through to seed */ }\n    const data = seed();\n    save(data);\n    return data;\n  }\n  function save(data){\n    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); return true; }\n    catch (e) { console.error(e); return false; }\n  }\n\n  let data = load();\n  let ui = {\n    activeCat: 'all',\n    search: '',\n    editingLinkId: null,\n    linkFormCatId: null,\n    linkFormColor: 'blue',\n  };\n\n  function esc(str){\n    const d = document.createElement('div');\n    d.textContent = str == null ? '' : str;\n    return d.innerHTML;\n  }\n  function swatch(key){ return SWATCHES.find(s => s.key === key) || SWATCHES[0]; }\n  function catById(id){ return data.categories.find(c => c.id === id); }\n  function countFor(catId){ return catId === 'all' ? data.links.length : data.links.filter(l => l.categoryId === catId).length; }\n  function pinnedCount(){ return data.links.filter(l => l.pinned).length; }\n  function domainOf(url){\n    try { return new URL(url).hostname.replace(/^www\\./,''); } catch(e){ return url; }\n  }\n  function faviconOf(url){\n    const d = domainOf(url);\n    const letter = (d.replace(/^www\\./, '')[0] || '?').toUpperCase();\n    let hash = 0;\n    for (let i = 0; i < d.length; i++) hash = (hash * 31 + d.charCodeAt(i)) >>> 0;\n    const hue = hash % 360;\n    const svg = '<svg xmlns=\\\"http://www.w3.org/2000/svg\\\" width=\\\"32\\\" height=\\\"32\\\"><rect width=\\\"32\\\" height=\\\"32\\\" rx=\\\"7\\\" fill=\\\"hsl(' + hue + ',42%,30%)\\\"/><text x=\\\"16\\\" y=\\\"21\\\" font-family=\\\"Arial,sans-serif\\\" font-size=\\\"14\\\" font-weight=\\\"700\\\" fill=\\\"#fff\\\" text-anchor=\\\"middle\\\">' + letter + '</text></svg>';\n    return 'data:image/svg+xml,' + encodeURIComponent(svg);\n  }\n\n  function showToast(msg, isError){\n    const t = document.querySelector('.toast');\n    t.textContent = msg;\n    t.classList.toggle('error', !!isError);\n    t.classList.add('show');\n    clearTimeout(t._timer);\n    t._timer = setTimeout(() => t.classList.remove('show'), 2400);\n  }\n\n  function updateClock(){\n    const el = document.getElementById('clockText');\n    if (el) el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });\n  }\n  setInterval(updateClock, 1000);\n  updateClock();\n\n  // ---------- rail ----------\n  function renderRail(){\n    const rail = document.getElementById('rail');\n    let html = '';\n    if (pinnedCount() > 0) {\n      html += '<h4>Quick access</h4>';\n      html += '<button class=\"rail-item ' + (ui.activeCat === 'pinned' ? 'active' : '') + '\" data-cat=\"pinned\">' +\n        '<span class=\"jack\" style=\"background:var(--yellow)\"></span><span class=\"lbl\">&#9733; Pinned</span><span class=\"cnt mono\">' + pinnedCount() + '</span></button>';\n    }\n    html += '<h4>Categories</h4>';\n    html += '<button class=\"rail-item ' + (ui.activeCat === 'all' ? 'active' : '') + '\" data-cat=\"all\">' +\n      '<span class=\"jack\" style=\"background:var(--ink)\"></span><span class=\"lbl\">All links</span><span class=\"cnt mono\">' + countFor('all') + '</span></button>';\n    data.categories.forEach(c => {\n      const sw = swatch(c.color);\n      html += '<button class=\"rail-item ' + (ui.activeCat === c.id ? 'active' : '') + '\" data-cat=\"' + c.id + '\">' +\n        '<span class=\"jack\" style=\"background:' + sw.jack + '\"></span><span class=\"lbl\">' + esc(c.name) + '</span><span class=\"cnt mono\">' + countFor(c.id) + '</span></button>';\n    });\n    html += '<button class=\"rail-manage-btn\" id=\"manageCatsBtn\">Manage categories</button>';\n    rail.innerHTML = html;\n\n    rail.querySelectorAll('[data-cat]').forEach(btn => {\n      btn.addEventListener('click', () => { ui.activeCat = btn.getAttribute('data-cat'); renderAll(); });\n    });\n    document.getElementById('manageCatsBtn').addEventListener('click', openCatModal);\n  }\n\n  // ---------- grid ----------\n  function filteredLinks(){\n    const list = data.links.filter(l => {\n      if (ui.activeCat === 'pinned') { if (!l.pinned) return false; }\n      else if (ui.activeCat !== 'all' && l.categoryId !== ui.activeCat) return false;\n      if (ui.search) {\n        const s = ui.search.toLowerCase();\n        if (!(l.title.toLowerCase().includes(s) || l.url.toLowerCase().includes(s) || (l.notes||'').toLowerCase().includes(s))) return false;\n      }\n      return true;\n    });\n    list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));\n    return list;\n  }\n\n  function renderGrid(){\n    const grid = document.getElementById('grid');\n    const list = filteredLinks();\n    const titleEl = document.getElementById('mainTitle');\n    const countEl = document.getElementById('mainCount');\n    titleEl.textContent = ui.activeCat === 'all' ? 'All links' : ui.activeCat === 'pinned' ? 'Pinned links' : (catById(ui.activeCat) ? catById(ui.activeCat).name : 'All links');\n    countEl.textContent = list.length + ' link' + (list.length === 1 ? '' : 's');\n\n    if (list.length === 0) {\n      if (ui.activeCat === 'pinned') {\n        grid.innerHTML = '<div class=\"empty-cat\"><div class=\"disp\">No pinned links yet</div><div>Hover any link card and click the star to pin it here.</div></div>';\n        return;\n      }\n      const catName = ui.activeCat === 'all' ? 'this search' : (catById(ui.activeCat) ? catById(ui.activeCat).name.toLowerCase() : 'this category');\n      grid.innerHTML = '<div class=\"empty-cat\"><div class=\"disp\">No links here yet</div><div>Add the first link for ' + esc(catName) + '.</div><button class=\"btn-primary\" id=\"emptyAddBtn\">+ Add link</button></div>';\n      document.getElementById('emptyAddBtn').addEventListener('click', () => openLinkModal(null));\n      return;\n    }\n\n    grid.innerHTML = list.map((l, i) => {\n      const cat = catById(l.categoryId);\n      const sw = swatch(cat ? cat.color : 'slate');\n      const portNum = 'P' + String(i + 1).padStart(2, '0');\n      return (\n        '<div class=\"port-card\" data-link-id=\"' + l.id + '\">' +\n          '<div class=\"port-actions\">' +\n            '<button data-pin=\"' + l.id + '\" class=\"' + (l.pinned ? 'pinned' : '') + '\" title=\"' + (l.pinned ? 'Unpin' : 'Pin to quick access') + '\" aria-label=\"Toggle pin\">&#9733;</button>' +\n            '<button data-edit=\"' + l.id + '\" title=\"Edit\" aria-label=\"Edit link\">&#9998;</button>' +\n            '<button data-del=\"' + l.id + '\" title=\"Delete\" aria-label=\"Delete link\">&#128465;</button>' +\n          '</div>' +\n          '<a class=\"port-open\" href=\"' + esc(l.url) + '\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:block;text-decoration:none;color:inherit;\">' +\n            '<div class=\"port-top\">' +\n              '<div class=\"jack-plate\" style=\"background:' + sw.jack + '\"><img class=\"favicon\" src=\"' + faviconOf(l.url) + '\" alt=\"\" onerror=\"this.style.display=\\'none\\'\"></div>' +\n              '<div class=\"port-title-wrap\">' +\n                '<div class=\"port-num mono\">' + portNum + (cat ? ' \u00b7 ' + esc(cat.name) : '') + '</div>' +\n                '<div class=\"port-title\">' + esc(l.title) + '</div>' +\n              '</div>' +\n            '</div>' +\n            '<div class=\"port-url mono\">' + esc(domainOf(l.url)) + '</div>' +\n            (l.notes ? '<div class=\"port-notes\">' + esc(l.notes) + '</div>' : '') +\n          '</a>' +\n        '</div>'\n      );\n    }).join('');\n\n    grid.querySelectorAll('[data-pin]').forEach(btn => btn.addEventListener('click', (e) => {\n      e.preventDefault(); e.stopPropagation();\n      const id = btn.getAttribute('data-pin');\n      const link = data.links.find(x => x.id === id);\n      if (!link) return;\n      link.pinned = !link.pinned;\n      save(data);\n      renderAll();\n    }));\n    grid.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', (e) => {\n      e.preventDefault(); e.stopPropagation();\n      openLinkModal(btn.getAttribute('data-edit'));\n    }));\n    grid.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', (e) => {\n      e.preventDefault(); e.stopPropagation();\n      const id = btn.getAttribute('data-del');\n      const link = data.links.find(x => x.id === id);\n      if (!link) return;\n      if (!confirm('Delete \"' + link.title + '\"?')) return;\n      data.links = data.links.filter(x => x.id !== id);\n      save(data);\n      showToast('Link deleted');\n      renderAll();\n    }));\n  }\n\n  function renderAll(){ renderRail(); renderGrid(); }\n\n  // ---------- link modal ----------\n  function openLinkModal(id){\n    ui.editingLinkId = id;\n    const link = id ? data.links.find(l => l.id === id) : null;\n    ui.linkFormCatId = link ? link.categoryId : ((ui.activeCat !== 'all' && ui.activeCat !== 'pinned') ? ui.activeCat : (data.categories[0] ? data.categories[0].id : null));\n\n    document.getElementById('linkModalTitle').textContent = link ? 'Edit link' : 'Add link';\n    const body = document.getElementById('linkModalBody');\n    body.innerHTML =\n      '<div class=\"field\"><label for=\"lf-title\">Title <span class=\"req-star\">*</span></label><input type=\"text\" id=\"lf-title\" value=\"' + (link ? esc(link.title) : '') + '\" placeholder=\"e.g. VPN Portal\"></div>' +\n      '<div class=\"field\"><label for=\"lf-url\">URL <span class=\"req-star\">*</span></label><input type=\"url\" id=\"lf-url\" value=\"' + (link ? esc(link.url) : '') + '\" placeholder=\"https://\u2026\"></div>' +\n      '<div class=\"field\"><label for=\"lf-cat\">Category</label><select id=\"lf-cat\">' +\n        data.categories.map(c => '<option value=\"' + c.id + '\" ' + (c.id === ui.linkFormCatId ? 'selected' : '') + '>' + esc(c.name) + '</option>').join('') +\n      '</select></div>' +\n      '<div class=\"field\"><label for=\"lf-notes\">Notes (optional)</label><textarea id=\"lf-notes\" placeholder=\"What this link is for\u2026\">' + (link ? esc(link.notes || '') : '') + '</textarea></div>';\n\n    document.getElementById('linkModalOverlay').classList.add('show');\n    setTimeout(() => document.getElementById('lf-title').focus(), 30);\n  }\n  function closeLinkModal(){ document.getElementById('linkModalOverlay').classList.remove('show'); ui.editingLinkId = null; }\n\n  function saveLinkFromModal(){\n    const title = document.getElementById('lf-title').value.trim();\n    let url = document.getElementById('lf-url').value.trim();\n    const categoryId = document.getElementById('lf-cat').value;\n    const notes = document.getElementById('lf-notes').value.trim();\n\n    if (!title) { showToast('Title is required', true); return; }\n    if (!url) { showToast('URL is required', true); return; }\n    if (!/^https?:\\/\\//i.test(url)) url = 'https://' + url;\n    try { new URL(url); } catch (e) { showToast('That URL doesn\\'t look valid', true); return; }\n    if (!categoryId) { showToast('Add a category first', true); return; }\n\n    if (ui.editingLinkId) {\n      const link = data.links.find(l => l.id === ui.editingLinkId);\n      link.title = title; link.url = url; link.categoryId = categoryId; link.notes = notes;\n      showToast('Link updated');\n    } else {\n      data.links.unshift({ id: uid(), title, url, categoryId, notes, pinned: false });\n      showToast('Link added');\n    }\n    save(data);\n    closeLinkModal();\n    renderAll();\n  }\n\n  // ---------- category modal ----------\n  function renderCatModalBody(){\n    const body = document.getElementById('catModalBody');\n    let html = '';\n    data.categories.forEach(c => {\n      const sw = swatch(c.color);\n      html += '<div class=\"cat-row\" data-cat-row=\"' + c.id + '\">' +\n        '<span class=\"jack\" style=\"background:' + sw.jack + '\"></span>' +\n        '<span class=\"name\">' + esc(c.name) + '</span>' +\n        '<span class=\"cnt mono\">' + countFor(c.id) + ' link' + (countFor(c.id) === 1 ? '' : 's') + '</span>' +\n        '<button class=\"btn-danger-text\" data-del-cat=\"' + c.id + '\">Delete</button>' +\n      '</div>';\n    });\n    html += '<div class=\"cat-add-row\">' +\n      '<input type=\"text\" id=\"newCatName\" placeholder=\"New category name\">' +\n      '<button class=\"btn-primary\" id=\"addCatBtn\">Add</button>' +\n    '</div>' +\n    '<div class=\"swatch-row\" id=\"newCatSwatches\" style=\"margin-top:10px;\"></div>';\n    body.innerHTML = html;\n\n    const sw = document.getElementById('newCatSwatches');\n    sw.innerHTML = SWATCHES.map(s => '<div class=\"swatch-opt ' + (ui.linkFormColor === s.key ? 'sel' : '') + '\" data-swatch=\"' + s.key + '\" style=\"background:' + s.jack + '\"></div>').join('');\n    sw.querySelectorAll('[data-swatch]').forEach(el => el.addEventListener('click', () => {\n      ui.linkFormColor = el.getAttribute('data-swatch');\n      renderCatModalBody();\n    }));\n\n    body.querySelectorAll('[data-del-cat]').forEach(btn => btn.addEventListener('click', () => {\n      const id = btn.getAttribute('data-del-cat');\n      const cat = catById(id);\n      const n = countFor(id);\n      if (n > 0 && !confirm('\"' + cat.name + '\" has ' + n + ' link' + (n===1?'':'s') + '. Delete the category and move those links to Uncategorized?')) return;\n      data.categories = data.categories.filter(c => c.id !== id);\n      let uncategorized = data.categories.find(c => c.name === 'Uncategorized');\n      if (n > 0) {\n        if (!uncategorized) { uncategorized = { id: uid(), name: 'Uncategorized', color: 'slate' }; data.categories.push(uncategorized); }\n        data.links.forEach(l => { if (l.categoryId === id) l.categoryId = uncategorized.id; });\n      }\n      if (ui.activeCat === id) ui.activeCat = 'all';\n      save(data);\n      renderCatModalBody();\n      renderAll();\n    }));\n\n    document.getElementById('addCatBtn').addEventListener('click', () => {\n      const name = document.getElementById('newCatName').value.trim();\n      if (!name) { showToast('Enter a category name', true); return; }\n      data.categories.push({ id: uid(), name, color: ui.linkFormColor });\n      save(data);\n      showToast('Category added');\n      renderCatModalBody();\n      renderAll();\n    });\n  }\n  function openCatModal(){ renderCatModalBody(); document.getElementById('catModalOverlay').classList.add('show'); }\n  function closeCatModal(){ document.getElementById('catModalOverlay').classList.remove('show'); }\n\n  // ---------- wiring ----------\n  document.getElementById('addLinkBtn').addEventListener('click', () => openLinkModal(null));\n  document.getElementById('closeLinkModal').addEventListener('click', closeLinkModal);\n  document.getElementById('cancelLinkModal').addEventListener('click', closeLinkModal);\n  document.getElementById('saveLinkModal').addEventListener('click', saveLinkFromModal);\n  document.getElementById('linkModalOverlay').addEventListener('click', (e) => { if (e.target.id === 'linkModalOverlay') closeLinkModal(); });\n\n  document.getElementById('closeCatModal').addEventListener('click', closeCatModal);\n  document.getElementById('doneCatModal').addEventListener('click', closeCatModal);\n  document.getElementById('catModalOverlay').addEventListener('click', (e) => { if (e.target.id === 'catModalOverlay') closeCatModal(); });\n\n  document.getElementById('searchInput').addEventListener('input', (e) => { ui.search = e.target.value; renderGrid(); });\n\n  document.addEventListener('keydown', (e) => {\n    if (e.key === 'Escape') { closeLinkModal(); closeCatModal(); }\n    if (e.key === 'Enter' && document.getElementById('linkModalOverlay').classList.contains('show')) {\n      const active = document.activeElement;\n      if (active && active.tagName !== 'TEXTAREA') saveLinkFromModal();\n    }\n  });\n\n  renderAll();\n})();\n<\/script>\n</body>\n</html>\n";
  const SHIFT_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - IT End-of-Shift Report Creator</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n\n  :root{\n    --bg: #14171c;\n    --panel: #1b1f27;\n    --panel-2: #e4f5f9;\n    --line: #2b303b;\n    --line-soft: #262a34;\n    --text: #e7e9ee;\n    --text-dim: #9aa1ad;\n    --text-faint: #626a78;\n    --ok: #17744a;\n    --warn: #7a5200;\n    --bad: #b42318;\n    --accent: #b0333b;\n    --brand-accent: #d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{\n    margin:0;\n    background:var(--bg);\n    color:var(--text);\n    font-family:'Inter',sans-serif;\n    padding:28px 20px 60px;\n  }\n  .wrap{max-width:1180px;margin:0 auto;}\n\n  .masthead{\n    display:flex;\n    align-items:center;\n    justify-content:space-between;\n    border-bottom:1px solid var(--line);\n    padding-bottom:16px;\n    margin-bottom:24px;\n    flex-wrap:wrap;\n    gap:8px;\n  }\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:15px;\n    font-weight:600;\n    color:var(--text);\n    letter-spacing:0.02em;\n  }\n  .masthead h1{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:15px;\n    font-weight:500;\n    letter-spacing:0.02em;\n    margin:0;\n    color:var(--text-dim);\n  }\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:12px;\n    color:var(--text-faint);\n    letter-spacing:0.08em;\n    text-transform:uppercase;\n  }\n\n  .grid{\n    display:grid;\n    grid-template-columns:minmax(0,1fr) minmax(0,1fr);\n    gap:20px;\n  }\n  @media (max-width:900px){ .grid{grid-template-columns:1fr;} }\n\n  .card{\n    background:var(--panel);\n    border:1px solid var(--line);\n    border-radius:6px;\n    padding:18px 20px;\n    margin-bottom:16px;\n  }\n  .card h2{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:12px;\n    letter-spacing:0.1em;\n    text-transform:uppercase;\n    color:var(--text-dim);\n    margin:0 0 14px;\n    padding-bottom:8px;\n    border-bottom:1px dashed var(--line);\n  }\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:140px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=time], textarea, select{\n    background:var(--panel-2);\n    border:1px solid var(--line);\n    color:var(--text);\n    border-radius:4px;\n    padding:8px 10px;\n    font-family:'Inter',sans-serif;\n    font-size:13.5px;\n    width:100%;\n  }\n  input:focus, textarea:focus, select:focus{\n    outline:none;\n    border-color:var(--brand-accent);\n  }\n  textarea{resize:vertical;min-height:64px;line-height:1.5;}\n\n  .sys-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px;}\n  .sys-item{\n    display:flex;align-items:center;gap:9px;\n    padding:7px 8px;\n    border:1px solid var(--line-soft);\n    border-radius:4px;\n    cursor:pointer;\n    font-size:13px;\n    user-select:none;\n  }\n  .sys-item input{accent-color:var(--ok);width:15px;height:15px;flex-shrink:0;}\n  .sys-item.add-row{border-style:dashed;color:var(--text-faint);}\n  .sys-item.add-row input[type=text]{border:none;background:transparent;padding:0;font-size:13px;}\n\n  .status-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}\n  .sys-item input:checked ~ .status-dot{background:var(--ok);}\n\n  .list-block{margin-bottom:10px;}\n  .list-block textarea{font-family:'IBM Plex Mono',monospace;font-size:12.5px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:5px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;}\n  button{\n    font-family:'Inter',sans-serif;\n    font-weight:500;\n    font-size:13px;\n    padding:9px 16px;\n    border-radius:4px;\n    border:1px solid var(--line);\n    background:var(--panel-2);\n    color:var(--text);\n    cursor:pointer;\n  }\n  button:hover{border-color:var(--text-faint);}\n  button.primary{\n    background:var(--brand-accent);\n    border-color:var(--brand-accent);\n    color:#fff;\n  }\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n\n  .printout-shell{\n    background:var(--panel);\n    border:1px solid var(--line);\n    border-radius:6px;\n    padding:0;\n    overflow:hidden;\n    position:sticky;\n    top:20px;\n  }\n  .printout-head{\n    display:flex;\n    justify-content:space-between;\n    align-items:center;\n    padding:12px 18px;\n    border-bottom:1px solid var(--line);\n    background:var(--panel-2);\n  }\n  .printout-head-left{display:flex;align-items:center;gap:10px;}\n  .printout-head-left img{height:22px;width:auto;}\n  .printout-head span.label{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:11px;\n    color:var(--text-faint);\n    letter-spacing:0.08em;\n    text-transform:uppercase;\n  }\n  .printout-actions{display:flex;gap:8px;}\n  .printout-actions button{padding:6px 10px;font-size:12px;}\n  #output{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:12.5px;\n    line-height:1.65;\n    color:#06131b;\n    white-space:pre-wrap;\n    padding:20px;\n    margin:0;\n    max-height:70vh;\n    overflow-y:auto;\n  }\n  .copied-msg{\n    font-size:11px;\n    color:var(--ok);\n    padding:0 18px 10px;\n    height:14px;\n  }\n  .empty-note{color:var(--text-faint);}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>IT <span>End-of-Shift</span> Report</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Report creator</div>\n  </div>\n\n  <div class=\"grid\">\n\n    <!-- LEFT: FORM -->\n    <div>\n\n      <div class=\"card\">\n        <h2>Shift details</h2>\n        <div class=\"field-row\">\n          <div class=\"field\"><label>Date</label><input type=\"date\" id=\"date\"></div>\n          <div class=\"field\"><label>Shift</label>\n            <select id=\"shift\">\n              <option>Day</option>\n              <option>Evening</option>\n              <option>Night</option>\n              <option>Weekend</option>\n              <option>On-Call</option>\n            </select>\n          </div>\n        </div>\n        <div class=\"field-row\">\n          <div class=\"field\"><label>Start time</label><input type=\"time\" id=\"startTime\"></div>\n          <div class=\"field\"><label>End time</label><input type=\"time\" id=\"endTime\"></div>\n        </div>\n        <div class=\"field-row\">\n          <div class=\"field\"><label>Tech</label><input type=\"text\" id=\"tech\" placeholder=\"Full name\"></div>\n          <div class=\"field\"><label>Team</label><input type=\"text\" id=\"team\" placeholder=\"e.g. ITS\"></div>\n        </div>\n        <div class=\"field-row\">\n          <div class=\"field\"><label>Location</label><input type=\"text\" id=\"location\" placeholder=\"e.g. Medellín office\"></div>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Systems checked</h2>\n        <div class=\"sys-grid\" id=\"sysGrid\"></div>\n        <div class=\"sys-item add-row\" style=\"margin-top:8px;\">\n          <input type=\"text\" id=\"newSysName\" placeholder=\"Add another system, press Enter\">\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Priority tickets</h2>\n        <div class=\"list-block\"><textarea id=\"tickets\" placeholder=\"One per line, e.g.&#10;#4821 - printer offline, 3rd floor - resolved\"></textarea></div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Tickets worked on</h2>\n        <div class=\"list-block\"><textarea id=\"ticketsWorkOn\" placeholder=\"One per line, tickets currently being worked\"></textarea></div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Incidents / outages</h2>\n        <div class=\"list-block\"><textarea id=\"incidents\" placeholder=\"One per line, or leave blank for None\"></textarea></div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Follow-ups / next shift</h2>\n        <div class=\"list-block\"><textarea id=\"followups\" placeholder=\"One per line\"></textarea></div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Notes and handoff</h2>\n        <div class=\"list-block\">\n          <textarea id=\"notes\" rows=\"6\" placeholder=\"One item per line, will be numbered automatically\"></textarea>\n          <div class=\"hint\">Each line becomes a numbered item in the report.</div>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <h2>Blockers / risks</h2>\n        <div class=\"list-block\"><textarea id=\"blockers\" placeholder=\"Leave blank for None\"></textarea></div>\n      </div>\n\n      <div class=\"btn-row\" style=\"margin-bottom:8px;\">\n        <button class=\"primary\" onclick=\"generateReport()\">Generate report</button>\n        <button onclick=\"clearForm()\">Clear form</button>\n      </div>\n      <div class=\"hint\" style=\"margin-bottom:40px;\">Draft auto-saves in this browser as you type.<span id=\"draftSavedAt\"></span></div>\n\n    </div>\n\n    <!-- RIGHT: OUTPUT -->\n    <div>\n      <div class=\"printout-shell\">\n        <div class=\"printout-head\">\n          <div class=\"printout-head-left\">\n            <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\">\n            <span class=\"label\">Generated report</span>\n          </div>\n          <div class=\"printout-actions\">\n            <button onclick=\"copyOutput()\">Copy</button>\n            <button onclick=\"downloadOutput()\">Download .txt</button>\n          </div>\n        </div>\n        <div class=\"copied-msg\" id=\"copiedMsg\"></div>\n        <pre id=\"output\"><span class=\"empty-note\">Fill in the form and click \"Generate report\" to build the report here.</span></pre>\n      </div>\n    </div>\n\n  </div>\n</div>\n\n<script>\nconst defaultSystems = [\n  \"Laptop / Desktop Provisioning\",\n  \"Operating System (OS) Re-installation\",\n  \"Network\",\n  \"Web Apps\",\n  \"On-Prem Servers\",\n  \"Server Racks\",\n  \"Cloud Servers\",\n  \"Cloud Services\",\n  \"Monitoring\",\n  \"Applications / Software\",\n  \"O365 Platform\",\n  \"ioT\"\n];\n\nconst DRAFT_KEY = 'msp-dashboard-shift-draft-v1';\nconst DRAFT_FIELDS = ['date','shift','startTime','endTime','tech','team','location','tickets','ticketsWorkOn','incidents','followups','notes','blockers'];\n\nfunction todayISO(){\n  const d = new Date();\n  return d.toISOString().slice(0,10);\n}\n\nlet draft = null;\ntry {\n  const raw = localStorage.getItem(DRAFT_KEY);\n  if (raw) draft = JSON.parse(raw);\n} catch(e) { /* ignore, start fresh */ }\n\nlet systems = (draft && draft.systems) ? draft.systems : defaultSystems.map(name => ({name, checked:true}));\n\nfunction renderSystems(){\n  const grid = document.getElementById('sysGrid');\n  grid.innerHTML = '';\n  systems.forEach((sys, i) => {\n    const label = document.createElement('label');\n    label.className = 'sys-item';\n    label.innerHTML = `<input type=\"checkbox\" data-idx=\"${i}\" ${sys.checked ? 'checked' : ''}>\n      <span class=\"status-dot\"></span>\n      <span>${sys.name}</span>`;\n    label.querySelector('input').addEventListener('change', e => {\n      systems[i].checked = e.target.checked;\n      saveDraft();\n    });\n    grid.appendChild(label);\n  });\n}\nrenderSystems();\n\ndocument.getElementById('newSysName').addEventListener('keydown', e => {\n  if(e.key === 'Enter' && e.target.value.trim()){\n    systems.push({name: e.target.value.trim(), checked: true});\n    e.target.value = '';\n    renderSystems();\n    saveDraft();\n  }\n});\n\ndocument.getElementById('date').value = (draft && draft.date) || todayISO();\nDRAFT_FIELDS.forEach(id => {\n  if (id === 'date') return;\n  const el = document.getElementById(id);\n  if (el && draft && draft[id] !== undefined) el.value = draft[id];\n});\n\nfunction updateSavedAt(){\n  const el = document.getElementById('draftSavedAt');\n  if (el) el.textContent = ' \\u2014 last saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });\n}\nif (draft) updateSavedAt();\n\nfunction saveDraft(){\n  try {\n    const out = { systems };\n    DRAFT_FIELDS.forEach(id => {\n      const el = document.getElementById(id);\n      if (el) out[id] = el.value;\n    });\n    localStorage.setItem(DRAFT_KEY, JSON.stringify(out));\n    updateSavedAt();\n  } catch(e) { /* storage unavailable; draft just won't persist */ }\n}\n\nDRAFT_FIELDS.forEach(id => {\n  const el = document.getElementById(id);\n  if (el) el.addEventListener('input', saveDraft);\n});\n\nfunction fmtDate(iso){\n  if(!iso) return '____-__-__';\n  const [y,m,d] = iso.split('-');\n  return `${y}-${parseInt(m)}-${parseInt(d)}`;\n}\nfunction fmtTime(t){\n  if(!t) return '--:--';\n  let [h,m] = t.split(':').map(Number);\n  const ampm = h >= 12 ? 'pm' : 'am';\n  h = h % 12; if(h === 0) h = 12;\n  return `${h}:${String(m).padStart(2,'0')}${ampm}`;\n}\nfunction linesOrNone(val){\n  const lines = val.split('\\n').map(l => l.trim()).filter(Boolean);\n  return lines.length ? lines.join('\\n') : 'None';\n}\nfunction numberedOrNone(val){\n  const lines = val.split('\\n').map(l => l.trim()).filter(Boolean);\n  if(!lines.length) return 'None';\n  return lines.map((l,i) => `${i+1}. ${l}`).join('\\n');\n}\n\nfunction buildReportText(){\n  const date = fmtDate(document.getElementById('date').value);\n  const shift = document.getElementById('shift').value;\n  const start = fmtTime(document.getElementById('startTime').value);\n  const end = fmtTime(document.getElementById('endTime').value);\n  const tech = document.getElementById('tech').value.trim() || '____________';\n  const team = document.getElementById('team').value.trim() || '____________';\n  const location = document.getElementById('location').value.trim() || '____________';\n\n  const sysLines = systems.map(s => `${s.checked ? '\\u2714' : '\\u2718'}  ${s.name}`).join('\\n');\n\n  const tickets = linesOrNone(document.getElementById('tickets').value);\n  const ticketsWorkOn = linesOrNone(document.getElementById('ticketsWorkOn').value);\n  const incidents = linesOrNone(document.getElementById('incidents').value);\n  const followups = linesOrNone(document.getElementById('followups').value);\n  const notes = numberedOrNone(document.getElementById('notes').value);\n  const blockers = linesOrNone(document.getElementById('blockers').value);\n\n  return `=== __BRAND_NAME__ - IT End-of-Shift Report ===\nDate: ${date}\nShift: ${shift}\nStart Time: ${start}\nEnd Time: ${end}\nTech: ${tech}\nTeam: ${team}\nLocation: ${location}\n--- Systems Checked ---\n${sysLines}\n--- Priority Tickets ---\n${tickets}\n--- Tickets Worked On ---\n${ticketsWorkOn}\n--- Incidents / Outages ---\n${incidents}\n--- Follow-Ups / Next Shift ---\n${followups}\n--- Notes & Handoff ---\n${notes}\n--- Blockers / Risks ---\n${blockers}`;\n}\n\nfunction generateReport(){\n  const text = buildReportText();\n  document.getElementById('output').textContent = text;\n  document.getElementById('copiedMsg').textContent = '';\n}\n\nfunction copyOutput(){\n  const text = document.getElementById('output').textContent;\n  if(!text || text.includes('Fill in the form')) return;\n  navigator.clipboard.writeText(text).then(() => {\n    const msg = document.getElementById('copiedMsg');\n    msg.textContent = 'Copied to clipboard';\n    setTimeout(() => msg.textContent = '', 2000);\n  });\n}\n\nfunction downloadOutput(){\n  const text = document.getElementById('output').textContent;\n  if(!text || text.includes('Fill in the form')) return;\n  const dateVal = document.getElementById('date').value || 'report';\n  const blob = new Blob([text], {type:'text/plain'});\n  const a = document.createElement('a');\n  a.href = URL.createObjectURL(blob);\n  a.download = `shift-report-${dateVal}.txt`;\n  a.click();\n}\n\nfunction clearForm(){\n  if (!confirm('Clear the whole form? This can\\'t be undone.')) return;\n  document.querySelectorAll('input[type=text], textarea').forEach(el => el.value = '');\n  document.getElementById('date').value = todayISO();\n  document.getElementById('shift').value = 'Day';\n  document.getElementById('startTime').value = '';\n  document.getElementById('endTime').value = '';\n  systems = defaultSystems.map(name => ({name, checked:true}));\n  renderSystems();\n  document.getElementById('output').innerHTML = '<span class=\"empty-note\">Fill in the form and click \"Generate report\" to build the report here.</span>';\n  try { localStorage.removeItem(DRAFT_KEY); } catch(e) { /* ignore */ }\n}\n<\/script>\n</body>\n</html>\n";
  const NOTES_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Technician's Notes</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n\n  :root{\n    --bg: #14171c;\n    --panel: #1b1f27;\n    --panel-2: #e4f5f9;\n    --line: #2b303b;\n    --line-soft: #262a34;\n    --text: #e7e9ee;\n    --text-dim: #9aa1ad;\n    --text-faint: #626a78;\n    --ok: #17744a;\n    --warn: #7a5200;\n    --bad: #b42318;\n    --brand-accent: #d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{\n    margin:0;\n    background:var(--bg);\n    color:var(--text);\n    font-family:'Inter',sans-serif;\n    padding:28px 20px 60px;\n  }\n  .wrap{max-width:1180px;margin:0 auto;}\n\n  .masthead{\n    display:flex;\n    align-items:center;\n    justify-content:space-between;\n    border-bottom:1px solid var(--line);\n    padding-bottom:16px;\n    margin-bottom:24px;\n    flex-wrap:wrap;\n    gap:8px;\n  }\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:15px;\n    font-weight:600;\n    color:var(--text);\n    letter-spacing:0.02em;\n  }\n  .masthead h1{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:15px;\n    font-weight:500;\n    letter-spacing:0.02em;\n    margin:0;\n    color:var(--text-dim);\n  }\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:12px;\n    color:var(--text-faint);\n    letter-spacing:0.08em;\n    text-transform:uppercase;\n  }\n\n  .grid{\n    display:grid;\n    grid-template-columns:minmax(0,1fr) minmax(0,1fr);\n    gap:20px;\n  }\n  @media (max-width:900px){ .grid{grid-template-columns:1fr;} }\n\n  .card{\n    background:var(--panel);\n    border:1px solid var(--line);\n    border-radius:6px;\n    padding:18px 20px;\n    margin-bottom:16px;\n  }\n  .card h2{\n    font-family:'IBM Plex Mono',monospace;\n    font-size:12px;\n    letter-spacing:0.1em;\n    text-transform:uppercase;\n    color:var(--text-dim);\n    margin:0 0 14px;\n    padding-bottom:8px;\n    border-bottom:1px dashed var(--line);\n    display:flex;\n    align-items:center;\n    justify-content:space-between;\n  }\n\n  textarea, input[type=text]{\n    background:var(--panel-2);\n    border:1px solid var(--line);\n    color:var(--text);\n    border-radius:4px;\n    padding:8px 10px;\n    font-family:'Inter',sans-serif;\n    font-size:13.5px;\n    width:100%;\n  }\n  input:focus, textarea:focus{ outline:none; border-color:var(--brand-accent); }\n\n  #freeNotes{ min-height:420px; line-height:1.6; resize:vertical; font-family:'IBM Plex Mono',monospace; font-size:13px; }\n\n  .log-add-row{ display:flex; gap:8px; margin-bottom:14px; }\n  .log-add-row input{ flex:1; }\n\n  .log-list{ list-style:none; margin:0; padding:0; max-height:420px; overflow-y:auto; }\n  .log-entry{\n    display:flex; align-items:flex-start; gap:10px;\n    padding:8px 0; border-bottom:1px solid var(--line-soft);\n    font-size:13px;\n  }\n  .log-entry:last-child{ border-bottom:none; }\n  .log-time{\n    font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--text-faint);\n    white-space:nowrap; padding-top:2px; flex-shrink:0;\n  }\n  .log-text{ flex:1; word-break:break-word; }\n  .log-del{\n    background:none; border:none; color:var(--text-faint); cursor:pointer;\n    font-size:15px; line-height:1; padding:0 2px; flex-shrink:0;\n  }\n  .log-del:hover{ color:var(--bad); }\n  .empty-note{ color:var(--text-faint); font-size:13px; }\n\n  .btn-row{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}\n  button{\n    font-family:'Inter',sans-serif;\n    font-weight:500;\n    font-size:13px;\n    padding:9px 16px;\n    border-radius:4px;\n    border:1px solid var(--line);\n    background:var(--panel-2);\n    color:var(--text);\n    cursor:pointer;\n  }\n  button:hover{border-color:var(--text-faint);}\n  button.primary{ background:var(--brand-accent); border-color:var(--brand-accent); color:#fff; }\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .copied-msg{ font-size:11px; color:var(--ok); height:14px; margin-top:6px; }\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Technician's <span>Notes</span></h1>\n      </div>\n    </div>\n    <div class=\"tag\">Scratchpad</div>\n  </div>\n\n  <div class=\"grid\">\n\n    <!-- LEFT: FREEFORM NOTES -->\n    <div>\n      <div class=\"card\">\n        <h2>Freeform notes</h2>\n        <textarea id=\"freeNotes\" placeholder=\"Anything worth remembering \u2014 passwords you were handed, a part number, who to call back, what you tried already...\"></textarea>\n        <div class=\"btn-row\">\n          <button onclick=\"copyNotes()\">Copy</button>\n          <button onclick=\"clearNotes()\">Clear</button>\n        </div>\n        <div class=\"copied-msg\" id=\"notesCopiedMsg\"></div>\n        <div class=\"hint\">Auto-saves in this browser as you type.<span id=\"notesSavedAt\"></span></div>\n      </div>\n    </div>\n\n    <!-- RIGHT: QUICK TIMESTAMPED LOG -->\n    <div>\n      <div class=\"card\">\n        <h2>Quick timestamped log</h2>\n        <div class=\"log-add-row\">\n          <input type=\"text\" id=\"logInput\" placeholder=\"e.g. Rebooted switch in IDF closet, press Enter\">\n          <button class=\"primary\" onclick=\"addLogEntry()\">Add</button>\n        </div>\n        <ul class=\"log-list\" id=\"logList\"></ul>\n        <div class=\"btn-row\">\n          <button onclick=\"copyLog()\">Copy log</button>\n          <button onclick=\"clearLog()\">Clear log</button>\n        </div>\n        <div class=\"copied-msg\" id=\"logCopiedMsg\"></div>\n        <div class=\"hint\">Each entry is stamped with the time you added it \u2014 handy for building the shift report later.</div>\n      </div>\n    </div>\n\n  </div>\n</div>\n\n<script>\nconst NOTES_KEY = 'msp-dashboard-tech-notes-v1';\nconst LOG_KEY = 'msp-dashboard-tech-log-v1';\n\n// ---------- freeform notes ----------\nconst notesEl = document.getElementById('freeNotes');\ntry {\n  const saved = localStorage.getItem(NOTES_KEY);\n  if (saved) notesEl.value = saved;\n} catch(e) { /* storage unavailable; start blank */ }\n\nfunction updateNotesSavedAt(){\n  const el = document.getElementById('notesSavedAt');\n  if (el) el.textContent = ' \\u2014 last saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });\n}\n\nfunction saveNotes(){\n  try { localStorage.setItem(NOTES_KEY, notesEl.value); updateNotesSavedAt(); } catch(e) { /* ignore */ }\n}\nnotesEl.addEventListener('input', saveNotes);\nif (notesEl.value) updateNotesSavedAt();\n\nfunction copyNotes(){\n  if (!notesEl.value.trim()) return;\n  navigator.clipboard.writeText(notesEl.value).then(() => {\n    const msg = document.getElementById('notesCopiedMsg');\n    msg.textContent = 'Copied to clipboard';\n    setTimeout(() => msg.textContent = '', 2000);\n  });\n}\nfunction clearNotes(){\n  if (!notesEl.value.trim()) return;\n  if (!confirm('Clear all freeform notes? This can\\'t be undone.')) return;\n  notesEl.value = '';\n  saveNotes();\n}\n\n// ---------- quick timestamped log ----------\nlet logEntries = [];\ntry {\n  const raw = localStorage.getItem(LOG_KEY);\n  if (raw) logEntries = JSON.parse(raw);\n} catch(e) { logEntries = []; }\n\nfunction saveLog(){\n  try { localStorage.setItem(LOG_KEY, JSON.stringify(logEntries)); } catch(e) { /* ignore */ }\n}\n\nfunction fmtNow(){\n  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });\n}\n\nfunction renderLog(){\n  const list = document.getElementById('logList');\n  if (!logEntries.length) {\n    list.innerHTML = '<li class=\"empty-note\">No entries yet. Add one above as you work.</li>';\n    return;\n  }\n  list.innerHTML = logEntries.map((entry, i) =>\n    '<li class=\"log-entry\">' +\n      '<span class=\"log-time\">' + entry.time + '</span>' +\n      '<span class=\"log-text\"></span>' +\n      '<button class=\"log-del\" data-idx=\"' + i + '\" title=\"Delete entry\" aria-label=\"Delete entry\">&times;</button>' +\n    '</li>'\n  ).join('');\n  // set text content safely (avoids HTML injection from typed notes)\n  list.querySelectorAll('.log-entry').forEach((li, i) => {\n    li.querySelector('.log-text').textContent = logEntries[i].text;\n  });\n  list.querySelectorAll('.log-del').forEach(btn => btn.addEventListener('click', () => {\n    logEntries.splice(Number(btn.getAttribute('data-idx')), 1);\n    saveLog();\n    renderLog();\n  }));\n}\nrenderLog();\n\nfunction addLogEntry(){\n  const input = document.getElementById('logInput');\n  const text = input.value.trim();\n  if (!text) return;\n  logEntries.push({ time: fmtNow(), text });\n  input.value = '';\n  saveLog();\n  renderLog();\n}\ndocument.getElementById('logInput').addEventListener('keydown', e => {\n  if (e.key === 'Enter') addLogEntry();\n});\n\nfunction copyLog(){\n  if (!logEntries.length) return;\n  const text = logEntries.map(e => '[' + e.time + '] ' + e.text).join('\\n');\n  navigator.clipboard.writeText(text).then(() => {\n    const msg = document.getElementById('logCopiedMsg');\n    msg.textContent = 'Copied to clipboard';\n    setTimeout(() => msg.textContent = '', 2000);\n  });\n}\nfunction clearLog(){\n  if (!logEntries.length) return;\n  if (!confirm('Clear the whole log? This can\\'t be undone.')) return;\n  logEntries = [];\n  saveLog();\n  renderLog();\n}\n<\/script>\n</body>\n</html>\n";

  const ASSETS_HTML = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>__BRAND_NAME__ - Asset Inventory</title>
<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>
<style>
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
  :root{
    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;
    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;
    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;
  }
  *{box-sizing:border-box;}
  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}
  .wrap{max-width:1180px;margin:0 auto;}
  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}
  .brand-block{display:flex;align-items:center;gap:16px;}
  .brand-logo{height:46px;width:auto;display:block;}
  .brand-divider{width:1px;height:30px;background:var(--line);}
  .brand-text{display:flex;flex-direction:column;gap:1px;}
  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}
  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}
  .masthead h1 span{color:var(--brand-accent);}
  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}

  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}
  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}

  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}
  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}
  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}
  input[type=text], input[type=date], textarea, select{
    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;
    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;
  }
  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}
  textarea{resize:vertical;min-height:56px;}

  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}
  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}
  button:hover{border-color:var(--text-faint);}
  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}
  button.primary:hover{filter:brightness(1.08);}
  button:active{transform:scale(0.98);}
  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}
  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}

  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}
  .toolbar input[type=text]{flex:2;min-width:180px;}
  .toolbar select{flex:1;min-width:130px;}

  .asset-list{list-style:none;margin:0;padding:0;}
  .asset-row{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}
  .asset-row:last-child{border-bottom:none;}
  .asset-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}
  .asset-main{flex:1;min-width:0;}
  .asset-title{font-weight:600;font-size:13.5px;}
  .asset-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}
  .asset-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}
  .asset-meta span b{color:var(--text);font-weight:500;}
  .asset-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}
  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}
  .badge-ok{background:#ddf5e6;color:var(--ok);}
  .badge-warn{background:#fff1cc;color:var(--warn);}
  .badge-bad{background:#fde0e0;color:var(--bad);}
  .badge-dim{background:var(--panel-2);color:var(--text-faint);}
  .asset-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}
  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}
  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}
</style>
</head>
<body>
<div class="wrap">

  <div class="masthead">
    <div class="brand-block">
      <img src="__BRAND_LOGO_DATA__" alt="__BRAND_NAME__" class="brand-logo">
      <div class="brand-divider"></div>
      <div class="brand-text">
        <span class="co-name">__BRAND_NAME__</span>
        <h1>Asset <span>Inventory</span></h1>
      </div>
    </div>
    <div class="tag">Equipment tracker</div>
  </div>

  <div class="card">
    <h2 id="formTitle">Add asset</h2>
    <div class="field-row">
      <div class="field"><label>Type</label>
        <select id="af-type">
          <option>Laptop</option><option>Desktop</option><option>Monitor</option>
          <option>Phone</option><option>Tablet</option><option>Printer</option>
          <option>Network gear</option><option>Other</option>
        </select>
      </div>
      <div class="field"><label>Make / model</label><input type="text" id="af-model" placeholder="e.g. Dell Latitude 5440"></div>
      <div class="field"><label>Serial number</label><input type="text" id="af-serial" placeholder="e.g. 8X7YZ12"></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Assigned to</label><input type="text" id="af-assignee" placeholder="e.g. Jordan Alvarez"></div>
      <div class="field"><label>Department</label><input type="text" id="af-department" placeholder="e.g. Finance"></div>
      <div class="field"><label>Status</label>
        <select id="af-status"><option>Active</option><option>Spare</option><option>In repair</option><option>Retired</option></select>
      </div>
    </div>
    <div class="field-row">
      <div class="field"><label>Purchase date</label><input type="date" id="af-purchased"></div>
      <div class="field"><label>Warranty expiry</label><input type="date" id="af-warranty"></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Notes</label><textarea id="af-notes" placeholder="Anything worth remembering about this asset"></textarea></div>
    </div>
    <div class="btn-row">
      <button class="primary" id="af-save">Add asset</button>
      <button id="af-cancel" style="display:none;">Cancel edit</button>
    </div>
  </div>

  <div class="card">
    <h2>Inventory <span id="invCount" style="text-transform:none;font-weight:400;letter-spacing:0;"></span></h2>
    <div class="toolbar">
      <input type="text" id="searchInput" placeholder="Search by model, serial, assignee, or department">
      <select id="statusFilter"><option value="">All statuses</option><option>Active</option><option>Spare</option><option>In repair</option><option>Retired</option></select>
      <button id="exportBtn">Export CSV</button>
    </div>
    <ul class="asset-list" id="assetList"></ul>
  </div>

</div>

<script>
var STORE_KEY = 'msp-dashboard-assets-v1';
var STATUS_COLOR = { 'Active':'var(--ok)', 'Spare':'#3d5f8f', 'In repair':'var(--warn)', 'Retired':'var(--text-faint)' };

function uid(){ return Math.random().toString(36).slice(2,9); }
function esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }

function load(){
  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }
  catch(e) { /* fall through */ }
  return [];
}
function save(list){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }
  catch(e) { console.error(e); return false; }
}

var assets = load();
var editingId = null;

function daysUntil(dateStr){
  if (!dateStr) return null;
  var target = new Date(dateStr + 'T00:00:00');
  var now = new Date();
  now.setHours(0,0,0,0);
  return Math.round((target - now) / 86400000);
}

function warrantyBadge(dateStr){
  if (!dateStr) return '<span class="badge badge-dim">No warranty date</span>';
  var d = daysUntil(dateStr);
  if (d < 0) return '<span class="badge badge-bad">Expired ' + esc(dateStr) + '</span>';
  if (d <= 60) return '<span class="badge badge-warn">Expires in ' + d + 'd (' + esc(dateStr) + ')</span>';
  return '<span class="badge badge-dim">Warranty to ' + esc(dateStr) + '</span>';
}

function clearForm(){
  ['af-model','af-serial','af-assignee','af-department','af-purchased','af-warranty','af-notes'].forEach(function(id){
    document.getElementById(id).value = '';
  });
  document.getElementById('af-type').value = 'Laptop';
  document.getElementById('af-status').value = 'Active';
  editingId = null;
  document.getElementById('formTitle').textContent = 'Add asset';
  document.getElementById('af-save').textContent = 'Add asset';
  document.getElementById('af-cancel').style.display = 'none';
}

function startEdit(id){
  var a = assets.find(function(x){ return x.id === id; });
  if (!a) return;
  editingId = id;
  document.getElementById('af-type').value = a.type;
  document.getElementById('af-model').value = a.model;
  document.getElementById('af-serial').value = a.serial;
  document.getElementById('af-assignee').value = a.assignee;
  document.getElementById('af-department').value = a.department;
  document.getElementById('af-status').value = a.status;
  document.getElementById('af-purchased').value = a.purchased || '';
  document.getElementById('af-warranty').value = a.warranty || '';
  document.getElementById('af-notes').value = a.notes || '';
  document.getElementById('formTitle').textContent = 'Edit asset';
  document.getElementById('af-save').textContent = 'Save changes';
  document.getElementById('af-cancel').style.display = 'inline-block';
  window.scrollTo({top:0, behavior:'smooth'});
}

document.getElementById('af-save').addEventListener('click', function(){
  var model = document.getElementById('af-model').value.trim();
  if (!model) { document.getElementById('af-model').focus(); return; }
  var rec = {
    id: editingId || uid(),
    type: document.getElementById('af-type').value,
    model: model,
    serial: document.getElementById('af-serial').value.trim(),
    assignee: document.getElementById('af-assignee').value.trim(),
    department: document.getElementById('af-department').value.trim(),
    status: document.getElementById('af-status').value,
    purchased: document.getElementById('af-purchased').value,
    warranty: document.getElementById('af-warranty').value,
    notes: document.getElementById('af-notes').value.trim()
  };
  if (editingId) {
    assets = assets.map(function(x){ return x.id === editingId ? rec : x; });
  } else {
    assets.unshift(rec);
  }
  save(assets);
  clearForm();
  renderList();
});
document.getElementById('af-cancel').addEventListener('click', clearForm);

function filteredAssets(){
  var q = document.getElementById('searchInput').value.trim().toLowerCase();
  var statusF = document.getElementById('statusFilter').value;
  return assets.filter(function(a){
    if (statusF && a.status !== statusF) return false;
    if (q) {
      var hay = [a.model, a.serial, a.assignee, a.department, a.type].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
}

function renderList(){
  var list = document.getElementById('assetList');
  var items = filteredAssets();
  document.getElementById('invCount').textContent = '(' + assets.length + ' total)';
  if (!items.length) {
    list.innerHTML = '<div class="empty-note">' + (assets.length === 0 ? 'No assets logged yet. Add the first one above.' : 'No assets match this search.') + '</div>';
    return;
  }
  list.innerHTML = items.map(function(a){
    return '<li class="asset-row" data-id="' + a.id + '">' +
      '<span class="asset-dot" style="background:' + (STATUS_COLOR[a.status] || 'var(--text-faint)') + '"></span>' +
      '<div class="asset-main">' +
        '<div class="asset-title">' + esc(a.model) + (a.serial ? ' <span class="asset-sub" style="display:inline;">SN ' + esc(a.serial) + '</span>' : '') + '</div>' +
        '<div class="asset-meta">' +
          '<span><b>' + esc(a.type) + '</b></span>' +
          (a.assignee ? '<span>Assigned: <b>' + esc(a.assignee) + '</b></span>' : '<span>Unassigned</span>') +
          (a.department ? '<span>Dept: <b>' + esc(a.department) + '</b></span>' : '') +
          '<span>' + esc(a.status) + '</span>' +
        '</div>' +
        (a.notes ? '<div class="asset-notes">' + esc(a.notes) + '</div>' : '') +
      '</div>' +
      warrantyBadge(a.warranty) +
      '<div class="asset-actions">' +
        '<button class="btn-link-text" data-edit="' + a.id + '">Edit</button>' +
        '<button class="btn-danger-text" data-del="' + a.id + '">Delete</button>' +
      '</div>' +
    '</li>';
  }).join('');

  list.querySelectorAll('[data-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });
  });
  list.querySelectorAll('[data-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-del');
      var a = assets.find(function(x){ return x.id === id; });
      if (!a) return;
      if (!confirm('Delete "' + a.model + '"? This can\'t be undone.')) return;
      assets = assets.filter(function(x){ return x.id !== id; });
      save(assets);
      if (editingId === id) clearForm();
      renderList();
    });
  });
}

document.getElementById('searchInput').addEventListener('input', renderList);
document.getElementById('statusFilter').addEventListener('change', renderList);

document.getElementById('exportBtn').addEventListener('click', function(){
  if (!assets.length) return;
  var header = ['Type','Model','Serial','Assigned To','Department','Status','Purchased','Warranty Expiry','Notes'];
  var rows = assets.map(function(a){
    return [a.type, a.model, a.serial, a.assignee, a.department, a.status, a.purchased, a.warranty, a.notes].map(function(v){
      var s = (v || '').toString().replace(/"/g, '""');
      return '"' + s + '"';
    }).join(',');
  });
  var csv = header.join(',') + '\n' + rows.join('\n');
  var blob = new Blob([csv], {type:'text/csv'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'asset-inventory.csv';
  a.click();
});

renderList();
` + '<' + '/script>\n</body>\n</html>\n';

  const RUNBOOK_HTML = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>__BRAND_NAME__ - Troubleshooting Runbooks</title>
<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>
<style>
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
  :root{
    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;
    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;
    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;
  }
  *{box-sizing:border-box;}
  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}
  .wrap{max-width:1180px;margin:0 auto;}
  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}
  .brand-block{display:flex;align-items:center;gap:16px;}
  .brand-logo{height:46px;width:auto;display:block;}
  .brand-divider{width:1px;height:30px;background:var(--line);}
  .brand-text{display:flex;flex-direction:column;gap:1px;}
  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}
  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}
  .masthead h1 span{color:var(--brand-accent);}
  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}

  .intro{font-size:12.5px;color:var(--text-dim);margin:-10px 0 20px;line-height:1.5;}

  .grid{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:20px;}
  @media (max-width:900px){ .grid{grid-template-columns:1fr;} }

  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}
  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);}

  .rb-list{list-style:none;margin:0;padding:0;}
  .rb-item{display:flex;align-items:center;gap:9px;padding:10px 9px;border-radius:6px;cursor:pointer;margin-bottom:2px;}
  .rb-item:hover{background:var(--panel-2);}
  .rb-item.active{background:#fde0e0;box-shadow:inset 2px 0 0 var(--brand-accent);}
  .rb-item .jack{width:8px;height:8px;border-radius:50%;background:var(--brand-accent);flex-shrink:0;}
  .rb-item .lbl{flex:1;font-size:13.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .rb-item .cnt{font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--text-faint);}
  .rb-del{background:none;border:none;color:var(--text-faint);cursor:pointer;font-size:14px;padding:2px 4px;flex-shrink:0;}
  .rb-del:hover{color:var(--bad);}

  .field{margin-bottom:12px;}
  .field label{display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-faint);font-weight:700;margin-bottom:6px;}
  input[type=text], textarea{background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;}
  input:focus, textarea:focus{outline:none;border-color:var(--brand-accent);}
  textarea{resize:vertical;min-height:90px;font-family:'IBM Plex Mono',monospace;font-size:12.5px;}
  .hint{font-size:11px;color:var(--text-faint);margin-top:6px;}

  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;}
  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}
  button:hover{border-color:var(--text-faint);}
  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}
  button.primary:hover{filter:brightness(1.08);}
  button:active{transform:scale(0.98);}

  .steps-title{font-family:'IBM Plex Mono',monospace;font-size:16px;font-weight:600;margin:0 0 4px;}
  .steps-count{font-size:12px;color:var(--text-faint);margin-bottom:16px;}
  .step-list{list-style:none;margin:0 0 18px;padding:0;}
  .step-item{display:flex;align-items:flex-start;gap:10px;padding:9px 4px;border-bottom:1px solid var(--line-soft);font-size:13.5px;line-height:1.5;}
  .step-item:last-child{border-bottom:none;}
  .step-item input{margin-top:3px;accent-color:var(--ok);width:15px;height:15px;flex-shrink:0;}
  .step-item.done span{color:var(--text-faint);text-decoration:line-through;}
  .step-num{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);min-width:20px;}
  .escalate{background:var(--panel-2);border:1px dashed var(--line);border-radius:6px;padding:12px 14px;font-size:12.5px;color:var(--text-dim);line-height:1.5;}
  .empty-note{color:var(--text-faint);font-size:13px;padding:20px 4px;text-align:center;}
</style>
</head>
<body>
<div class="wrap">

  <div class="masthead">
    <div class="brand-block">
      <img src="__BRAND_LOGO_DATA__" alt="__BRAND_NAME__" class="brand-logo">
      <div class="brand-divider"></div>
      <div class="brand-text">
        <span class="co-name">__BRAND_NAME__</span>
        <h1>Troubleshooting <span>Runbooks</span></h1>
      </div>
    </div>
    <div class="tag">Self-serve guides</div>
  </div>

  <div class="intro">Step-by-step guides for the issues that come up most. Point a user at a specific runbook before opening a ticket, or work through one yourself on-site.</div>

  <div class="grid">
    <div>
      <div class="card">
        <h2>Runbooks</h2>
        <ul class="rb-list" id="rbList"></ul>
      </div>
      <div class="card">
        <h2>Add a runbook</h2>
        <div class="field"><label>Title</label><input type="text" id="rb-title" placeholder="e.g. Can't connect to Wi-Fi"></div>
        <div class="field"><label>Steps (one per line)</label><textarea id="rb-steps" placeholder="Toggle Wi-Fi off and on&#10;Forget and rejoin the network&#10;Restart the device"></textarea></div>
        <div class="btn-row"><button class="primary" id="rb-add">Add runbook</button></div>
        <div class="hint">Each line becomes one checklist step.</div>
      </div>
    </div>
    <div class="card" id="stepsCard">
      <div id="stepsBody"></div>
    </div>
  </div>

</div>

<script>
var STORE_KEY = 'msp-dashboard-runbooks-v1';

function uid(){ return Math.random().toString(36).slice(2,9); }
function esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }

function seed(){
  return [
    { id: uid(), title: "Can't connect to Wi-Fi", steps: [
      'Confirm Wi-Fi is toggled on and airplane mode is off',
      'Forget the network, then rejoin it and re-enter the password',
      'Restart the device',
      'Move closer to the access point and try again',
      'Restart the router or access point if other devices are also affected',
      'Check for an outage on the internet provider status page'
    ], done: [] },
    { id: uid(), title: 'Printer offline or not printing', steps: [
      'Check the printer is powered on and has paper and toner',
      'Confirm the printer shows as online in the device\'s printer settings',
      'Restart the printer and wait 30 seconds before powering back on',
      'Remove and re-add the printer in the device\'s settings',
      'Try printing a test page from another device',
      'Check the print queue for a stuck job and cancel it if found'
    ], done: [] },
    { id: uid(), title: 'Forgot password / locked out', steps: [
      'Confirm which account is locked (email, computer login, or an app)',
      'Try the "Forgot password" link on the sign-in page if available',
      'Wait 15 minutes if the account shows a temporary lockout message',
      'Verify caps lock and keyboard layout are not the issue',
      'Contact IT to verify identity and issue a reset'
    ], done: [] },
    { id: uid(), title: 'Computer running slow', steps: [
      'Restart the computer, saving work first',
      'Close unused browser tabs and background applications',
      'Check available disk space is above 10%',
      'Run any pending software or OS updates',
      'Check Task Manager / Activity Monitor for a process using high CPU or memory'
    ], done: [] },
    { id: uid(), title: 'Email not syncing', steps: [
      'Confirm there is an active internet connection',
      'Check the mail app shows the account as connected, not "needs attention"',
      'Sign out and back into the email account',
      'Confirm the account is not near its storage limit',
      'Restart the mail app or device'
    ], done: [] }
  ];
}

function load(){
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) { /* fall through to seed */ }
  var data = seed();
  save(data);
  return data;
}
function save(list){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }
  catch(e) { console.error(e); return false; }
}

var runbooks = load();
var activeId = runbooks.length ? runbooks[0].id : null;

function renderList(){
  var list = document.getElementById('rbList');
  if (!runbooks.length) {
    list.innerHTML = '<div class="empty-note">No runbooks yet. Add one below.</div>';
    return;
  }
  list.innerHTML = runbooks.map(function(rb){
    var doneCount = (rb.done || []).length;
    return '<li class="rb-item ' + (rb.id === activeId ? 'active' : '') + '" data-id="' + rb.id + '">' +
      '<span class="jack"></span>' +
      '<span class="lbl">' + esc(rb.title) + '</span>' +
      '<span class="cnt">' + doneCount + '/' + rb.steps.length + '</span>' +
      '<button class="rb-del" data-del="' + rb.id + '" title="Delete" aria-label="Delete runbook">&times;</button>' +
    '</li>';
  }).join('');

  list.querySelectorAll('.rb-item').forEach(function(li){
    li.addEventListener('click', function(e){
      if (e.target.closest('[data-del]')) return;
      activeId = li.getAttribute('data-id');
      renderList();
      renderSteps();
    });
  });
  list.querySelectorAll('[data-del]').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var id = btn.getAttribute('data-del');
      var rb = runbooks.find(function(x){ return x.id === id; });
      if (!rb) return;
      if (!confirm('Delete "' + rb.title + '"?')) return;
      runbooks = runbooks.filter(function(x){ return x.id !== id; });
      if (activeId === id) activeId = runbooks.length ? runbooks[0].id : null;
      save(runbooks);
      renderList();
      renderSteps();
    });
  });
}

function renderSteps(){
  var body = document.getElementById('stepsBody');
  var rb = runbooks.find(function(x){ return x.id === activeId; });
  if (!rb) {
    body.innerHTML = '<div class="empty-note">Select a runbook on the left, or add one to get started.</div>';
    return;
  }
  var doneSet = rb.done || [];
  body.innerHTML =
    '<div class="steps-title">' + esc(rb.title) + '</div>' +
    '<div class="steps-count">' + doneSet.length + ' of ' + rb.steps.length + ' steps checked</div>' +
    '<ul class="step-list">' +
    rb.steps.map(function(step, i){
      var isDone = doneSet.indexOf(i) !== -1;
      return '<li class="step-item ' + (isDone ? 'done' : '') + '">' +
        '<input type="checkbox" data-step="' + i + '" ' + (isDone ? 'checked' : '') + '>' +
        '<span class="step-num">' + (i + 1) + '.</span>' +
        '<span>' + esc(step) + '</span>' +
      '</li>';
    }).join('') +
    '</ul>' +
    '<div class="btn-row" style="margin-bottom:16px;"><button id="resetSteps">Reset checklist</button></div>' +
    '<div class="escalate">Still not resolved after these steps? File a ticket with what was already tried so it does not need to be repeated.</div>';

  body.querySelectorAll('[data-step]').forEach(function(cb){
    cb.addEventListener('change', function(){
      var i = parseInt(cb.getAttribute('data-step'), 10);
      var idx = (rb.done || []).indexOf(i);
      if (cb.checked && idx === -1) rb.done = (rb.done || []).concat([i]);
      if (!cb.checked && idx !== -1) rb.done = rb.done.filter(function(x){ return x !== i; });
      save(runbooks);
      renderList();
      renderSteps();
    });
  });
  var resetBtn = document.getElementById('resetSteps');
  if (resetBtn) resetBtn.addEventListener('click', function(){
    rb.done = [];
    save(runbooks);
    renderList();
    renderSteps();
  });
}

document.getElementById('rb-add').addEventListener('click', function(){
  var title = document.getElementById('rb-title').value.trim();
  var stepsRaw = document.getElementById('rb-steps').value;
  var steps = stepsRaw.split('\n').map(function(s){ return s.trim(); }).filter(Boolean);
  if (!title) { document.getElementById('rb-title').focus(); return; }
  if (!steps.length) { document.getElementById('rb-steps').focus(); return; }
  var rb = { id: uid(), title: title, steps: steps, done: [] };
  runbooks.push(rb);
  activeId = rb.id;
  save(runbooks);
  document.getElementById('rb-title').value = '';
  document.getElementById('rb-steps').value = '';
  renderList();
  renderSteps();
});

renderList();
renderSteps();
` + '<' + '/script>\n</body>\n</html>\n';

  const CHANGELOG_HTML = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>__BRAND_NAME__ - Change Log</title>
<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>
<style>
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
  :root{
    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;
    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;
    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --plum:#5a5f7a; --brand-accent:#d9333f;
  }
  *{box-sizing:border-box;}
  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}
  .wrap{max-width:1180px;margin:0 auto;}
  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}
  .brand-block{display:flex;align-items:center;gap:16px;}
  .brand-logo{height:46px;width:auto;display:block;}
  .brand-divider{width:1px;height:30px;background:var(--line);}
  .brand-text{display:flex;flex-direction:column;gap:1px;}
  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}
  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}
  .masthead h1 span{color:var(--brand-accent);}
  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}

  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}
  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);}

  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}
  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}
  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}
  input[type=text], input[type=date], textarea, select{
    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;
    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;
  }
  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}
  textarea{resize:vertical;min-height:64px;}

  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;}
  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}
  button:hover{border-color:var(--text-faint);}
  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}
  button.primary:hover{filter:brightness(1.08);}
  button:active{transform:scale(0.98);}
  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}
  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}

  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}
  .toolbar input[type=text]{flex:2;min-width:180px;}
  .toolbar select{flex:1;min-width:130px;}

  .entry-list{list-style:none;margin:0;padding:0;}
  .entry-row{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}
  .entry-row:last-child{border-bottom:none;}
  .entry-date{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-dim);min-width:88px;flex-shrink:0;padding-top:2px;}
  .entry-main{flex:1;min-width:0;}
  .entry-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;}
  .entry-system{font-weight:600;font-size:13.5px;}
  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;}
  .badge-maintenance{background:#cdeaf1;color:#3d5f8f;}
  .badge-change{background:#fbe9d8;color:#8a4b14;}
  .badge-incident{background:#fde0e0;color:var(--bad);}
  .badge-upgrade{background:#ddf5e6;color:var(--ok);}
  .badge-scheduled{background:#fff1cc;color:var(--warn);}
  .entry-desc{font-size:13px;color:var(--text);line-height:1.5;}
  .entry-tech{font-size:11.5px;color:var(--text-faint);margin-top:5px;}
  .entry-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}
  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}
</style>
</head>
<body>
<div class="wrap">

  <div class="masthead">
    <div class="brand-block">
      <img src="__BRAND_LOGO_DATA__" alt="__BRAND_NAME__" class="brand-logo">
      <div class="brand-divider"></div>
      <div class="brand-text">
        <span class="co-name">__BRAND_NAME__</span>
        <h1>Change <span>Log</span></h1>
      </div>
    </div>
    <div class="tag">Maintenance record</div>
  </div>

  <div class="card">
    <h2 id="formTitle">Log a change</h2>
    <div class="field-row">
      <div class="field"><label>Date</label><input type="date" id="cf-date"></div>
      <div class="field"><label>Category</label>
        <select id="cf-category"><option>Maintenance</option><option>Change</option><option>Incident fix</option><option>Upgrade</option></select>
      </div>
      <div class="field"><label>Status</label>
        <select id="cf-status"><option>Completed</option><option>Scheduled</option><option>In progress</option></select>
      </div>
    </div>
    <div class="field-row">
      <div class="field"><label>System / asset affected</label><input type="text" id="cf-system" placeholder="e.g. Main office switch"></div>
      <div class="field"><label>Technician</label><input type="text" id="cf-tech" placeholder="e.g. Jordan Alvarez"></div>
    </div>
    <div class="field-row">
      <div class="field"><label>What changed and why</label><textarea id="cf-desc" placeholder="What was done, and the reason for it"></textarea></div>
    </div>
    <div class="btn-row">
      <button class="primary" id="cf-save">Log entry</button>
      <button id="cf-cancel" style="display:none;">Cancel edit</button>
    </div>
  </div>

  <div class="card">
    <h2>History <span id="entryCount" style="text-transform:none;font-weight:400;letter-spacing:0;"></span></h2>
    <div class="toolbar">
      <input type="text" id="searchInput" placeholder="Search by system, description, or technician">
      <select id="categoryFilter"><option value="">All categories</option><option>Maintenance</option><option>Change</option><option>Incident fix</option><option>Upgrade</option></select>
    </div>
    <ul class="entry-list" id="entryList"></ul>
  </div>

</div>

<script>
var STORE_KEY = 'msp-dashboard-changelog-v1';
var BADGE_CLASS = { 'Maintenance':'badge-maintenance', 'Change':'badge-change', 'Incident fix':'badge-incident', 'Upgrade':'badge-upgrade' };

function uid(){ return Math.random().toString(36).slice(2,9); }
function esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function todayISO(){ return new Date().toISOString().slice(0,10); }

function load(){
  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }
  catch(e) { /* fall through */ }
  return [];
}
function save(list){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }
  catch(e) { console.error(e); return false; }
}

var entries = load();
var editingId = null;

document.getElementById('cf-date').value = todayISO();

function clearForm(){
  document.getElementById('cf-date').value = todayISO();
  document.getElementById('cf-category').value = 'Maintenance';
  document.getElementById('cf-status').value = 'Completed';
  document.getElementById('cf-system').value = '';
  document.getElementById('cf-tech').value = '';
  document.getElementById('cf-desc').value = '';
  editingId = null;
  document.getElementById('formTitle').textContent = 'Log a change';
  document.getElementById('cf-save').textContent = 'Log entry';
  document.getElementById('cf-cancel').style.display = 'none';
}

function startEdit(id){
  var e = entries.find(function(x){ return x.id === id; });
  if (!e) return;
  editingId = id;
  document.getElementById('cf-date').value = e.date;
  document.getElementById('cf-category').value = e.category;
  document.getElementById('cf-status').value = e.status;
  document.getElementById('cf-system').value = e.system;
  document.getElementById('cf-tech').value = e.tech;
  document.getElementById('cf-desc').value = e.desc;
  document.getElementById('formTitle').textContent = 'Edit entry';
  document.getElementById('cf-save').textContent = 'Save changes';
  document.getElementById('cf-cancel').style.display = 'inline-block';
  window.scrollTo({top:0, behavior:'smooth'});
}

document.getElementById('cf-save').addEventListener('click', function(){
  var system = document.getElementById('cf-system').value.trim();
  var desc = document.getElementById('cf-desc').value.trim();
  if (!system) { document.getElementById('cf-system').focus(); return; }
  if (!desc) { document.getElementById('cf-desc').focus(); return; }
  var rec = {
    id: editingId || uid(),
    date: document.getElementById('cf-date').value || todayISO(),
    category: document.getElementById('cf-category').value,
    status: document.getElementById('cf-status').value,
    system: system,
    tech: document.getElementById('cf-tech').value.trim(),
    desc: desc
  };
  if (editingId) {
    entries = entries.map(function(x){ return x.id === editingId ? rec : x; });
  } else {
    entries.push(rec);
  }
  save(entries);
  clearForm();
  renderList();
});
document.getElementById('cf-cancel').addEventListener('click', clearForm);

function filteredEntries(){
  var q = document.getElementById('searchInput').value.trim().toLowerCase();
  var catF = document.getElementById('categoryFilter').value;
  var list = entries.filter(function(e){
    if (catF && e.category !== catF) return false;
    if (q) {
      var hay = [e.system, e.desc, e.tech].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
  list.sort(function(a, b){ return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
  return list;
}

function renderList(){
  var list = document.getElementById('entryList');
  var items = filteredEntries();
  document.getElementById('entryCount').textContent = '(' + entries.length + ' total)';
  if (!items.length) {
    list.innerHTML = '<div class="empty-note">' + (entries.length === 0 ? 'No changes logged yet. Log the first one above.' : 'No entries match this search.') + '</div>';
    return;
  }
  var todayStr = todayISO();
  list.innerHTML = items.map(function(e){
    var isFuture = e.date > todayStr;
    return '<li class="entry-row" data-id="' + e.id + '">' +
      '<div class="entry-date">' + esc(e.date) + '</div>' +
      '<div class="entry-main">' +
        '<div class="entry-top">' +
          '<span class="entry-system">' + esc(e.system) + '</span>' +
          '<span class="badge ' + (BADGE_CLASS[e.category] || 'badge-maintenance') + '">' + esc(e.category) + '</span>' +
          (e.status === 'Scheduled' || isFuture ? '<span class="badge badge-scheduled">Scheduled</span>' : '') +
          (e.status === 'In progress' ? '<span class="badge badge-scheduled">In progress</span>' : '') +
        '</div>' +
        '<div class="entry-desc">' + esc(e.desc) + '</div>' +
        (e.tech ? '<div class="entry-tech">' + esc(e.tech) + '</div>' : '') +
      '</div>' +
      '<div class="entry-actions">' +
        '<button class="btn-link-text" data-edit="' + e.id + '">Edit</button>' +
        '<button class="btn-danger-text" data-del="' + e.id + '">Delete</button>' +
      '</div>' +
    '</li>';
  }).join('');

  list.querySelectorAll('[data-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });
  });
  list.querySelectorAll('[data-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-del');
      if (!confirm('Delete this entry? This can\'t be undone.')) return;
      entries = entries.filter(function(x){ return x.id !== id; });
      save(entries);
      if (editingId === id) clearForm();
      renderList();
    });
  });
}

document.getElementById('searchInput').addEventListener('input', renderList);
document.getElementById('categoryFilter').addEventListener('change', renderList);

renderList();
` + '<' + '/script>\n</body>\n</html>\n';

  const CYBERSEC_HTML = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>__BRAND_NAME__ - Cybersecurity Tools & Forms</title>
<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>
<style>
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
  :root{
    --bg: #14171c; --panel: #1b1f27; --panel-2: #e4f5f9; --line: #2b303b; --line-soft: #262a34;
    --text: #e7e9ee; --text-dim: #9aa1ad; --text-faint: #626a78;
    --ok: #17744a; --warn: #7a5200; --bad: #b42318; --crit: #a3140f;
    --brand-accent: #d9333f;
  }
  *{box-sizing:border-box;}
  body{ margin:0; background:var(--bg); color:var(--text); font-family:'Inter',sans-serif; padding:28px 20px 60px; }
  .wrap{max-width:1180px;margin:0 auto;}
  .masthead{ display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--line); padding-bottom:16px; margin-bottom:20px; flex-wrap:wrap; gap:8px; }
  .brand-block{display:flex;align-items:center;gap:16px;}
  .brand-logo{height:46px;width:auto;display:block;}
  .brand-divider{width:1px;height:30px;background:var(--line);}
  .brand-text{display:flex;flex-direction:column;gap:1px;}
  .brand-text .co-name{ font-family:'IBM Plex Mono',monospace; font-size:15px; font-weight:600; color:var(--text); letter-spacing:0.02em; }
  .masthead h1{ font-family:'IBM Plex Mono',monospace; font-size:15px; font-weight:500; letter-spacing:0.02em; margin:0; color:var(--text-dim); }
  .masthead h1 span{color:var(--brand-accent);}
  .masthead .tag{ font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--text-faint); letter-spacing:0.08em; text-transform:uppercase; }

  .subnav{ display:flex; gap:6px; margin-bottom:20px; border-bottom:1px solid var(--line); flex-wrap:wrap; }
  .subnav button{
    all:unset; cursor:pointer; font-family:'Inter',sans-serif; font-size:13px; font-weight:600;
    color:var(--text-dim); padding:10px 14px; border-bottom:2.5px solid transparent;
  }
  .subnav button:hover{ color:var(--text); }
  .subnav button.active{ color:var(--text); border-bottom-color:var(--brand-accent); }
  .subview{ display:none; }
  .subview.active{ display:block; }

  .grid{ display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:20px; }
  @media (max-width:900px){ .grid{grid-template-columns:1fr;} }

  .card{ background:var(--panel); border:1px solid var(--line); border-radius:6px; padding:18px 20px; margin-bottom:16px; }
  .card h2{
    font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:0.1em; text-transform:uppercase;
    color:var(--text-dim); margin:0 0 14px; padding-bottom:8px; border-bottom:1px dashed var(--line);
    display:flex; align-items:center; justify-content:space-between;
  }

  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}
  .field{flex:1;min-width:140px;display:flex;flex-direction:column;gap:5px;}
  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}
  input[type=text], input[type=date], input[type=time], textarea, select{
    background:var(--panel-2); border:1px solid var(--line); color:var(--text); border-radius:4px;
    padding:8px 10px; font-family:'Inter',sans-serif; font-size:13.5px; width:100%;
  }
  input:focus, textarea:focus, select:focus{ outline:none; border-color:var(--brand-accent); }
  textarea{resize:vertical;min-height:64px;line-height:1.5;}
  .list-block{margin-bottom:10px;}
  .list-block textarea{font-family:'IBM Plex Mono',monospace;font-size:12.5px;}
  .hint{font-size:11px;color:var(--text-faint);margin-top:5px;}

  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;}
  button.act{
    font-family:'Inter',sans-serif; font-weight:500; font-size:13px; padding:9px 16px; border-radius:4px;
    border:1px solid var(--line); background:var(--panel-2); color:var(--text); cursor:pointer;
  }
  button.act:hover{border-color:var(--text-faint);}
  button.act.primary{ background:var(--brand-accent); border-color:var(--brand-accent); color:#fff; }
  button.act.primary:hover{filter:brightness(1.08);}
  button.act:active{transform:scale(0.98);}

  .printout-shell{ background:var(--panel); border:1px solid var(--line); border-radius:6px; overflow:hidden; }
  .printout-head{ display:flex; justify-content:space-between; align-items:center; padding:12px 18px; border-bottom:1px solid var(--line); background:var(--panel-2); }
  .printout-head span.label{ font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--text-faint); letter-spacing:0.08em; text-transform:uppercase; }
  .printout-actions{display:flex;gap:8px;}
  .printout-actions button{padding:6px 10px;font-size:12px;}
  #incidentOutput{
    font-family:'IBM Plex Mono',monospace; font-size:12.5px; line-height:1.65; color:#06131b;
    white-space:pre-wrap; padding:20px; margin:0; max-height:60vh; overflow-y:auto;
  }
  .copied-msg{ font-size:11px; color:var(--ok); padding:0 18px 10px; height:14px; }
  .empty-note{color:var(--text-faint);}

  /* checklist */
  .checklist-progress{ font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--text-dim); }
  .check-section-title{ font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:var(--text-faint); font-weight:700; margin:14px 0 6px; }
  .check-section-title:first-child{ margin-top:0; }
  .check-item{
    display:flex; align-items:center; gap:9px; padding:7px 8px; border:1px solid var(--line-soft);
    border-radius:4px; cursor:pointer; font-size:13px; user-select:none; margin-bottom:4px;
  }
  .check-item input{accent-color:var(--ok);width:15px;height:15px;flex-shrink:0;}
  .check-item .chk-del{ margin-left:auto; background:none; border:none; color:var(--text-faint); cursor:pointer; font-size:14px; }
  .check-item .chk-del:hover{ color:var(--bad); }
  .check-add-row{ display:flex; gap:8px; margin-top:10px; }
  .check-add-row select, .check-add-row input{ }
  .check-add-row input{ flex:1; }

  /* tracker table */
  .tracker-toolbar{ display:flex; gap:10px; margin-bottom:12px; flex-wrap:wrap; }
  .tracker-toolbar input, .tracker-toolbar select{ width:auto; min-width:160px; }
  .tracker-list{ list-style:none; margin:0; padding:0; }
  .tracker-row{ display:flex; gap:12px; align-items:flex-start; padding:12px 0; border-bottom:1px solid var(--line-soft); }
  .tracker-row:last-child{ border-bottom:none; }
  .tracker-date{ font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--text-faint); white-space:nowrap; padding-top:2px; flex-shrink:0; width:80px; }
  .tracker-main{ flex:1; min-width:0; }
  .tracker-top{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:3px; }
  .tracker-title{ font-weight:700; font-size:13.5px; }
  .badge{ font-family:'IBM Plex Mono',monospace; font-size:10px; padding:2px 7px; border-radius:20px; text-transform:uppercase; letter-spacing:0.03em; }
  .badge-critical{ background:#fde0e0; color:var(--crit); }
  .badge-high{ background:#ffe3cc; color:var(--warn); }
  .badge-medium{ background:#e4f5f9; color:#6b4a00; }
  .badge-low{ background:#ddf5e6; color:var(--ok); }
  .badge-open{ background:#fde0e0; color:var(--bad); }
  .badge-remediated{ background:#ddf5e6; color:var(--ok); }
  .badge-monitoring{ background:#e4f5f9; color:var(--text-dim); }
  .badge-accepted{ background:#fff1cc; color:var(--warn); }
  .tracker-desc{ font-size:12.5px; color:var(--text-dim); margin-top:2px; }
  .tracker-actions{ display:flex; gap:10px; flex-shrink:0; }
  .btn-link-text{ background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:0; }
  .btn-link-text:hover{ color:var(--text); }
  .btn-danger-text{ background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:0; }

  /* tool links */
  .link-grid{ display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:16px; }
  .link-list{ list-style:none; margin:0; padding:0; }
  .link-list li{ border-bottom:1px solid var(--line-soft); }
  .link-list li:last-child{ border-bottom:none; }
  .link-list a{
    display:block; padding:8px 2px; font-size:13px; color:var(--text); text-decoration:none;
  }
  .link-list a:hover{ color:var(--brand-accent); }
  .link-list a span.url{ display:block; font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--text-faint); margin-top:2px; }
</style>
</head>
<body>
<div class="wrap">

  <div class="masthead">
    <div class="brand-block">
      <img src="__BRAND_LOGO_DATA__" alt="__BRAND_NAME__" class="brand-logo">
      <div class="brand-divider"></div>
      <div class="brand-text">
        <span class="co-name">__BRAND_NAME__</span>
        <h1>Cybersecurity <span>Tools & Forms</span></h1>
      </div>
    </div>
    <div class="tag">Security</div>
  </div>

  <div class="subnav" id="subnav">
    <button class="sub-btn active" data-view="view-incident">Incident Report</button>
    <button class="sub-btn" data-view="view-checklist">Hardening Checklist</button>
    <button class="sub-btn" data-view="view-tracker">Vulnerability & Access Log</button>
    <button class="sub-btn" data-view="view-toollinks">Tool Links</button>
  </div>

  <!-- ================= INCIDENT REPORT ================= -->
  <div class="subview active" id="view-incident">
    <div class="grid">
      <div>
        <div class="card">
          <h2>Incident details</h2>
          <div class="field-row">
            <div class="field"><label>Date detected</label><input type="date" id="ir-date"></div>
            <div class="field"><label>Time detected</label><input type="time" id="ir-time"></div>
          </div>
          <div class="field-row">
            <div class="field"><label>Reported by</label><input type="text" id="ir-reporter" placeholder="Full name"></div>
            <div class="field"><label>Severity</label>
              <select id="ir-severity"><option>Critical</option><option>High</option><option selected>Medium</option><option>Low</option></select>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label>Incident type</label>
              <select id="ir-type">
                <option>Phishing</option><option>Malware / Ransomware</option><option>Unauthorized Access</option>
                <option>Data Exposure / Leak</option><option>Lost / Stolen Device</option><option>Denial of Service</option>
                <option>Insider Threat</option><option>Other</option>
              </select>
            </div>
            <div class="field"><label>Reported to client?</label>
              <select id="ir-reportedclient"><option>Not yet</option><option>Yes</option><option>N/A</option></select>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label>Affected system(s) / user(s)</label><input type="text" id="ir-affected" placeholder="e.g. jsmith@client.com, FIN-WKS-04"></div>
          </div>
        </div>

        <div class="card">
          <h2>Description</h2>
          <div class="list-block"><textarea id="ir-desc" placeholder="What happened, how it was discovered..."></textarea></div>
        </div>

        <div class="card">
          <h2>Actions taken / containment</h2>
          <div class="list-block"><textarea id="ir-actions" placeholder="One per line, e.g.&#10;Disabled compromised account&#10;Isolated host from network"></textarea></div>
        </div>

        <div class="card">
          <h2>Root cause</h2>
          <div class="list-block"><textarea id="ir-rootcause" placeholder="Leave blank if still under investigation"></textarea></div>
        </div>

        <div class="card">
          <h2>Follow-up / preventive actions</h2>
          <div class="list-block"><textarea id="ir-followup" placeholder="One per line"></textarea></div>
        </div>

        <div class="btn-row" style="margin-bottom:8px;">
          <button class="act primary" onclick="generateIncidentReport()">Generate report</button>
          <button class="act" onclick="clearIncidentForm()">Clear form</button>
        </div>
        <div class="hint" style="margin-bottom:20px;">Draft auto-saves in this browser as you type.<span id="irDraftSavedAt"></span></div>
      </div>

      <div>
        <div class="printout-shell">
          <div class="printout-head">
            <span class="label">Generated incident report</span>
            <div class="printout-actions">
              <button class="act" onclick="copyIncidentOutput()">Copy</button>
              <button class="act" onclick="downloadIncidentOutput()">Download .txt</button>
              <button class="act" onclick="printIncidentOutput()">Print</button>
            </div>
          </div>
          <div class="copied-msg" id="incidentCopiedMsg"></div>
          <pre id="incidentOutput"><span class="empty-note">Fill in the form and click "Generate report" to build the report here.</span></pre>
        </div>
      </div>
    </div>
  </div>

  <!-- ================= HARDENING CHECKLIST ================= -->
  <div class="subview" id="view-checklist">
    <div class="card">
      <h2>Security hardening checklist <span class="checklist-progress" id="checklistProgress"></span></h2>
      <div id="checklistBody"></div>
      <div class="check-add-row">
        <input type="text" id="newCheckItem" placeholder="Add a custom checklist item, press Enter">
      </div>
      <div class="btn-row" style="margin-top:14px;">
        <button class="act" onclick="copyChecklist()">Copy checklist</button>
        <button class="act" onclick="resetChecklist()">Reset to defaults</button>
      </div>
      <div class="copied-msg" id="checklistCopiedMsg"></div>
    </div>
  </div>

  <!-- ================= VULNERABILITY & ACCESS LOG ================= -->
  <div class="subview" id="view-tracker">
    <div class="card">
      <h2 id="trackerFormTitle">Log a finding</h2>
      <div class="field-row">
        <div class="field"><label>Date</label><input type="date" id="tf-date"></div>
        <div class="field"><label>Severity</label>
          <select id="tf-severity"><option>Critical</option><option>High</option><option selected>Medium</option><option>Low</option></select>
        </div>
        <div class="field"><label>Status</label>
          <select id="tf-status"><option>Open</option><option>Monitoring</option><option>Remediated</option><option>Accepted Risk</option></select>
        </div>
      </div>
      <div class="field-row">
        <div class="field"><label>Client / system</label><input type="text" id="tf-system" placeholder="e.g. Acme Corp - FIN-SRV-01"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Finding / vulnerability</label><input type="text" id="tf-finding" placeholder="e.g. Unpatched CVE-2024-XXXX on public web server"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Notes</label><textarea id="tf-notes" placeholder="Remediation plan, references, ticket #..."></textarea></div>
      </div>
      <div class="btn-row">
        <button class="act primary" id="tf-save">Add finding</button>
        <button class="act" id="tf-cancel" style="display:none;">Cancel edit</button>
      </div>
    </div>

    <div class="card">
      <h2>Findings <span class="checklist-progress" id="trackerCount"></span></h2>
      <div class="tracker-toolbar">
        <input type="text" id="trackerSearch" placeholder="Search findings...">
        <select id="trackerSeverityFilter">
          <option value="">All severities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
        </select>
        <select id="trackerStatusFilter">
          <option value="">All statuses</option><option>Open</option><option>Monitoring</option><option>Remediated</option><option>Accepted Risk</option>
        </select>
      </div>
      <ul class="tracker-list" id="trackerList"></ul>
    </div>
  </div>

  <!-- ================= TOOL LINKS ================= -->
  <div class="subview" id="view-toollinks">
    <div class="hint" style="margin-bottom:14px;">Curated pentest, OSINT, blue team, and compliance resources. Opens in a new tab.</div>
    <div class="link-grid">

      <div class="card">
        <h2>Pentest &amp; Red Team Tools</h2>
        <ul class="link-list">
          <li><a href="https://book.hacktricks.wiki/en/index.html" target="_blank" rel="noopener">HackTricks pentest guide<span class="url">book.hacktricks.wiki</span></a></li>
          <li><a href="https://pentesting.site/" target="_blank" rel="noopener">Pentesting.site guide<span class="url">pentesting.site</span></a></li>
          <li><a href="https://cheatsheet.haax.fr/" target="_blank" rel="noopener">Offensive Security Cheatsheet<span class="url">cheatsheet.haax.fr</span></a></li>
          <li><a href="https://exploit-notes.hdks.org/" target="_blank" rel="noopener">Exploit Notes<span class="url">exploit-notes.hdks.org</span></a></li>
          <li><a href="https://viperone.gitbook.io/pentest-everything" target="_blank" rel="noopener">Pentest Everything guides<span class="url">viperone.gitbook.io</span></a></li>
          <li><a href="https://github.com/The-Art-of-Hacking/h4cker" target="_blank" rel="noopener">The Art of Hacking (h4cker repo)<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/CyberAlbSecOP/Awesome_CyberSec_Bible" target="_blank" rel="noopener">Awesome CyberSec Bible<span class="url">github.com</span></a></li>
          <li><a href="https://swisskyrepo.github.io/PayloadsAllTheThings/" target="_blank" rel="noopener">PayloadsAllTheThings<span class="url">swisskyrepo.github.io</span></a></li>
          <li><a href="https://swisskyrepo.github.io/InternalAllTheThings/" target="_blank" rel="noopener">InternalAllTheThings (AD pentest)<span class="url">swisskyrepo.github.io</span></a></li>
          <li><a href="https://swisskyrepo.github.io/HardwareAllTheThings/" target="_blank" rel="noopener">HardwareAllTheThings<span class="url">swisskyrepo.github.io</span></a></li>
          <li><a href="https://github.com/securitytemplates/sectemplates" target="_blank" rel="noopener">Pentest checklist templates<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/juliocesarfort/public-pentesting-reports" target="_blank" rel="noopener">Public pentest report examples<span class="url">github.com</span></a></li>
          <li><a href="https://payloads.site/" target="_blank" rel="noopener">Pentesting payloads<span class="url">payloads.site</span></a></li>
          <li><a href="https://cheat.sh/" target="_blank" rel="noopener">cheat.sh security cheat sheet<span class="url">cheat.sh</span></a></li>
          <li><a href="https://securityscan.fyi/" target="_blank" rel="noopener">SecurityScan quick site scanner<span class="url">securityscan.fyi</span></a></li>
          <li><a href="https://pentest-tools.com/" target="_blank" rel="noopener">Pentest-Tools.com<span class="url">pentest-tools.com</span></a></li>
          <li><a href="https://hostedscan.com/" target="_blank" rel="noopener">HostedScan free VA scanner<span class="url">hostedscan.com</span></a></li>
          <li><a href="https://portal.roboshadow.com/" target="_blank" rel="noopener">RoboShadow OWASP scanner<span class="url">portal.roboshadow.com</span></a></li>
          <li><a href="https://scyscan.com/web-scanner/" target="_blank" rel="noopener">ScyScan web scanner<span class="url">scyscan.com</span></a></li>
          <li><a href="https://www.immuniweb.com/" target="_blank" rel="noopener">ImmuniWeb security tests<span class="url">www.immuniweb.com</span></a></li>
          <li><a href="https://fullhunt.io/" target="_blank" rel="noopener">FullHunt attack surface manager<span class="url">fullhunt.io</span></a></li>
          <li><a href="https://kali.org/tools/" target="_blank" rel="noopener">Kali Linux tool index<span class="url">kali.org</span></a></li>
          <li><a href="https://cybersectools.com/" target="_blank" rel="noopener">CyberSecTools directory<span class="url">cybersectools.com</span></a></li>
          <li><a href="https://cybersecuritytools.directory/" target="_blank" rel="noopener">CyberSecurityTools.directory<span class="url">cybersecuritytools.directory</span></a></li>
          <li><a href="https://offsec.tools/" target="_blank" rel="noopener">OffSec.Tools red team tool finder<span class="url">offsec.tools</span></a></li>
          <li><a href="https://www.redteam.blue/" target="_blank" rel="noopener">RedTeam.Blue<span class="url">www.redteam.blue</span></a></li>
          <li><a href="https://mxtoolbox.com/NetworkTools.aspx" target="_blank" rel="noopener">MXToolbox network tools<span class="url">mxtoolbox.com</span></a></li>
          <li><a href="https://weakpass.com/" target="_blank" rel="noopener">Weakpass wordlists<span class="url">weakpass.com</span></a></li>
          <li><a href="https://app.wgen.io/" target="_blank" rel="noopener">WGen online wordlist generator<span class="url">app.wgen.io</span></a></li>
          <li><a href="https://www.first.org/cvss/calculator/4-0" target="_blank" rel="noopener">CVSS 4.0 calculator<span class="url">www.first.org</span></a></li>
          <li><a href="https://default-password.info/" target="_blank" rel="noopener">Default-Password.info<span class="url">default-password.info</span></a></li>
          <li><a href="https://open-sez.me/" target="_blank" rel="noopener">Open Sez default password database<span class="url">open-sez.me</span></a></li>
          <li><a href="https://vuldb.com/" target="_blank" rel="noopener">VulDB vulnerability database<span class="url">vuldb.com</span></a></li>
          <li><a href="https://www.exploit-db.com/" target="_blank" rel="noopener">Exploit-DB<span class="url">www.exploit-db.com</span></a></li>
          <li><a href="https://crackstation.net/" target="_blank" rel="noopener">CrackStation hash lookup<span class="url">crackstation.net</span></a></li>
          <li><a href="https://hashes.com/en/decrypt/hash" target="_blank" rel="noopener">Hashes.com<span class="url">hashes.com</span></a></li>
          <li><a href="https://hashmob.net/search" target="_blank" rel="noopener">HashMob<span class="url">hashmob.net</span></a></li>
          <li><a href="https://tld-list.com/" target="_blank" rel="noopener">TLD List domain price comparison<span class="url">tld-list.com</span></a></li>
          <li><a href="https://htmlcodeeditor.com/" target="_blank" rel="noopener">HTML/CSS online code editor<span class="url">htmlcodeeditor.com</span></a></li>
          <li><a href="https://extractassets.com/" target="_blank" rel="noopener">Extract Assets from websites<span class="url">extractassets.com</span></a></li>
          <li><a href="https://vx-underground.org/" target="_blank" rel="noopener">VX-Underground malware sample archive<span class="url">vx-underground.org</span></a></li>
          <li><a href="https://malpedia.caad.fkie.fraunhofer.de/" target="_blank" rel="noopener">Malpedia malware reference<span class="url">malpedia.caad.fkie.fraunhofer.de</span></a></li>
          <li><a href="https://malshare.com/" target="_blank" rel="noopener">MalShare malware repository<span class="url">malshare.com</span></a></li>
          <li><a href="https://bazaar.abuse.ch/browse/" target="_blank" rel="noopener">MalwareBazaar sample browser<span class="url">bazaar.abuse.ch</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>Red Team Hardware</h2>
        <ul class="link-list">
          <li><a href="https://github.com/yadox666/The-Hackers-Hardware-Toolkit/" target="_blank" rel="noopener">The Hacker&#x27;s Hardware Toolkit (reference list)<span class="url">github.com</span></a></li>
          <li><a href="https://shop.hak5.org/" target="_blank" rel="noopener">Hak5 store<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/products/wifi-pineapple" target="_blank" rel="noopener">Hak5 WiFi Pineapple<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/products/usb-rubber-ducky" target="_blank" rel="noopener">Hak5 USB Rubber Ducky<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/products/bash-bunny" target="_blank" rel="noopener">Hak5 Bash Bunny<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/products/shark-jack" target="_blank" rel="noopener">Hak5 Shark Jack<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/collections/implants/products/packet-squirrel-mark-ii" target="_blank" rel="noopener">Hak5 Packet Squirrel Mark II<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/collections/implants/products/lan-turtle" target="_blank" rel="noopener">Hak5 LAN Turtle<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://shop.hak5.org/products/omg-cable" target="_blank" rel="noopener">Hak5 O.MG Cable<span class="url">shop.hak5.org</span></a></li>
          <li><a href="https://labs.ksec.co.uk/" target="_blank" rel="noopener">KSEC Labs store (RFID / lockpicking)<span class="url">labs.ksec.co.uk</span></a></li>
          <li><a href="https://labs.ksec.co.uk/product/master-covert-entry-set-professional-physical-security-package/" target="_blank" rel="noopener">KSEC physical security test kit<span class="url">labs.ksec.co.uk</span></a></li>
          <li><a href="https://labs.ksec.co.uk/product/sparrows-disc-detainer-pick/" target="_blank" rel="noopener">KSEC Sparrows disc detainer pick<span class="url">labs.ksec.co.uk</span></a></li>
          <li><a href="https://labs.ksec.co.uk/product/cutaway-euro-cylinder-practice-lock-ksec-pro-pick/" target="_blank" rel="noopener">KSEC cutaway practice cylinder<span class="url">labs.ksec.co.uk</span></a></li>
          <li><a href="https://labs.ksec.co.uk/product/lock-picking-training-lock-set-spool-serrated-standard-ksec-pro-pick/" target="_blank" rel="noopener">KSEC lock-picking training set<span class="url">labs.ksec.co.uk</span></a></li>
          <li><a href="https://hackerwarehouse.com/" target="_blank" rel="noopener">Hacker Warehouse store<span class="url">hackerwarehouse.com</span></a></li>
          <li><a href="https://hackerwarehouse.com/product/flipper-zero/" target="_blank" rel="noopener">Hacker Warehouse Flipper Zero<span class="url">hackerwarehouse.com</span></a></li>
          <li><a href="https://hackerwarehouse.com/product/hackrf-one-kit/" target="_blank" rel="noopener">Hacker Warehouse HackRF One kit<span class="url">hackerwarehouse.com</span></a></li>
          <li><a href="https://hackerwarehouse.com/product/icopy-xs/" target="_blank" rel="noopener">Hacker Warehouse iCopy-XS RFID/NFC<span class="url">hackerwarehouse.com</span></a></li>
          <li><a href="https://hackerwarehouse.com/product/keygrabber/" target="_blank" rel="noopener">Hacker Warehouse KeyGrabber (hardware keylogger, authorized testing)<span class="url">hackerwarehouse.com</span></a></li>
          <li><a href="https://ozhack.com/" target="_blank" rel="noopener">OzHacks store (AU/NZ)<span class="url">ozhack.com</span></a></li>
          <li><a href="https://www.amazon.com/gp/product/B073X6RL9D" target="_blank" rel="noopener">ALFA AWUS036ACM USB Wi-Fi antenna<span class="url">www.amazon.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT &amp; Threat Intel</h2>
        <ul class="link-list">
          <li><a href="https://osint.cavementech.com/" target="_blank" rel="noopener">OSINT Guide<span class="url">osint.cavementech.com</span></a></li>
          <li><a href="https://osintframework.com/" target="_blank" rel="noopener">OSINT Framework<span class="url">osintframework.com</span></a></li>
          <li><a href="https://inteltechniques.com/index.html" target="_blank" rel="noopener">IntelTechniques OSINT tools<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://synapsint.com/" target="_blank" rel="noopener">SynapsInt multi-tool<span class="url">synapsint.com</span></a></li>
          <li><a href="https://ekky19.github.io/osint/" target="_blank" rel="noopener">OSINT Dashboard collection<span class="url">ekky19.github.io</span></a></li>
          <li><a href="https://smart.myosint.training/" target="_blank" rel="noopener">SMART - My OSINT Training<span class="url">smart.myosint.training</span></a></li>
          <li><a href="https://start.me/p/wMxOjN/osint" target="_blank" rel="noopener">OSINT tools collection (start.me)<span class="url">start.me</span></a></li>
          <li><a href="https://start.me/p/DPYPMz/the-ultimate-osint-collection" target="_blank" rel="noopener">Ultimate OSINT collection (start.me)<span class="url">start.me</span></a></li>
          <li><a href="https://start.me/p/L1rEYQ/osint4all" target="_blank" rel="noopener">OSINT4ALL toolkit (start.me)<span class="url">start.me</span></a></li>
          <li><a href="https://start.me/p/kx5qL5/osint-darkweb-russia" target="_blank" rel="noopener">OSINT: Darkweb &amp; Russia (start.me)<span class="url">start.me</span></a></li>
          <li><a href="https://osint.os-surveillance.io/" target="_blank" rel="noopener">Open Source Surveillance<span class="url">osint.os-surveillance.io</span></a></li>
          <li><a href="https://osintrack.com/" target="_blank" rel="noopener">OSINT Rack tool collection<span class="url">osintrack.com</span></a></li>
          <li><a href="https://analystresearchtools.com/" target="_blank" rel="noopener">Analyst Research Tools<span class="url">analystresearchtools.com</span></a></li>
          <li><a href="https://dehashed.com/" target="_blank" rel="noopener">DeHashed breach search<span class="url">dehashed.com</span></a></li>
          <li><a href="https://intelx.io/" target="_blank" rel="noopener">Intelligence X search engine<span class="url">intelx.io</span></a></li>
          <li><a href="https://haveibeenpwned.com/" target="_blank" rel="noopener">HaveIBeenPwned breach check<span class="url">haveibeenpwned.com</span></a></li>
          <li><a href="https://haveibeenransom.com/" target="_blank" rel="noopener">HaveIBeenRansom breach check<span class="url">haveibeenransom.com</span></a></li>
          <li><a href="https://breach.house/" target="_blank" rel="noopener">Breach House breach discovery<span class="url">breach.house</span></a></li>
          <li><a href="https://breachdetective.com/" target="_blank" rel="noopener">Breach Detective<span class="url">breachdetective.com</span></a></li>
          <li><a href="https://databreach.com/" target="_blank" rel="noopener">DataBreach.com lookup<span class="url">databreach.com</span></a></li>
          <li><a href="https://search.libraryofleaks.org/" target="_blank" rel="noopener">Library of Leaks search<span class="url">search.libraryofleaks.org</span></a></li>
          <li><a href="https://leak-lookup.com/" target="_blank" rel="noopener">Leak-Lookup breach search<span class="url">leak-lookup.com</span></a></li>
          <li><a href="https://www.proxynova.com/tools/comb/" target="_blank" rel="noopener">ProxyNova COMB search<span class="url">www.proxynova.com</span></a></li>
          <li><a href="https://leakpeek.com/" target="_blank" rel="noopener">LeakPeek credential search<span class="url">leakpeek.com</span></a></li>
          <li><a href="https://app.snov.io/" target="_blank" rel="noopener">Snov.io lead finder<span class="url">app.snov.io</span></a></li>
          <li><a href="https://hunter.io/dashboard" target="_blank" rel="noopener">Hunter.io lead finder<span class="url">hunter.io</span></a></li>
          <li><a href="https://rocketreach.co/dashboard" target="_blank" rel="noopener">RocketReach people finder<span class="url">rocketreach.co</span></a></li>
          <li><a href="https://dashboard.lusha.com/" target="_blank" rel="noopener">Lusha people info finder<span class="url">dashboard.lusha.com</span></a></li>
          <li><a href="https://app.apollo.io/" target="_blank" rel="noopener">Apollo B2B sales platform<span class="url">app.apollo.io</span></a></li>
          <li><a href="https://whatsmyname.app/" target="_blank" rel="noopener">WhatsMyName username search<span class="url">whatsmyname.app</span></a></li>
          <li><a href="https://www.user-searcher.com/" target="_blank" rel="noopener">User-Searcher username search<span class="url">www.user-searcher.com</span></a></li>
          <li><a href="https://skymem.info/" target="_blank" rel="noopener">Skymem email finder<span class="url">skymem.info</span></a></li>
          <li><a href="https://castrickclues.com/" target="_blank" rel="noopener">CastrickClues OSINT lookups<span class="url">castrickclues.com</span></a></li>
          <li><a href="https://offshoreleaks.icij.org/" target="_blank" rel="noopener">ICIJ Offshore Leaks Database<span class="url">offshoreleaks.icij.org</span></a></li>
          <li><a href="https://ifreedomains.com/index.php" target="_blank" rel="noopener">iFreeDomains free domains<span class="url">ifreedomains.com</span></a></li>
          <li><a href="https://freedomain.one/" target="_blank" rel="noopener">FreeDomain.one<span class="url">freedomain.one</span></a></li>
          <li><a href="https://www.experte.com/email-finder" target="_blank" rel="noopener">Experte email validator<span class="url">www.experte.com</span></a></li>
          <li><a href="https://xcancel.com/" target="_blank" rel="noopener">Xcancel (X/Twitter search)<span class="url">xcancel.com</span></a></li>
          <li><a href="https://sowel.soxoj.com/about" target="_blank" rel="noopener">SOWEL social media OSINT guide<span class="url">sowel.soxoj.com</span></a></li>
          <li><a href="https://usersearch.ai/" target="_blank" rel="noopener">UserSearch.ai<span class="url">usersearch.ai</span></a></li>
          <li><a href="https://iplocation.io/" target="_blank" rel="noopener">IPLocation.io<span class="url">iplocation.io</span></a></li>
          <li><a href="https://search.censys.io" target="_blank" rel="noopener">Censys<span class="url">search.censys.io</span></a></li>
          <li><a href="https://github.com/laramies/theHarvester" target="_blank" rel="noopener">theHarvester<span class="url">github.com</span></a></li>
          <li><a href="https://www.maltego.com" target="_blank" rel="noopener">Maltego<span class="url">www.maltego.com</span></a></li>
          <li><a href="https://www.spiderfoot.net" target="_blank" rel="noopener">SpiderFoot<span class="url">www.spiderfoot.net</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Throwaway Contact</h2>
        <ul class="link-list">
          <li><a href="https://onlinesim.net/" target="_blank" rel="noopener">Onlinesim.net<span class="url">onlinesim.net</span></a></li>
          <li><a href="https://donotpay.com/learn/temporary-phone-number/" target="_blank" rel="noopener">DoNotPay<span class="url">donotpay.com</span></a></li>
          <li><a href="https://inteltechniques.com/voip.suite.html" target="_blank" rel="noopener">VoIP Guide: VoIPSuite<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://inteltechniques.com/voip.twilio.cli.html" target="_blank" rel="noopener">Twilio CLI Guide<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://10minutemail.com/" target="_blank" rel="noopener">10minutemail.com<span class="url">10minutemail.com</span></a></li>
          <li><a href="https://anonaddy.com/" target="_blank" rel="noopener">AnonAddy<span class="url">anonaddy.com</span></a></li>
          <li><a href="https://simplelogin.io/" target="_blank" rel="noopener">SimpleLogin<span class="url">simplelogin.io</span></a></li>
          <li><a href="https://maildrop.cc/" target="_blank" rel="noopener">MailDrop<span class="url">maildrop.cc</span></a></li>
          <li><a href="https://globfone.com/send-text/" target="_blank" rel="noopener">Send text free<span class="url">globfone.com</span></a></li>
          <li><a href="https://www.sendatext.co/" target="_blank" rel="noopener">SendaText<span class="url">www.sendatext.co</span></a></li>
          <li><a href="https://faxzero.com/" target="_blank" rel="noopener">Free Fax<span class="url">faxzero.com</span></a></li>
          <li><a href="https://hs3x.com/" target="_blank" rel="noopener">Receive SMS Online<span class="url">hs3x.com</span></a></li>
          <li><a href="http://freesmsverification.com/" target="_blank" rel="noopener">Receive SMS Online for FREE<span class="url">freesmsverification.com</span></a></li>
          <li><a href="https://smstome.com/" target="_blank" rel="noopener">Smstome.com<span class="url">smstome.com</span></a></li>
          <li><a href="https://aws.amazon.com/sns/" target="_blank" rel="noopener">Amazon SNS<span class="url">aws.amazon.com</span></a></li>
          <li><a href="https://www.twilio.com/" target="_blank" rel="noopener">Twilio<span class="url">www.twilio.com</span></a></li>
          <li><a href="https://threader.app/thread/1199785692274077696" target="_blank" rel="noopener">One-time Mobile by @OsintStash<span class="url">threader.app</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; ID &amp; Identity Generators</h2>
        <ul class="link-list">
          <li><a href="https://www.lastpass.com/features/username-generator" target="_blank" rel="noopener">Username Generator<span class="url">www.lastpass.com</span></a></li>
          <li><a href="https://www.fakenamegenerator.com/" target="_blank" rel="noopener">Fake Name Generator<span class="url">www.fakenamegenerator.com</span></a></li>
          <li><a href="https://thisresumedoesnotexist.com/" target="_blank" rel="noopener">Resume Generator<span class="url">thisresumedoesnotexist.com</span></a></li>
          <li><a href="https://www.behindthename.com/random/" target="_blank" rel="noopener">International Name Generator<span class="url">www.behindthename.com</span></a></li>
          <li><a href="https://thisrentaldoesnotexist.com/" target="_blank" rel="noopener">This Rental Does Not Exist<span class="url">thisrentaldoesnotexist.com</span></a></li>
          <li><a href="https://thispersondoesnotexist.com/" target="_blank" rel="noopener">Face Photo Generator<span class="url">thispersondoesnotexist.com</span></a></li>
          <li><a href="https://fakeinfo.net/random-face-generator" target="_blank" rel="noopener">Random Face Generator<span class="url">fakeinfo.net</span></a></li>
          <li><a href="https://www.allredtech.com/" target="_blank" rel="noopener">PIC/CIC Code Database<span class="url">www.allredtech.com</span></a></li>
          <li><a href="https://georgybu.github.io/IID_Generator/" target="_blank" rel="noopener">IID Generator by Georgy Bunin<span class="url">georgybu.github.io</span></a></li>
          <li><a href="https://richardkundl.github.io/shortguid/" target="_blank" rel="noopener">GUID/UUID and short GUID generator<span class="url">richardkundl.github.io</span></a></li>
          <li><a href="https://zelark.github.io/nano-id-cc/" target="_blank" rel="noopener">Nano ID CC<span class="url">zelark.github.io</span></a></li>
          <li><a href="https://stevemorse.org/ssn/ssn.html" target="_blank" rel="noopener">Decoding Social Security Numbers<span class="url">stevemorse.org</span></a></li>
          <li><a href="https://stevemorse.org/dl/dl.html" target="_blank" rel="noopener">Encoding and Decoding Driver's License Numbers<span class="url">stevemorse.org</span></a></li>
          <li><a href="https://www.dating-profile-generator.org.uk/" target="_blank" rel="noopener">Dating Profile Generator<span class="url">www.dating-profile-generator.org.uk</span></a></li>
          <li><a href="https://fakeinfo.net/company-name-generator" target="_blank" rel="noopener">Fake Company Name Generator<span class="url">fakeinfo.net</span></a></li>
          <li><a href="https://fakeinfo.net/fake-twitter-profile-generator" target="_blank" rel="noopener">Twitter Profile Generator<span class="url">fakeinfo.net</span></a></li>
          <li><a href="https://fakeinfo.net/fake-tiktok-profile-gererator" target="_blank" rel="noopener">Fake Tiktok Profile Generator<span class="url">fakeinfo.net</span></a></li>
          <li><a href="https://fakeinfo.net/fake-youtube-channel-generator" target="_blank" rel="noopener">Fake Youtube Channel Generator<span class="url">fakeinfo.net</span></a></li>
          <li><a href="https://vinaysomawat.github.io/Resume-Builder/" target="_blank" rel="noopener">Resume Builder<span class="url">vinaysomawat.github.io</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Unified Search</h2>
        <ul class="link-list">
          <li><a href="https://inteltechniques.com/tools/" target="_blank" rel="noopener">IntelTechniques OSINT<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://infotracer.com/" target="_blank" rel="noopener">InfoTracer<span class="url">infotracer.com</span></a></li>
          <li><a href="https://metadefender.opswat.com/" target="_blank" rel="noopener">MetaDefender<span class="url">metadefender.opswat.com</span></a></li>
          <li><a href="https://usersearch.org/" target="_blank" rel="noopener">Username Search<span class="url">usersearch.org</span></a></li>
          <li><a href="https://www.spytox.com/" target="_blank" rel="noopener">SpyTox<span class="url">www.spytox.com</span></a></li>
          <li><a href="https://effectgroup.io/" target="_blank" rel="noopener">Effect Group<span class="url">effectgroup.io</span></a></li>
          <li><a href="https://pypi.org/project/osrframework/" target="_blank" rel="noopener">osrframework<span class="url">pypi.org</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=017648920863780530960:lddgpbzqgoi" target="_blank" rel="noopener">Google Custom Search<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=006290531980334157382:qcaf4enph7i" target="_blank" rel="noopener">OSINT Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://github.com/AccentuSoft/LinkScope_Client" target="_blank" rel="noopener">LinkScope<span class="url">github.com</span></a></li>
          <li><a href="https://www.io-archive.org/" target="_blank" rel="noopener">IOA<span class="url">www.io-archive.org</span></a></li>
          <li><a href="https://www.criminalip.io/" target="_blank" rel="noopener">Criminal IP<span class="url">www.criminalip.io</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; People Search</h2>
        <ul class="link-list">
          <li><a href="https://www.idcrawl.com/" target="_blank" rel="noopener">IDCrawl<span class="url">www.idcrawl.com</span></a></li>
          <li><a href="https://webmii.com/" target="_blank" rel="noopener">WebMii<span class="url">webmii.com</span></a></li>
          <li><a href="https://intelx.io/tools?tab=person" target="_blank" rel="noopener">Tools<span class="url">intelx.io</span></a></li>
          <li><a href="https://www.truepeoplesearch.com/" target="_blank" rel="noopener">TruePeopleSearch<span class="url">www.truepeoplesearch.com</span></a></li>
          <li><a href="https://www.peoplefinder.com/" target="_blank" rel="noopener">Free People Search<span class="url">www.peoplefinder.com</span></a></li>
          <li><a href="https://fastpeoplesearch.com/" target="_blank" rel="noopener">fastpeoplesearch<span class="url">fastpeoplesearch.com</span></a></li>
          <li><a href="https://yandex.ru/people" target="_blank" rel="noopener">Yandex People Search<span class="url">yandex.ru</span></a></li>
          <li><a href="https://www.familytreenow.com/" target="_blank" rel="noopener">FamilyTree<span class="url">www.familytreenow.com</span></a></li>
          <li><a href="http://itools.com/search/people-search" target="_blank" rel="noopener">People Search<span class="url">itools.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=14db36e158cd791c0" target="_blank" rel="noopener">People Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=c7b340447e1e12653" target="_blank" rel="noopener">Dating Sites Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://www.192.com/" target="_blank" rel="noopener">192<span class="url">www.192.com</span></a></li>
          <li><a href="https://www.infobel.com/" target="_blank" rel="noopener">International<span class="url">www.infobel.com</span></a></li>
          <li><a href="https://www.aware-online.com/en/osint-tools/people-search-tool/" target="_blank" rel="noopener">People search Tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://www.peekyou.com/" target="_blank" rel="noopener">PeekYou<span class="url">www.peekyou.com</span></a></li>
          <li><a href="https://www.whitepages.com/" target="_blank" rel="noopener">White Pages<span class="url">www.whitepages.com</span></a></li>
          <li><a href="https://www.canada411.ca/" target="_blank" rel="noopener">New Canada 411<span class="url">www.canada411.ca</span></a></li>
          <li><a href="http://411.com/" target="_blank" rel="noopener">411<span class="url">411.com</span></a></li>
          <li><a href="https://www.truthfinder.com/" target="_blank" rel="noopener">TruthFinder<span class="url">www.truthfinder.com</span></a></li>
          <li><a href="https://www.zabasearch.com/" target="_blank" rel="noopener">zaba search<span class="url">www.zabasearch.com</span></a></li>
          <li><a href="https://thatsthem.com/" target="_blank" rel="noopener">Thats them<span class="url">thatsthem.com</span></a></li>
          <li><a href="https://radaris.com/" target="_blank" rel="noopener">People search<span class="url">radaris.com</span></a></li>
          <li><a href="http://www.yasni.com/" target="_blank" rel="noopener">No.1 Free People Search<span class="url">www.yasni.com</span></a></li>
          <li><a href="https://gofindwho.com/" target="_blank" rel="noopener">Gofindwho.com<span class="url">gofindwho.com</span></a></li>
          <li><a href="https://xlek.com/" target="_blank" rel="noopener">xlek<span class="url">xlek.com</span></a></li>
          <li><a href="https://ufind.name/" target="_blank" rel="noopener">Ufind.name<span class="url">ufind.name</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Username</h2>
        <ul class="link-list">
          <li><a href="https://analyzeid.com/username/" target="_blank" rel="noopener">Username Checker<span class="url">analyzeid.com</span></a></li>
          <li><a href="https://www.idcrawl.com/username" target="_blank" rel="noopener">Username Search<span class="url">www.idcrawl.com</span></a></li>
          <li><a href="https://intelx.io/tools?tab=username" target="_blank" rel="noopener">Tools<span class="url">intelx.io</span></a></li>
          <li><a href="https://pypi.org/project/maigret/" target="_blank" rel="noopener">maigret<span class="url">pypi.org</span></a></li>
          <li><a href="https://github.com/sherlock-project/sherlock" target="_blank" rel="noopener">sherlock<span class="url">github.com</span></a></li>
          <li><a href="https://pypi.org/project/socialscan/" target="_blank" rel="noopener">socialscan<span class="url">pypi.org</span></a></li>
          <li><a href="https://pypi.org/project/socid-extractor/" target="_blank" rel="noopener">socid-extractor<span class="url">pypi.org</span></a></li>
          <li><a href="https://pypi.org/project/social-analyzer/" target="_blank" rel="noopener">social-analyzer<span class="url">pypi.org</span></a></li>
          <li><a href="https://knowem.com/" target="_blank" rel="noopener">KnowEm<span class="url">knowem.com</span></a></li>
          <li><a href="https://checkusernames.com/" target="_blank" rel="noopener">Check Usernames<span class="url">checkusernames.com</span></a></li>
          <li><a href="https://checkuser.org/" target="_blank" rel="noopener">Username Checker<span class="url">checkuser.org</span></a></li>
          <li><a href="https://namechk.com/" target="_blank" rel="noopener">Namechk<span class="url">namechk.com</span></a></li>
          <li><a href="https://com.lullar.com/" target="_blank" rel="noopener">Lullar Com<span class="url">com.lullar.com</span></a></li>
          <li><a href="https://searchpof.com/" target="_blank" rel="noopener">SearchPOF.com<span class="url">searchpof.com</span></a></li>
          <li><a href="https://one-plus.github.io/EmailUsername" target="_blank" rel="noopener">OSINT Toolkit<span class="url">one-plus.github.io</span></a></li>
          <li><a href="https://www.aware-online.com/en/osint-tools/username-search-tool/" target="_blank" rel="noopener">Username search tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://github.com/snooppr/snoop" target="_blank" rel="noopener">snoop<span class="url">github.com</span></a></li>
          <li><a href="https://pypi.org/project/quidam/" target="_blank" rel="noopener">quidam<span class="url">pypi.org</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Email</h2>
        <ul class="link-list">
          <li><a href="https://identificator.space/" target="_blank" rel="noopener">Identificator.space<span class="url">identificator.space</span></a></li>
          <li><a href="https://epieos.com/" target="_blank" rel="noopener">Epieos Email Lookup<span class="url">epieos.com</span></a></li>
          <li><a href="https://intelx.io/tools?tab=email" target="_blank" rel="noopener">Intelligence X<span class="url">intelx.io</span></a></li>
          <li><a href="https://pypi.org/project/holehe/" target="_blank" rel="noopener">holehe<span class="url">pypi.org</span></a></li>
          <li><a href="http://github.com/m4ll0k/Infoga" target="_blank" rel="noopener">Infoga<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/martinvigo/email2phonenumber" target="_blank" rel="noopener">email2phonenumber<span class="url">github.com</span></a></li>
          <li><a href="https://trumail.io/" target="_blank" rel="noopener">Trumail<span class="url">trumail.io</span></a></li>
          <li><a href="https://hunter.io/email-verifier" target="_blank" rel="noopener">Email Verifier<span class="url">hunter.io</span></a></li>
          <li><a href="https://verify-email.org/" target="_blank" rel="noopener">Verify Email<span class="url">verify-email.org</span></a></li>
          <li><a href="https://osint.sh/reversewhois/" target="_blank" rel="noopener">Reverse Whois<span class="url">osint.sh</span></a></li>
          <li><a href="https://centralops.net/co/emaildossier.aspx" target="_blank" rel="noopener">Email Dossier<span class="url">centralops.net</span></a></li>
          <li><a href="https://www.email-format.com/" target="_blank" rel="noopener">Email Format<span class="url">www.email-format.com</span></a></li>
          <li><a href="https://mxtoolbox.com/EmailHeaders.aspx" target="_blank" rel="noopener">Email Header Analyzer<span class="url">mxtoolbox.com</span></a></li>
          <li><a href="https://www.aware-online.com/osint-tools/e-mail-search-tool/" target="_blank" rel="noopener">E-mail search tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://proofy.io/" target="_blank" rel="noopener">Proofy<span class="url">proofy.io</span></a></li>
          <li><a href="http://metricsparrow.com/toolkit/email-permutator/" target="_blank" rel="noopener">Email Permutator<span class="url">metricsparrow.com</span></a></li>
          <li><a href="https://phonebook.cz/" target="_blank" rel="noopener">Phonebook.cz<span class="url">phonebook.cz</span></a></li>
          <li><a href="https://www.hotsheet.com/inoitsu/" target="_blank" rel="noopener">Email Breach Analysis<span class="url">www.hotsheet.com</span></a></li>
          <li><a href="https://emailrep.io/" target="_blank" rel="noopener">Emailrep.io<span class="url">emailrep.io</span></a></li>
          <li><a href="https://osint.sh/email/" target="_blank" rel="noopener">Email Finder<span class="url">osint.sh</span></a></li>
          <li><a href="https://pypi.org/project/EmailHarvester/" target="_blank" rel="noopener">EmailHarvester<span class="url">pypi.org</span></a></li>
          <li><a href="https://pypi.org/project/h8mail/" target="_blank" rel="noopener">h8mail<span class="url">pypi.org</span></a></li>
          <li><a href="https://github.com/Ekultek/WhatBreach" target="_blank" rel="noopener">WhatBreach<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/sham00n/buster" target="_blank" rel="noopener">buster<span class="url">github.com</span></a></li>
          <li><a href="https://anymailfinder.com/" target="_blank" rel="noopener">Anymailfinder.com<span class="url">anymailfinder.com</span></a></li>
          <li><a href="https://github.com/pixelbubble/ProtOSINT" target="_blank" rel="noopener">ProtOSINT<span class="url">github.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Phone Lookup</h2>
        <ul class="link-list">
          <li><a href="https://inteltechniques.com/tools/Telephone.html" target="_blank" rel="noopener">IntelTechniques Telephone<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://demo.phoneinfoga.crvx.fr/" target="_blank" rel="noopener">PhoneInfoga<span class="url">demo.phoneinfoga.crvx.fr</span></a></li>
          <li><a href="https://www.idcrawl.com/phone" target="_blank" rel="noopener">Reverse Phone Lookup<span class="url">www.idcrawl.com</span></a></li>
          <li><a href="https://pypi.org/project/ignorant/" target="_blank" rel="noopener">ignorant<span class="url">pypi.org</span></a></li>
          <li><a href="https://github.com/sundowndev/PhoneInfoga" target="_blank" rel="noopener">PhoneInfoga<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/AzizKpln/Moriarty-Project" target="_blank" rel="noopener">Moriarty-Project<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/galihap76/collector" target="_blank" rel="noopener">collector<span class="url">github.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=c46b76bce1848d976" target="_blank" rel="noopener">Truecaller Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://nuwber.com/" target="_blank" rel="noopener">Nuwber<span class="url">nuwber.com</span></a></li>
          <li><a href="https://www.whocalledme.com/" target="_blank" rel="noopener">Who Called Me<span class="url">www.whocalledme.com</span></a></li>
          <li><a href="https://www.aware-online.com/en/osint-tools/phone-number-search-tool/" target="_blank" rel="noopener">Phone number search Tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://validnumber.com/" target="_blank" rel="noopener">Validnumber.com<span class="url">validnumber.com</span></a></li>
          <li><a href="https://www.zlookup.com/" target="_blank" rel="noopener">Reverse Phone Lookup<span class="url">www.zlookup.com</span></a></li>
          <li><a href="https://www.reversephonecheck.com/" target="_blank" rel="noopener">Reverse Phone Lookup<span class="url">www.reversephonecheck.com</span></a></li>
          <li><a href="https://www.truecaller.com/" target="_blank" rel="noopener">Truecaller<span class="url">www.truecaller.com</span></a></li>
          <li><a href="https://shadowcrypt.net/tools/phone" target="_blank" rel="noopener">Phone Number Lookup Tool<span class="url">shadowcrypt.net</span></a></li>
          <li><a href="https://sync.me/" target="_blank" rel="noopener">SYNC.me<span class="url">sync.me</span></a></li>
          <li><a href="https://opencellid.org/" target="_blank" rel="noopener">OpenCelliD<span class="url">opencellid.org</span></a></li>
          <li><a href="http://www.cell2gps.com/" target="_blank" rel="noopener">CellTower Locator<span class="url">www.cell2gps.com</span></a></li>
          <li><a href="https://cellidfinder.com/" target="_blank" rel="noopener">Find GSM base stations cell id coordinates<span class="url">cellidfinder.com</span></a></li>
          <li><a href="https://www.phonescoop.com/phones/" target="_blank" rel="noopener">Phone Scoop<span class="url">www.phonescoop.com</span></a></li>
          <li><a href="https://www.gsmarena.com/" target="_blank" rel="noopener">GSM Arena<span class="url">www.gsmarena.com</span></a></li>
          <li><a href="http://fcc.io/" target="_blank" rel="noopener">Fcc.io<span class="url">fcc.io</span></a></li>
          <li><a href="http://www.oldphonebook.com/" target="_blank" rel="noopener">Oldphonebook.com<span class="url">www.oldphonebook.com</span></a></li>
          <li><a href="https://www.carrierlookup.com/" target="_blank" rel="noopener">carrier lookup<span class="url">www.carrierlookup.com</span></a></li>
          <li><a href="https://spydialer.com/default.aspx" target="_blank" rel="noopener">Free Reverse Phone Lookup<span class="url">spydialer.com</span></a></li>
          <li><a href="https://www.martinvigo.com/tools/phonerator/" target="_blank" rel="noopener">Phonerator<span class="url">www.martinvigo.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Social Media</h2>
        <ul class="link-list">
          <li><a href="https://start.me/p/Wp1kpe/socmint" target="_blank" rel="noopener">SOCMINT<span class="url">start.me</span></a></li>
          <li><a href="https://www.huntintel.io/" target="_blank" rel="noopener">Hunt Intelligence<span class="url">www.huntintel.io</span></a></li>
          <li><a href="https://pypi.org/project/snscrape/" target="_blank" rel="noopener">snscrape<span class="url">pypi.org</span></a></li>
          <li><a href="https://www.social-searcher.com/search-users/" target="_blank" rel="noopener">Social Profiles Finder<span class="url">www.social-searcher.com</span></a></li>
          <li><a href="https://whopostedwhat.com/" target="_blank" rel="noopener">Who posted what?<span class="url">whopostedwhat.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=f5e7cd4c6e33954ec" target="_blank" rel="noopener">VK Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://www.skypli.com/" target="_blank" rel="noopener">Skype Search Engine<span class="url">www.skypli.com</span></a></li>
          <li><a href="https://www.aware-online.com/en/osint-tools/vimeo-search-tool/" target="_blank" rel="noopener">Vimeo search tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://kribrum.io/" target="_blank" rel="noopener">Kribrum.io<span class="url">kribrum.io</span></a></li>
          <li><a href="https://graphtreon.com/" target="_blank" rel="noopener">Graphtreon.com<span class="url">graphtreon.com</span></a></li>
          <li><a href="https://www.socialsearchengine.org/" target="_blank" rel="noopener">Social Search Engine<span class="url">www.socialsearchengine.org</span></a></li>
          <li><a href="https://one-plus.github.io/Instagram" target="_blank" rel="noopener">Instagram, Reddit &amp; Snapchat<span class="url">one-plus.github.io</span></a></li>
          <li><a href="https://recruitin.net/dribbble.php" target="_blank" rel="noopener">Google to search profiles on Dribbble<span class="url">recruitin.net</span></a></li>
          <li><a href="https://recruitin.net/xing.php" target="_blank" rel="noopener">Google to search profiles on Xing<span class="url">recruitin.net</span></a></li>
          <li><a href="https://osint.support/chrome-extensions/2019/09/29/osint-socmint-tooling.html" target="_blank" rel="noopener">OSINT &amp; SOCMINT Tooling<span class="url">osint.support</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Facebook</h2>
        <ul class="link-list">
          <li><a href="https://inteltechniques.com/tools/Facebook.html" target="_blank" rel="noopener">IntelTechniques Facebook<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=95ae46262a5f2958e" target="_blank" rel="noopener">Facebook Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=013991603413798772546:jyvyp2ppxma" target="_blank" rel="noopener">Facebook Photo Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://www.sowsearch.info/" target="_blank" rel="noopener">Facebook Search<span class="url">www.sowsearch.info</span></a></li>
          <li><a href="https://www.social-searcher.com/facebook-search/" target="_blank" rel="noopener">Facebook Search<span class="url">www.social-searcher.com</span></a></li>
          <li><a href="https://fbdown.github.io/" target="_blank" rel="noopener">Facebook Video Downloader<span class="url">fbdown.github.io</span></a></li>
          <li><a href="https://www.aware-online.com/osint-tools/facebook-search-tool/" target="_blank" rel="noopener">Facebook Search Tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://commentpicker.com/find-facebook-id.php" target="_blank" rel="noopener">Find My Facebook ID<span class="url">commentpicker.com</span></a></li>
          <li><a href="https://www.osintcombine.com/facebook-geo-pages" target="_blank" rel="noopener">Facebook Geo<span class="url">www.osintcombine.com</span></a></li>
          <li><a href="https://osint.support/chrome-extensions/2019/10/20/facebook-friends-list-generator.html" target="_blank" rel="noopener">Facebook Friends List Generator<span class="url">osint.support</span></a></li>
          <li><a href="https://osint.support/chrome-extensions/2019/09/08/facebook-entity-id-parser.html" target="_blank" rel="noopener">Facebook Entity Id Parser<span class="url">osint.support</span></a></li>
          <li><a href="https://osint.support/chrome-extensions/2019/09/01/facebook-profile-id-grabber.html" target="_blank" rel="noopener">Facebook Profile Id Grabber<span class="url">osint.support</span></a></li>
          <li><a href="https://osint.support/chrome-extensions/2019/09/01/facebook-email-reverse-lookup.html" target="_blank" rel="noopener">Facebook Email Reverse Lookup<span class="url">osint.support</span></a></li>
          <li><a href="https://www.facebook.com/directory/" target="_blank" rel="noopener">Facebook Profile Directory<span class="url">www.facebook.com</span></a></li>
          <li><a href="https://haveibeenzucked.com/" target="_blank" rel="noopener">Have I Been Zucked?<span class="url">haveibeenzucked.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Twitter / X</h2>
        <ul class="link-list">
          <li><a href="https://inteltechniques.com/tools/Twitter.html" target="_blank" rel="noopener">IntelTechniques Twitter<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://nitter.hu/" target="_blank" rel="noopener">Nitter.hu<span class="url">nitter.hu</span></a></li>
          <li><a href="https://nitter.it/" target="_blank" rel="noopener">Nitter.it<span class="url">nitter.it</span></a></li>
          <li><a href="https://birdhunt.co/" target="_blank" rel="noopener">BirdHunt<span class="url">birdhunt.co</span></a></li>
          <li><a href="https://xnaas.github.io/nitter-instances/" target="_blank" rel="noopener">Nitter Instances<span class="url">xnaas.github.io</span></a></li>
          <li><a href="https://pypi.org/project/twint/" target="_blank" rel="noopener">twint<span class="url">pypi.org</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=5857bab69c8b8e37e" target="_blank" rel="noopener">Twitter Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=016621447308871563343:u4r_fupvs-e" target="_blank" rel="noopener">Tweet Finder<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=006290531980334157382:_ltcjq0robu" target="_blank" rel="noopener">Twitter Photo Search<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=005797772976587943970:kffjgylvzwu" target="_blank" rel="noopener">Tweet Archive Search<span class="url">cse.google.com</span></a></li>
          <li><a href="https://twitter.com/search-advanced" target="_blank" rel="noopener">Twitter Advanced Search<span class="url">twitter.com</span></a></li>
          <li><a href="https://twitter.com/i/directory/" target="_blank" rel="noopener">Twitter / Profiles Directory<span class="url">twitter.com</span></a></li>
          <li><a href="https://tweetbeaver.com/" target="_blank" rel="noopener">TweetBeaver<span class="url">tweetbeaver.com</span></a></li>
          <li><a href="https://www.aware-online.com/en/osint-tools/twitter-search-tool/" target="_blank" rel="noopener">Twitter search tool<span class="url">www.aware-online.com</span></a></li>
          <li><a href="https://recruitin.net/twitter.php" target="_blank" rel="noopener">Google to search profiles on Twitter<span class="url">recruitin.net</span></a></li>
          <li><a href="http://tweettioc.com/" target="_blank" rel="noopener">Tweettioc.com<span class="url">tweettioc.com</span></a></li>
          <li><a href="https://followerwonk.com/bio" target="_blank" rel="noopener">Search Twitter Bios and Profiles<span class="url">followerwonk.com</span></a></li>
          <li><a href="https://onemilliontweetmap.com/" target="_blank" rel="noopener">The one million tweet map<span class="url">onemilliontweetmap.com</span></a></li>
          <li><a href="https://www.tweetbinder.com/" target="_blank" rel="noopener">Tweet Binder<span class="url">www.tweetbinder.com</span></a></li>
          <li><a href="https://one-plus.github.io/Twitter" target="_blank" rel="noopener">Twitter Search<span class="url">one-plus.github.io</span></a></li>
          <li><a href="https://one-plus.github.io/TwitterMonitor" target="_blank" rel="noopener">Twitter Monitoring<span class="url">one-plus.github.io</span></a></li>
          <li><a href="https://threadreaderapp.com/" target="_blank" rel="noopener">Thread Reader<span class="url">threadreaderapp.com</span></a></li>
          <li><a href="https://pushshift.io/twitter-user-search/" target="_blank" rel="noopener">Search Twitter Users<span class="url">pushshift.io</span></a></li>
          <li><a href="http://searchfortweets1.com/" target="_blank" rel="noopener">Find Twitter Followers<span class="url">searchfortweets1.com</span></a></li>
          <li><a href="https://getdewey.co/" target="_blank" rel="noopener">Getdewey.co<span class="url">getdewey.co</span></a></li>
          <li><a href="http://geosocialfootprint.com/" target="_blank" rel="noopener">geosocial footprint<span class="url">geosocialfootprint.com</span></a></li>
          <li><a href="https://www.omnisci.com/demos/tweetmap" target="_blank" rel="noopener">tweetmap<span class="url">www.omnisci.com</span></a></li>
          <li><a href="https://doesfollow.com/" target="_blank" rel="noopener">DoesFollow<span class="url">doesfollow.com</span></a></li>
          <li><a href="http://sleepingtime.org/" target="_blank" rel="noopener">Sleeping Time<span class="url">sleepingtime.org</span></a></li>
          <li><a href="https://foller.me/" target="_blank" rel="noopener">Twitter Analytics<span class="url">foller.me</span></a></li>
          <li><a href="http://tweettopicexplorer.neoformix.com/" target="_blank" rel="noopener">Tweet Topic Explorer<span class="url">tweettopicexplorer.neoformix.com</span></a></li>
          <li><a href="https://app.truthnest.com/" target="_blank" rel="noopener">TruthNest<span class="url">app.truthnest.com</span></a></li>
          <li><a href="https://getdaytrends.com/" target="_blank" rel="noopener">getdaytrends<span class="url">getdaytrends.com</span></a></li>
          <li><a href="https://www.trendsmap.com/" target="_blank" rel="noopener">Twitter Trending Hashtags and Topics<span class="url">www.trendsmap.com</span></a></li>
          <li><a href="https://socialbearing.com/" target="_blank" rel="noopener">Socialbearing<span class="url">socialbearing.com</span></a></li>
          <li><a href="http://twiangulate.com/search/" target="_blank" rel="noopener">Twiangulate: analyzing the connections between friends and followers<span class="url">twiangulate.com</span></a></li>
          <li><a href="http://ctrlq.org/first/" target="_blank" rel="noopener">First Tweet<span class="url">ctrlq.org</span></a></li>
          <li><a href="http://twittertrails.com/" target="_blank" rel="noopener">Twittertrails.com<span class="url">twittertrails.com</span></a></li>
          <li><a href="https://www.vicinitas.io/free-tools/download-twitter-followers" target="_blank" rel="noopener">Download and Export Twitter Followers into Excel for Free<span class="url">www.vicinitas.io</span></a></li>
          <li><a href="https://airtable.com/shrceHfvukijgln9q/" target="_blank" rel="noopener">Simplescraper OSINT<span class="url">airtable.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Search Engines</h2>
        <ul class="link-list">
          <li><a href="https://inteltechniques.com/tools/Search.html" target="_blank" rel="noopener">IntelTechniques Search Engine<span class="url">inteltechniques.com</span></a></li>
          <li><a href="https://www.google.com/advanced_search" target="_blank" rel="noopener">Google Advanced Search<span class="url">www.google.com</span></a></li>
          <li><a href="https://searx.info/" target="_blank" rel="noopener">Searx<span class="url">searx.info</span></a></li>
          <li><a href="https://www.bing.com/" target="_blank" rel="noopener">Bing<span class="url">www.bing.com</span></a></li>
          <li><a href="https://yandex.com/" target="_blank" rel="noopener">Yandex<span class="url">yandex.com</span></a></li>
          <li><a href="https://metager3.de/en/" target="_blank" rel="noopener">MetaGer: Privacy Protected Search<span class="url">metager3.de</span></a></li>
          <li><a href="https://duckduckgo.com/" target="_blank" rel="noopener">Duck Duck Go<span class="url">duckduckgo.com</span></a></li>
          <li><a href="https://www.searchenginesindex.com/" target="_blank" rel="noopener">Search Engines Index<span class="url">www.searchenginesindex.com</span></a></li>
          <li><a href="https://search.carrot2.org/#/search/web" target="_blank" rel="noopener">carrot2<span class="url">search.carrot2.org</span></a></li>
          <li><a href="https://www.qwant.com/" target="_blank" rel="noopener">Qwant<span class="url">www.qwant.com</span></a></li>
          <li><a href="https://startpage.com/" target="_blank" rel="noopener">Startpage<span class="url">startpage.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=013991603413798772546:sipriovnbxq" target="_blank" rel="noopener">Mailing List Search<span class="url">cse.google.com</span></a></li>
          <li><a href="https://swisscows.com/" target="_blank" rel="noopener">swisscows<span class="url">swisscows.com</span></a></li>
          <li><a href="https://search.crossref.org/" target="_blank" rel="noopener">Crossref<span class="url">search.crossref.org</span></a></li>
          <li><a href="https://search.brave.com/" target="_blank" rel="noopener">Brave Search<span class="url">search.brave.com</span></a></li>
          <li><a href="https://www.mojeek.com/" target="_blank" rel="noopener">Mojeek<span class="url">www.mojeek.com</span></a></li>
          <li><a href="https://search.yahoo.com/" target="_blank" rel="noopener">Yahoo Search<span class="url">search.yahoo.com</span></a></li>
          <li><a href="https://www.baidu.com/" target="_blank" rel="noopener">Baidu<span class="url">www.baidu.com</span></a></li>
          <li><a href="https://www.ecosia.org/" target="_blank" rel="noopener">Ecosia<span class="url">www.ecosia.org</span></a></li>
          <li><a href="https://www.dogpile.com/" target="_blank" rel="noopener">Dogpile<span class="url">www.dogpile.com</span></a></li>
          <li><a href="https://www.metacrawler.com/" target="_blank" rel="noopener">Zoo Search<span class="url">www.metacrawler.com</span></a></li>
          <li><a href="https://fnd.io/" target="_blank" rel="noopener">App Store and iTunes search engine<span class="url">fnd.io</span></a></li>
          <li><a href="https://www.search.ask.com/" target="_blank" rel="noopener">Ask<span class="url">www.search.ask.com</span></a></li>
          <li><a href="http://zorexeye.com/" target="_blank" rel="noopener">ZorexEye<span class="url">zorexeye.com</span></a></li>
          <li><a href="http://yassen.com/" target="_blank" rel="noopener">Yassen.com<span class="url">yassen.com</span></a></li>
          <li><a href="https://www.flippity.com/" target="_blank" rel="noopener">Flippity<span class="url">www.flippity.com</span></a></li>
          <li><a href="https://keys.openpgp.org/" target="_blank" rel="noopener">keys.openpgp.org<span class="url">keys.openpgp.org</span></a></li>
          <li><a href="https://pgp.mit.edu/" target="_blank" rel="noopener">MIT PGP Key Server<span class="url">pgp.mit.edu</span></a></li>
          <li><a href="https://www.ipse.io/" target="_blank" rel="noopener">Ipse.io<span class="url">www.ipse.io</span></a></li>
          <li><a href="https://ipfs-search.com/#/search" target="_blank" rel="noopener">Ipfs-search.com<span class="url">ipfs-search.com</span></a></li>
          <li><a href="http://debate.cards/" target="_blank" rel="noopener">Debate.cards<span class="url">debate.cards</span></a></li>
          <li><a href="http://argumentsearch.com/" target="_blank" rel="noopener">Argumentsearch.com<span class="url">argumentsearch.com</span></a></li>
          <li><a href="https://www.meganzsearch.com/" target="_blank" rel="noopener">Meganzsearch.com<span class="url">www.meganzsearch.com</span></a></li>
          <li><a href="https://engine.presearch.org/" target="_blank" rel="noopener">Engine.presearch.org<span class="url">engine.presearch.org</span></a></li>
          <li><a href="https://blockscan.com/" target="_blank" rel="noopener">Blockscan.com<span class="url">blockscan.com</span></a></li>
          <li><a href="https://publc.com/" target="_blank" rel="noopener">Publc.com<span class="url">publc.com</span></a></li>
          <li><a href="https://www.gopit.com/socialsearch/index.php?type=Social" target="_blank" rel="noopener">GoPit Search Engine - Home<span class="url">www.gopit.com</span></a></li>
          <li><a href="http://www.doc-txt.com/" target="_blank" rel="noopener">The best document search engine<span class="url">www.doc-txt.com</span></a></li>
          <li><a href="https://cachedviews.com/" target="_blank" rel="noopener">CachedViews.com<span class="url">cachedviews.com</span></a></li>
          <li><a href="https://maclookup.app/" target="_blank" rel="noopener">MAC Address Lookup<span class="url">maclookup.app</span></a></li>
          <li><a href="https://sploitus.com/" target="_blank" rel="noopener">sploitus<span class="url">sploitus.com</span></a></li>
          <li><a href="https://vulmon.com/" target="_blank" rel="noopener">https://vulmon.com/<span class="url">vulmon.com</span></a></li>
          <li><a href="https://www.rapid7.com/db/" target="_blank" rel="noopener">Vulnerability &amp; Exploit Database<span class="url">www.rapid7.com</span></a></li>
          <li><a href="https://one-plus.github.io/GoogleBing" target="_blank" rel="noopener">Google &amp; Bing<span class="url">one-plus.github.io</span></a></li>
          <li><a href="https://one-plus.github.io/Bookmarks" target="_blank" rel="noopener">Bookmarks<span class="url">one-plus.github.io</span></a></li>
          <li><a href="https://boardreader.com/" target="_blank" rel="noopener">Boardreader - Forum Search<span class="url">boardreader.com</span></a></li>
          <li><a href="https://stacksear.ch/" target="_blank" rel="noopener">Stacksearch<span class="url">stacksear.ch</span></a></li>
          <li><a href="https://www.searchtempest.com/" target="_blank" rel="noopener">SearchTempest<span class="url">www.searchtempest.com</span></a></li>
          <li><a href="https://2lingual.com/" target="_blank" rel="noopener">2lingual<span class="url">2lingual.com</span></a></li>
          <li><a href="https://seqe.me/" target="_blank" rel="noopener">SEQE - Search Engines Query Engine<span class="url">seqe.me</span></a></li>
          <li><a href="https://milled.com/search" target="_blank" rel="noopener">Milled<span class="url">milled.com</span></a></li>
          <li><a href="https://awesomeopensource.com/projects/osint" target="_blank" rel="noopener">Osint Open Source Projects<span class="url">awesomeopensource.com</span></a></li>
          <li><a href="http://monstercrawler.com/" target="_blank" rel="noopener">Monster Crawler Search<span class="url">monstercrawler.com</span></a></li>
          <li><a href="http://arabo.com/" target="_blank" rel="noopener">Arabo.com<span class="url">arabo.com</span></a></li>
          <li><a href="https://scholar.google.com/" target="_blank" rel="noopener">Google Scholar<span class="url">scholar.google.com</span></a></li>
          <li><a href="https://millionshort.com/" target="_blank" rel="noopener">Million Short<span class="url">millionshort.com</span></a></li>
          <li><a href="https://bevigil.com/" target="_blank" rel="noopener">BeVigil<span class="url">bevigil.com</span></a></li>
          <li><a href="https://en.search.wordpress.com/" target="_blank" rel="noopener">WordPress.com<span class="url">en.search.wordpress.com</span></a></li>
          <li><a href="https://octosearch.dootech.com/" target="_blank" rel="noopener">Octosearch.dootech.com<span class="url">octosearch.dootech.com</span></a></li>
          <li><a href="http://searchcraigslist.org/" target="_blank" rel="noopener">Search craigslist<span class="url">searchcraigslist.org</span></a></li>
          <li><a href="https://buckets.grayhatwarfare.com/" target="_blank" rel="noopener">Public AWS S3 &amp; Azure Search<span class="url">buckets.grayhatwarfare.com</span></a></li>
          <li><a href="https://osint.sh/buckets/" target="_blank" rel="noopener">Public Buckets<span class="url">osint.sh</span></a></li>
          <li><a href="https://shorteners.grayhatwarfare.com/" target="_blank" rel="noopener">URL Shorteners Search<span class="url">shorteners.grayhatwarfare.com</span></a></li>
          <li><a href="https://mywoodle.com/" target="_blank" rel="noopener">Mywoodle.com<span class="url">mywoodle.com</span></a></li>
          <li><a href="https://searchatlas.org/" target="_blank" rel="noopener">Search Atlas<span class="url">searchatlas.org</span></a></li>
          <li><a href="https://recruitin.net/stackoverflow.php" target="_blank" rel="noopener">Google to search profiles on Stack Overflow<span class="url">recruitin.net</span></a></li>
          <li><a href="https://binparcel.com/" target="_blank" rel="noopener">Binparcel.com<span class="url">binparcel.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Google Dorking (CSE)</h2>
        <ul class="link-list">
          <li><a href="https://cse.google.com/cse?cx=005797772976587943970:3tu7im1-rdg#gsc.tab=0" target="_blank" rel="noopener">Homepage Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=005797772976587943970:g-6ohngosio#gsc.tab=0" target="_blank" rel="noopener">Amazon Cloud Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=009462381166450434430:vggeu3dhhgg#gsc.tab=0" target="_blank" rel="noopener">Google CSE instances Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=013991603413798772546:zu7epjqvunu" target="_blank" rel="noopener">Robots.txt Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=017261104271573007538:magh-vr6t6g#gsc.tab=0" target="_blank" rel="noopener">Short URL Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=005797772976587943970:afbre9pr2ly" target="_blank" rel="noopener">Wikispaces Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=partner-pub-8216357153102971:3267723418" target="_blank" rel="noopener">Dog Bites Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=005797772976587943970:ca2hiy6hmri" target="_blank" rel="noopener">Google Domain Hacker<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=013991603413798772546:nwzqlcysx_w" target="_blank" rel="noopener">Google Drive Folder Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=000501358716561852263:h-5uyshsclq" target="_blank" rel="noopener">Chrome Extension Archive Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=017261104271573007538:fqn_jyftcdq" target="_blank" rel="noopener">Github with Awesome-List Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=006205189065513216365:pn3lumi80ne" target="_blank" rel="noopener">Better Chrome Web Store Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=006205189065513216365:aqogom-kfne" target="_blank" rel="noopener">App Store Custom Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=017648920863780530960:lddgpbzqgoi" target="_blank" rel="noopener">*.Google.com Hack Attack<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse/publicurl?cx=013991603413798772546:mu-oio3a980" target="_blank" rel="noopener">Search by FileType<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=016621447308871563343:nyvaorurd5l" target="_blank" rel="noopener">Search Engine Finder<span class="url">cse.google.com</span></a></li>
          <li><a href="http://cse.google.com/cse?cx=013991603413798772546:gj6rx9spox8#gsc.tab=0" target="_blank" rel="noopener">Mindmap Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=8e26eca532ec2cba3" target="_blank" rel="noopener">Slack/Discord/Zoom Invites Search<span class="url">cse.google.com</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=d80f8518b11b1438e" target="_blank" rel="noopener">Cloud Bucket Search Engine<span class="url">cse.google.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Maps</h2>
        <ul class="link-list">
          <li><a href="https://www.google.com/maps" target="_blank" rel="noopener">Google Maps<span class="url">www.google.com</span></a></li>
          <li><a href="https://www.bing.com/maps" target="_blank" rel="noopener">Bing Maps<span class="url">www.bing.com</span></a></li>
          <li><a href="https://yandex.com/maps/" target="_blank" rel="noopener">Yandex.Maps<span class="url">yandex.com</span></a></li>
          <li><a href="https://www.udeuschle.de/panoramas/makepanoramas_en.htm" target="_blank" rel="noopener">Generate a panorama<span class="url">www.udeuschle.de</span></a></li>
          <li><a href="https://www.mapillary.com/app/" target="_blank" rel="noopener">Mapillary<span class="url">www.mapillary.com</span></a></li>
          <li><a href="https://www.geonarra.com/" target="_blank" rel="noopener">Geonarra.com<span class="url">www.geonarra.com</span></a></li>
          <li><a href="https://www.waze.com/live-map" target="_blank" rel="noopener">Waze<span class="url">www.waze.com</span></a></li>
          <li><a href="https://map.baidu.com/" target="_blank" rel="noopener">百度地图<span class="url">map.baidu.com</span></a></li>
          <li><a href="https://discover.digitalglobe.com/" target="_blank" rel="noopener">DigitalGlobe<span class="url">discover.digitalglobe.com</span></a></li>
          <li><a href="https://www.mapquest.com/" target="_blank" rel="noopener">MapQuest<span class="url">www.mapquest.com</span></a></li>
          <li><a href="https://www.openstreetmap.org/" target="_blank" rel="noopener">OpenStreetMap<span class="url">www.openstreetmap.org</span></a></li>
          <li><a href="https://maps.descarteslabs.com/" target="_blank" rel="noopener">Maps.descarteslabs.com<span class="url">maps.descarteslabs.com</span></a></li>
          <li><a href="https://www.arcgis.com/home/webmap/viewer.html?webmap=df8bcc10430f48878b01c96e907a1fc3#!" target="_blank" rel="noopener">ArcGIS Wildfire Map<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://livingatlas.arcgis.com/en/browse/" target="_blank" rel="noopener">Living Atlas of the World | ArcGIS<span class="url">livingatlas.arcgis.com</span></a></li>
          <li><a href="https://firms.modaps.eosdis.nasa.gov/map/" target="_blank" rel="noopener">FIRMS<span class="url">firms.modaps.eosdis.nasa.gov</span></a></li>
          <li><a href="https://coronavirus.jhu.edu/map.html" target="_blank" rel="noopener">COVID-19 Map<span class="url">coronavirus.jhu.edu</span></a></li>
          <li><a href="https://liveuamap.com/" target="_blank" rel="noopener">Ukraine Interactive map<span class="url">liveuamap.com</span></a></li>
          <li><a href="https://satellites.pro/" target="_blank" rel="noopener">Satellites.pro<span class="url">satellites.pro</span></a></li>
          <li><a href="https://umap.openstreetmap.fr/en/map/military-bases-around-the-world_510207" target="_blank" rel="noopener">Military bases around the world. - uMap<span class="url">umap.openstreetmap.fr</span></a></li>
          <li><a href="http://wikimapia.org/" target="_blank" rel="noopener">Wikimapia<span class="url">wikimapia.org</span></a></li>
          <li><a href="https://syria.liveuamap.com/" target="_blank" rel="noopener">Map of Syrian Civil War<span class="url">syria.liveuamap.com</span></a></li>
          <li><a href="http://radio.garden/search" target="_blank" rel="noopener">Radio Garden<span class="url">radio.garden</span></a></li>
          <li><a href="https://www.windy.com/-Webcams/webcams" target="_blank" rel="noopener">Windy<span class="url">www.windy.com</span></a></li>
          <li><a href="https://gpx.studio/" target="_blank" rel="noopener">Gpx File Editor<span class="url">gpx.studio</span></a></li>
          <li><a href="https://www.oalley.net/app/" target="_blank" rel="noopener">OALLEY<span class="url">www.oalley.net</span></a></li>
          <li><a href="https://jsfiddle.net/user/fgdc_gp_demos/fiddles/" target="_blank" rel="noopener">fgdc_gp_demos's public fiddles<span class="url">jsfiddle.net</span></a></li>
          <li><a href="https://kartaview.org/map/" target="_blank" rel="noopener">KartaView<span class="url">kartaview.org</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=013991603413798772546:mofb1uoaebi" target="_blank" rel="noopener">Google Map Search Engine<span class="url">cse.google.com</span></a></li>
          <li><a href="https://www.arcgis.com/apps/dashboards/201fc98c0d74482d8b3acb0c4cc47f16" target="_blank" rel="noopener">Power Plants in the United States<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://www.arcgis.com/apps/webappviewer/index.html?id=29c31fa4b00248418e545d222e57ddaa" target="_blank" rel="noopener">UK Onshore Oil and Gas Activity<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://www.arcgis.com/apps/dashboards/4e573c79e1224081805165d25b4f33c7" target="_blank" rel="noopener">Walmart Store Status<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://www.arcgis.com/apps/dashboards/bf5df3a49a624521844a2e5e1ec7df05" target="_blank" rel="noopener">MODIS Wildfire<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://www.arcgis.com/apps/dashboards/c8af9c5411814584b460cc87cb7c3780" target="_blank" rel="noopener">Earthquake Watch<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://inciweb.nwcg.gov/" target="_blank" rel="noopener">InciWeb<span class="url">inciweb.nwcg.gov</span></a></li>
          <li><a href="https://earth.nullschool.net/#current" target="_blank" rel="noopener">Earth<span class="url">earth.nullschool.net</span></a></li>
          <li><a href="https://www.google.com/maps/d/viewer?mid=1hE1nDR-Ff_sVgOS67IteJSxGZlvqIP3k" target="_blank" rel="noopener">US Labor Strike Map<span class="url">www.google.com</span></a></li>
          <li><a href="https://www.google.com/maps/d/viewer?mid=1eYVDPh5itXq5acDT9b0BVeQwmESBa4cB" target="_blank" rel="noopener">Active Agency Map<span class="url">www.google.com</span></a></li>
          <li><a href="https://www.google.com/maps/d/viewer?mid=1heAgrb9bDuk287yqseyvhZ7-U_kz64hM" target="_blank" rel="noopener">Ontario GiveSendGo Donors<span class="url">www.google.com</span></a></li>
          <li><a href="https://www.live-action-map.com/" target="_blank" rel="noopener">Live-action-map.com<span class="url">www.live-action-map.com</span></a></li>
          <li><a href="https://github.com/Symbian9/awesome-maps-ukraine" target="_blank" rel="noopener">awesome-maps-ukraine<span class="url">github.com</span></a></li>
          <li><a href="https://dopomoha.pl/" target="_blank" rel="noopener">Допомога<span class="url">dopomoha.pl</span></a></li>
          <li><a href="https://nagix.github.io/ukraine-livecams" target="_blank" rel="noopener">Ukraine Live Cams<span class="url">nagix.github.io</span></a></li>
          <li><a href="https://ruarq.github.io/ukraine-war-heatmap" target="_blank" rel="noopener">Ukraine War Map/Heatmap<span class="url">ruarq.github.io</span></a></li>
          <li><a href="https://traintimes.org.uk/map/tube/" target="_blank" rel="noopener">Live map of London Underground trains<span class="url">traintimes.org.uk</span></a></li>
          <li><a href="https://livecorona.co.kr/" target="_blank" rel="noopener">Livecorona.co.kr<span class="url">livecorona.co.kr</span></a></li>
          <li><a href="https://www.tfljamcams.net/" target="_blank" rel="noopener">TfL JamCams<span class="url">www.tfljamcams.net</span></a></li>
          <li><a href="https://cesium.com/ion/stories/viewer/?id=8be6f99c-0d4c-46ce-91a3-313e3cac62fe" target="_blank" rel="noopener">Cesium Stories<span class="url">cesium.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>OSINT Toolkit &mdash; Geospatial</h2>
        <ul class="link-list">
          <li><a href="https://start.me/p/W1kDAj/geoint" target="_blank" rel="noopener">GEOINT<span class="url">start.me</span></a></li>
          <li><a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames<span class="url">www.geonames.org</span></a></li>
          <li><a href="https://www.geoseer.net/" target="_blank" rel="noopener">Geoseer.net<span class="url">www.geoseer.net</span></a></li>
          <li><a href="https://cse.google.com/cse?cx=015328649639895072395:sbv3zyxzmji#gsc.tab=0" target="_blank" rel="noopener">GeoINT Search<span class="url">cse.google.com</span></a></li>
          <li><a href="https://shadowcrypt.net/tools/geoip" target="_blank" rel="noopener">GeoIP Tracker tool<span class="url">shadowcrypt.net</span></a></li>
          <li><a href="https://developers.google.com/earth-engine/datasets/" target="_blank" rel="noopener">Earth Engine Dataset<span class="url">developers.google.com</span></a></li>
          <li><a href="https://www.geoplatform.gov/" target="_blank" rel="noopener">GeoPlatform Portal<span class="url">www.geoplatform.gov</span></a></li>
          <li><a href="http://www.inspire-geoportal.eu/" target="_blank" rel="noopener">Inspire-geoportal.eu<span class="url">www.inspire-geoportal.eu</span></a></li>
          <li><a href="https://data.apps.fao.org/map/catalog/srv/eng/catalog.search#/home" target="_blank" rel="noopener">FAO Map Catalog<span class="url">data.apps.fao.org</span></a></li>
          <li><a href="https://datacore-gn.unepgrid.ch/" target="_blank" rel="noopener">Datacore-gn.unepgrid.ch<span class="url">datacore-gn.unepgrid.ch</span></a></li>
          <li><a href="https://data.isric.org/geonetwork/srv/eng/catalog.search#/home" target="_blank" rel="noopener">ISRIC Data Hub<span class="url">data.isric.org</span></a></li>
          <li><a href="http://www.geocreepy.com/" target="_blank" rel="noopener">geocreepy<span class="url">www.geocreepy.com</span></a></li>
          <li><a href="https://acleddata.com/special-projects/us-crisis-monitor/" target="_blank" rel="noopener">US Crisis Monitor<span class="url">acleddata.com</span></a></li>
          <li><a href="https://apps.esri.ca/torontolive/" target="_blank" rel="noopener">Toronto Live<span class="url">apps.esri.ca</span></a></li>
          <li><a href="https://www.arcgis.com/apps/dashboards/4d1289ab105145a1b1f80c1ad3cf19fb" target="_blank" rel="noopener">Residential Fire Fatalities in Indiana<span class="url">www.arcgis.com</span></a></li>
          <li><a href="https://rapidapi.com/gisfromscratch/api/geoprotests/" target="_blank" rel="noopener">geoprotests API<span class="url">rapidapi.com</span></a></li>
          <li><a href="https://github.com/gisfromscratch/geoint-py" target="_blank" rel="noopener">geoint-py<span class="url">github.com</span></a></li>
          <li><a href="https://pypi.org/project/geoclustering/" target="_blank" rel="noopener">geoclustering<span class="url">pypi.org</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>Blue Team &amp; Defense</h2>
        <ul class="link-list">
          <li><a href="https://start.me/p/m6bBNv/triage-investigations-ir-osint" target="_blank" rel="noopener">SOC triage resources (start.me)<span class="url">start.me</span></a></li>
          <li><a href="https://start.me/p/AD57Rr/dfir-jedi" target="_blank" rel="noopener">DFIR Jedi resource list<span class="url">start.me</span></a></li>
          <li><a href="https://github.com/meirwah/awesome-incident-response" target="_blank" rel="noopener">Awesome Incident Response<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/jaegeral/security-apis" target="_blank" rel="noopener">Security APIs collection<span class="url">github.com</span></a></li>
          <li><a href="https://attack.mitre.org/" target="_blank" rel="noopener">MITRE ATT&amp;CK<span class="url">attack.mitre.org</span></a></li>
          <li><a href="https://www.virustotal.com/gui/home/url" target="_blank" rel="noopener">VirusTotal<span class="url">www.virustotal.com</span></a></li>
          <li><a href="https://attackrulemap.com/" target="_blank" rel="noopener">AttackRuleMap detection mapping<span class="url">attackrulemap.com</span></a></li>
          <li><a href="https://github.com/securitytemplates/sectemplates" target="_blank" rel="noopener">SecTemplates security checklists<span class="url">github.com</span></a></li>
          <li><a href="https://www.shodan.io/" target="_blank" rel="noopener">Shodan<span class="url">www.shodan.io</span></a></li>
          <li><a href="https://platform.censys.io/home" target="_blank" rel="noopener">Censys<span class="url">platform.censys.io</span></a></li>
          <li><a href="https://browser.lol/" target="_blank" rel="noopener">Browser.lol disposable browser<span class="url">browser.lol</span></a></li>
          <li><a href="https://kasmweb.com/" target="_blank" rel="noopener">Kasm Workspaces (disposable browsers)<span class="url">kasmweb.com</span></a></li>
          <li><a href="https://public.sqrx.com/" target="_blank" rel="noopener">SquareX browser sandbox<span class="url">public.sqrx.com</span></a></li>
          <li><a href="https://lookyloo.circl.lu/index" target="_blank" rel="noopener">Lookyloo website forensics<span class="url">lookyloo.circl.lu</span></a></li>
          <li><a href="https://browsertotal.com/" target="_blank" rel="noopener">BrowserTotal security scanner<span class="url">browsertotal.com</span></a></li>
          <li><a href="https://www.hybrid-analysis.com/" target="_blank" rel="noopener">Hybrid Analysis sandbox<span class="url">www.hybrid-analysis.com</span></a></li>
          <li><a href="https://app.any.run/" target="_blank" rel="noopener">ANY.RUN malware sandbox<span class="url">app.any.run</span></a></li>
          <li><a href="https://cuckoo.cert.ee/" target="_blank" rel="noopener">Cuckoo Sandbox<span class="url">cuckoo.cert.ee</span></a></li>
          <li><a href="https://www.4everproxy.com/tor-proxy" target="_blank" rel="noopener">Tor web proxy<span class="url">www.4everproxy.com</span></a></li>
          <li><a href="https://bazaar.abuse.ch/upload/" target="_blank" rel="noopener">MalwareBazaar sample upload/analysis<span class="url">bazaar.abuse.ch</span></a></li>
          <li><a href="https://capesandbox.com/" target="_blank" rel="noopener">CAPEv2 sandbox<span class="url">capesandbox.com</span></a></li>
          <li><a href="https://www.joesandbox.com/" target="_blank" rel="noopener">Joe Sandbox<span class="url">www.joesandbox.com</span></a></li>
          <li><a href="https://socradar.io/" target="_blank" rel="noopener">SOCRadar threat intelligence<span class="url">socradar.io</span></a></li>
          <li><a href="https://phish.ly/" target="_blank" rel="noopener">Phish.ly phishing email analyzer<span class="url">phish.ly</span></a></li>
          <li><a href="https://mailmeteor.com/tools/email-reputation" target="_blank" rel="noopener">Mail reputation checker<span class="url">mailmeteor.com</span></a></li>
          <li><a href="https://analyzer.sublime.security/" target="_blank" rel="noopener">Sublime Security EML analyzer<span class="url">analyzer.sublime.security</span></a></li>
          <li><a href="https://haveibeensquatted.com/" target="_blank" rel="noopener">HaveIBeenSquatted typosquat finder<span class="url">haveibeensquatted.com</span></a></li>
          <li><a href="https://dnstwister.report/" target="_blank" rel="noopener">DNSTwister typosquat monitoring<span class="url">dnstwister.report</span></a></li>
          <li><a href="https://www.scumware.org/search.php" target="_blank" rel="noopener">Scumware.org<span class="url">www.scumware.org</span></a></li>
          <li><a href="https://web-check.xyz/" target="_blank" rel="noopener">Web-Check OSINT/security tool<span class="url">web-check.xyz</span></a></li>
          <li><a href="https://www.abuseipdb.com/" target="_blank" rel="noopener">AbuseIPDB<span class="url">www.abuseipdb.com</span></a></li>
          <li><a href="https://www.cvedetails.com/" target="_blank" rel="noopener">CVE Details<span class="url">www.cvedetails.com</span></a></li>
          <li><a href="https://www.scamadviser.com/" target="_blank" rel="noopener">ScamAdviser<span class="url">www.scamadviser.com</span></a></li>
          <li><a href="https://checkphish.bolster.ai/" target="_blank" rel="noopener">CheckPhish<span class="url">checkphish.bolster.ai</span></a></li>
          <li><a href="https://malwareanalysis.tools/" target="_blank" rel="noopener">Malware Analysis Tools list<span class="url">malwareanalysis.tools</span></a></li>
          <li><a href="https://gchq.github.io/CyberChef/" target="_blank" rel="noopener">CyberChef (GCHQ)<span class="url">gchq.github.io</span></a></li>
          <li><a href="https://inventory.raw.pm/" target="_blank" rel="noopener">Rawsec CyberSecurity Inventory<span class="url">inventory.raw.pm</span></a></li>
          <li><a href="https://intel.intruder.io/" target="_blank" rel="noopener">Intruder trending CVEs<span class="url">intel.intruder.io</span></a></li>
          <li><a href="https://www.ransomware.live/" target="_blank" rel="noopener">Ransomware.live tracker<span class="url">www.ransomware.live</span></a></li>
          <li><a href="https://nonhumanidentitythreatcenter.com/" target="_blank" rel="noopener">Non-Human Identity Threat Center (APT intel)<span class="url">nonhumanidentitythreatcenter.com</span></a></li>
          <li><a href="https://otx.alienvault.com/" target="_blank" rel="noopener">AlienVault OTX<span class="url">otx.alienvault.com</span></a></li>
          <li><a href="https://apps.xforce.ibmcloud.com/" target="_blank" rel="noopener">IBM X-Force Exchange<span class="url">apps.xforce.ibmcloud.com</span></a></li>
          <li><a href="https://oasis-open.github.io/cti-documentation/stix/intro.html" target="_blank" rel="noopener">STIX threat intel standard guide<span class="url">oasis-open.github.io</span></a></li>
          <li><a href="https://www.hendryadrian.com/" target="_blank" rel="noopener">HendryAdrian cybersecurity news aggregator<span class="url">www.hendryadrian.com</span></a></li>
          <li><a href="https://www.hendryadrian.com/dashboard/#explorer" target="_blank" rel="noopener">HendryAdrian Cybersecurity Explorer<span class="url">www.hendryadrian.com</span></a></li>
          <li><a href="https://thehackernews.com/" target="_blank" rel="noopener">The Hacker News<span class="url">thehackernews.com</span></a></li>
          <li><a href="https://securityonline.info/" target="_blank" rel="noopener">SecurityOnline news<span class="url">securityonline.info</span></a></li>
          <li><a href="https://darkwebinformer.com/" target="_blank" rel="noopener">Dark Web Informer (CTI news)<span class="url">darkwebinformer.com</span></a></li>
          <li><a href="https://hackread.com/" target="_blank" rel="noopener">HackerRead cybersecurity news<span class="url">hackread.com</span></a></li>
          <li><a href="https://www.infosecurity-magazine.com/" target="_blank" rel="noopener">Infosecurity Magazine<span class="url">www.infosecurity-magazine.com</span></a></li>
          <li><a href="https://livethreatmap.radware.com/" target="_blank" rel="noopener">Radware Live Threat Map<span class="url">livethreatmap.radware.com</span></a></li>
          <li><a href="https://www.scamdex.com/" target="_blank" rel="noopener">Scamdex scam archive<span class="url">www.scamdex.com</span></a></li>
          <li><a href="https://www.islegitsite.com/" target="_blank" rel="noopener">IsLegitSite scam/legit checker<span class="url">www.islegitsite.com</span></a></li>
          <li><a href="https://docs.google.com/spreadsheets/u/1/d/1H9_xaxQHpWaa4O_Son4Gx0YOIzlcBWMsdvePFX68EKU/pubhtml" target="_blank" rel="noopener">APT Groups reference sheet<span class="url">docs.google.com</span></a></li>
          <li><a href="https://jamesbrine.com.au/" target="_blank" rel="noopener">JamesBrine threat hunting resources<span class="url">jamesbrine.com.au</span></a></li>
          <li><a href="https://www.breachsense.com/threat-actor-channels/" target="_blank" rel="noopener">BreachSense CTI Telegram channel list<span class="url">www.breachsense.com</span></a></li>
          <li><a href="https://www.honeynet.org/" target="_blank" rel="noopener">The Honeynet Project<span class="url">www.honeynet.org</span></a></li>
          <li><a href="https://onetimesecret.com/" target="_blank" rel="noopener">OneTimeSecret secret sharing<span class="url">onetimesecret.com</span></a></li>
          <li><a href="https://www.nomoreransom.org/en/index.html" target="_blank" rel="noopener">No More Ransom (law-enforcement backed)<span class="url">www.nomoreransom.org</span></a></li>
          <li><a href="https://securityplanner.consumerreports.org/" target="_blank" rel="noopener">Security Planner (Consumer Reports)<span class="url">securityplanner.consumerreports.org</span></a></li>
          <li><a href="https://irmaturityassessment.com/" target="_blank" rel="noopener">IR Maturity Assessment<span class="url">irmaturityassessment.com</span></a></li>
          <li><a href="https://securityassessmentscoping.tools/" target="_blank" rel="noopener">Security Assessment Scoping tool<span class="url">securityassessmentscoping.tools</span></a></li>
          <li><a href="https://bgp.he.net/" target="_blank" rel="noopener">Hurricane Electric BGP Toolkit<span class="url">bgp.he.net</span></a></li>
          <li><a href="https://deepfakedetector.ai/" target="_blank" rel="noopener">Deepfake Detector<span class="url">deepfakedetector.ai</span></a></li>
          <li><a href="https://cisofy.com/lynis/" target="_blank" rel="noopener">Lynis security audit tool<span class="url">cisofy.com</span></a></li>
          <li><a href="https://github.com/SigmaHQ/sigma" target="_blank" rel="noopener">Sigma SIEM detection rules<span class="url">github.com</span></a></li>
          <li><a href="https://endoflife.date/" target="_blank" rel="noopener">endoflife.date<span class="url">endoflife.date</span></a></li>
          <li><a href="https://send.internxt.com/" target="_blank" rel="noopener">Internxt Send (encrypted file transfer)<span class="url">send.internxt.com</span></a></li>
          <li><a href="https://fileshot.io/" target="_blank" rel="noopener">FileShot encrypted file upload<span class="url">fileshot.io</span></a></li>
          <li><a href="https://file.pizza/" target="_blank" rel="noopener">File.Pizza P2P file transfer<span class="url">file.pizza</span></a></li>
          <li><a href="https://www.routersecurity.org/index.php" target="_blank" rel="noopener">Router Security guide<span class="url">www.routersecurity.org</span></a></li>
          <li><a href="https://zeek.org" target="_blank" rel="noopener">Zeek<span class="url">zeek.org</span></a></li>
          <li><a href="https://www.openvas.org" target="_blank" rel="noopener">OpenVAS<span class="url">www.openvas.org</span></a></li>
          <li><a href="https://www.autopsy.com" target="_blank" rel="noopener">Autopsy<span class="url">www.autopsy.com</span></a></li>
          <li><a href="https://volatilityfoundation.org" target="_blank" rel="noopener">Volatility<span class="url">volatilityfoundation.org</span></a></li>
          <li><a href="https://www.virustotal.com" target="_blank" rel="noopener">VirusTotal<span class="url">www.virustotal.com</span></a></li>
          <li><a href="https://any.run" target="_blank" rel="noopener">Any.Run<span class="url">any.run</span></a></li>
          <li><a href="https://isc.sans.edu" target="_blank" rel="noopener">SANS Internet Storm Center<span class="url">isc.sans.edu</span></a></li>
          <li><a href="https://www.nist.gov/cyberframework" target="_blank" rel="noopener">NIST Cybersecurity Framework<span class="url">www.nist.gov</span></a></li>
          <li><a href="https://www.cve.org" target="_blank" rel="noopener">CVE.org<span class="url">www.cve.org</span></a></li>
          <li><a href="https://nvd.nist.gov" target="_blank" rel="noopener">NVD<span class="url">nvd.nist.gov</span></a></li>
          <li><a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">OWASP Top 10<span class="url">owasp.org</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>Security Utilities</h2>
        <ul class="link-list">
          <li><a href="https://localsend.org/" target="_blank" rel="noopener">LocalSend local file sharing<span class="url">localsend.org</span></a></li>
          <li><a href="https://github.com/1N3/Sn1per" target="_blank" rel="noopener">Sn1per attack surface management<span class="url">github.com</span></a></li>
          <li><a href="https://hashcat.net/hashcat/" target="_blank" rel="noopener">Hashcat password recovery<span class="url">hashcat.net</span></a></li>
          <li><a href="https://github.com/lanjelot/patator" target="_blank" rel="noopener">Patator brute-forcer<span class="url">github.com</span></a></li>
          <li><a href="https://metasploit.com/" target="_blank" rel="noopener">Metasploit<span class="url">metasploit.com</span></a></li>
          <li><a href="https://github.com/vanhauser-thc/thc-hydra" target="_blank" rel="noopener">Hydra<span class="url">github.com</span></a></li>
          <li><a href="https://nmap.org/" target="_blank" rel="noopener">Nmap<span class="url">nmap.org</span></a></li>
          <li><a href="https://www.keycloak.org/" target="_blank" rel="noopener">Keycloak IAM<span class="url">www.keycloak.org</span></a></li>
          <li><a href="https://beefproject.com/" target="_blank" rel="noopener">BeEF browser exploitation framework<span class="url">beefproject.com</span></a></li>
          <li><a href="https://www.tenable.com/products/nessus" target="_blank" rel="noopener">Nessus vulnerability scanner<span class="url">www.tenable.com</span></a></li>
          <li><a href="https://www.zaproxy.org/" target="_blank" rel="noopener">OWASP ZAP<span class="url">www.zaproxy.org</span></a></li>
          <li><a href="https://ghidra-sre.org/" target="_blank" rel="noopener">Ghidra reverse engineering<span class="url">ghidra-sre.org</span></a></li>
          <li><a href="https://www.snort.org/" target="_blank" rel="noopener">Snort IDS<span class="url">www.snort.org</span></a></li>
          <li><a href="https://sqlmap.org/" target="_blank" rel="noopener">sqlmap<span class="url">sqlmap.org</span></a></li>
          <li><a href="https://portswigger.net/burp/communitydownload" target="_blank" rel="noopener">Burp Suite Community Edition<span class="url">portswigger.net</span></a></li>
          <li><a href="https://caido.io/" target="_blank" rel="noopener">Caido web security auditing<span class="url">caido.io</span></a></li>
          <li><a href="https://docs.velociraptor.app/" target="_blank" rel="noopener">Velociraptor DFIR<span class="url">docs.velociraptor.app</span></a></li>
          <li><a href="https://wapiti-scanner.github.io/" target="_blank" rel="noopener">Wapiti web app scanner<span class="url">wapiti-scanner.github.io</span></a></li>
          <li><a href="https://github.com/EnableSecurity/wafw00f" target="_blank" rel="noopener">WafW00f WAF fingerprinting<span class="url">github.com</span></a></li>
          <li><a href="https://github.com/s0md3v/XSStrike" target="_blank" rel="noopener">XSStrike XSS scanner<span class="url">github.com</span></a></li>
          <li><a href="https://wpscan.com/" target="_blank" rel="noopener">WPScan WordPress scanner<span class="url">wpscan.com</span></a></li>
          <li><a href="https://www.wireshark.org/" target="_blank" rel="noopener">Wireshark<span class="url">www.wireshark.org</span></a></li>
          <li><a href="https://www.kismetwireless.net/" target="_blank" rel="noopener">Kismet WiFi/BT/RF toolkit<span class="url">www.kismetwireless.net</span></a></li>
          <li><a href="https://openwall.com/john/" target="_blank" rel="noopener">John the Ripper<span class="url">openwall.com</span></a></li>
          <li><a href="https://aircrack-ng.org/" target="_blank" rel="noopener">Aircrack-ng<span class="url">aircrack-ng.org</span></a></li>
          <li><a href="https://getgophish.com/" target="_blank" rel="noopener">GoPhish phishing simulation framework<span class="url">getgophish.com</span></a></li>
          <li><a href="https://github.com/cyb3rfox/Aurora-Incident-Response" target="_blank" rel="noopener">Aurora Incident Response docs<span class="url">github.com</span></a></li>
          <li><a href="https://sandboxie-plus.com/" target="_blank" rel="noopener">Sandboxie Plus<span class="url">sandboxie-plus.com</span></a></li>
          <li><a href="https://diceware.rempe.us/#eff" target="_blank" rel="noopener">Diceware passphrase generator<span class="url">diceware.rempe.us</span></a></li>
          <li><a href="https://stylesuxx.github.io/steganography/" target="_blank" rel="noopener">Steganography text-in-image encoder<span class="url">stylesuxx.github.io</span></a></li>
          <li><a href="https://mynoise.net/NoiseMachines/audioJammerNoiseGenerator.php" target="_blank" rel="noopener">MyNoise audio jammer<span class="url">mynoise.net</span></a></li>
          <li><a href="https://fotoforensics.com/" target="_blank" rel="noopener">FotoForensics image forensics<span class="url">fotoforensics.com</span></a></li>
          <li><a href="https://pwndoc.github.io/pwndoc/#/" target="_blank" rel="noopener">PwnDoc pentest report generator<span class="url">pwndoc.github.io</span></a></li>
          <li><a href="https://github.com/OpenCTI-Platform" target="_blank" rel="noopener">OpenCTI platform<span class="url">github.com</span></a></li>
          <li><a href="https://pentest-ground.com/" target="_blank" rel="noopener">Pentest-Ground vulnerable apps<span class="url">pentest-ground.com</span></a></li>
          <li><a href="https://portswigger.net/burp" target="_blank" rel="noopener">Burp Suite<span class="url">portswigger.net</span></a></li>
          <li><a href="https://cirt.net/Nikto2" target="_blank" rel="noopener">Nikto<span class="url">cirt.net</span></a></li>
          <li><a href="https://github.com/robertdavidgraham/masscan" target="_blank" rel="noopener">Masscan<span class="url">github.com</span></a></li>
          <li><a href="https://nc110.sourceforge.io" target="_blank" rel="noopener">Netcat<span class="url">nc110.sourceforge.io</span></a></li>
          <li><a href="https://haveibeenpwned.com/Passwords" target="_blank" rel="noopener">Have I Been Pwned: Pwned Passwords<span class="url">haveibeenpwned.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>AI Resources</h2>
        <ul class="link-list">
          <li><a href="https://github.com/CyberAlbSecOP/Awesome_GPT_Super_Prompting" target="_blank" rel="noopener">Awesome GPT Super Prompting (AI security research)<span class="url">github.com</span></a></li>
          <li><a href="https://lmarena.ai/?mode=direct" target="_blank" rel="noopener">LMArena<span class="url">lmarena.ai</span></a></li>
          <li><a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT<span class="url">chatgpt.com</span></a></li>
          <li><a href="https://www.perplexity.ai/" target="_blank" rel="noopener">Perplexity<span class="url">www.perplexity.ai</span></a></li>
          <li><a href="https://chat.deepseek.com/" target="_blank" rel="noopener">DeepSeek<span class="url">chat.deepseek.com</span></a></li>
          <li><a href="https://chat.qwen.ai/" target="_blank" rel="noopener">Qwen Chat<span class="url">chat.qwen.ai</span></a></li>
          <li><a href="https://gemini.google.com/" target="_blank" rel="noopener">Gemini<span class="url">gemini.google.com</span></a></li>
          <li><a href="https://huggingface.co/" target="_blank" rel="noopener">HuggingChat / Hugging Face<span class="url">huggingface.co</span></a></li>
          <li><a href="https://huggingface.co/spaces/lmarena-ai/lmarena-leaderboard" target="_blank" rel="noopener">LMArena Leaderboard<span class="url">huggingface.co</span></a></li>
          <li><a href="https://huggingface.co/spaces/lmarena-ai/chatbot-arena" target="_blank" rel="noopener">Chatbot Arena Leaderboard<span class="url">huggingface.co</span></a></li>
          <li><a href="https://huggingface.co/spaces/DontPlanToEnd/UGI-Leaderboard" target="_blank" rel="noopener">UGI Leaderboard<span class="url">huggingface.co</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>Training &amp; Certification</h2>
        <ul class="link-list">
          <li><a href="https://pauljerimy.com/security-certification-roadmap/" target="_blank" rel="noopener">Security Certification Roadmap<span class="url">pauljerimy.com</span></a></li>
          <li><a href="https://tryhackme.com/" target="_blank" rel="noopener">TryHackMe<span class="url">tryhackme.com</span></a></li>
          <li><a href="https://www.hackthebox.com/" target="_blank" rel="noopener">HackTheBox<span class="url">www.hackthebox.com</span></a></li>
          <li><a href="https://overthewire.org/wargames/" target="_blank" rel="noopener">OverTheWire wargames<span class="url">overthewire.org</span></a></li>
          <li><a href="https://app.letsdefend.io/" target="_blank" rel="noopener">LetsDefend SOC training<span class="url">app.letsdefend.io</span></a></li>
          <li><a href="https://lab.wifichallenge.com/" target="_blank" rel="noopener">WiFiChallenge lab<span class="url">lab.wifichallenge.com</span></a></li>
          <li><a href="https://portswigger.net/" target="_blank" rel="noopener">PortSwigger Web Security Academy<span class="url">portswigger.net</span></a></li>
          <li><a href="https://www.w3schools.com/" target="_blank" rel="noopener">W3Schools<span class="url">www.w3schools.com</span></a></li>
          <li><a href="https://www.comptia.org/certifications" target="_blank" rel="noopener">CompTIA certifications<span class="url">www.comptia.org</span></a></li>
          <li><a href="https://www.offsec.com/courses-and-certifications/" target="_blank" rel="noopener">OffSec courses &amp; certifications<span class="url">www.offsec.com</span></a></li>
          <li><a href="https://pecb.com/en/user/dashboard" target="_blank" rel="noopener">PECB certifications<span class="url">pecb.com</span></a></li>
          <li><a href="https://bbradar.io/" target="_blank" rel="noopener">BBRadar bug bounty programs<span class="url">bbradar.io</span></a></li>
          <li><a href="https://start.me/p/X25q7l/threat-informed-defense-ecosystem" target="_blank" rel="noopener">TIDE - Threat-Informed Defense resources<span class="url">start.me</span></a></li>
          <li><a href="https://overthewire.org" target="_blank" rel="noopener">OverTheWire<span class="url">overthewire.org</span></a></li>
          <li><a href="https://picoctf.org" target="_blank" rel="noopener">PicoCTF<span class="url">picoctf.org</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>Compliance &amp; Governance</h2>
        <ul class="link-list">
          <li><a href="https://globalcompliancemap.com/" target="_blank" rel="noopener">Global Compliance Map<span class="url">globalcompliancemap.com</span></a></li>
          <li><a href="https://generatepolicy.com/" target="_blank" rel="noopener">Generate Policy<span class="url">generatepolicy.com</span></a></li>
          <li><a href="https://finemydata.com/" target="_blank" rel="noopener">Fine My Data (privacy fine calculator)<span class="url">finemydata.com</span></a></li>
          <li><a href="https://dataprivacytool.info/" target="_blank" rel="noopener">Data Privacy Assessment Tool<span class="url">dataprivacytool.info</span></a></li>
          <li><a href="https://2gdpr.com/" target="_blank" rel="noopener">2GDPR compliance checker<span class="url">2gdpr.com</span></a></li>
          <li><a href="https://cisomarketplace.services/ciso-calendar" target="_blank" rel="noopener">CISO Calendar<span class="url">cisomarketplace.services</span></a></li>
          <li><a href="https://cisobudgetbuilder.com/" target="_blank" rel="noopener">CISO Budget Builder<span class="url">cisobudgetbuilder.com</span></a></li>
        </ul>
      </div>

      <div class="card">
        <h2>Personal Security &amp; Privacy</h2>
        <ul class="link-list">
          <li><a href="https://privacy.sexy/" target="_blank" rel="noopener">privacy.sexy hardening scripts<span class="url">privacy.sexy</span></a></li>
          <li><a href="https://schiffer.tech/" target="_blank" rel="noopener">Schiffer Tech hardening software<span class="url">schiffer.tech</span></a></li>
          <li><a href="https://www.defensivecomputingchecklist.com/" target="_blank" rel="noopener">Defensive Computing Checklist<span class="url">www.defensivecomputingchecklist.com</span></a></li>
          <li><a href="https://security-list.js.org/#/" target="_blank" rel="noopener">Security List (tools &amp; resources)<span class="url">security-list.js.org</span></a></li>
          <li><a href="https://awesome-privacy.xyz/" target="_blank" rel="noopener">Awesome Privacy directory<span class="url">awesome-privacy.xyz</span></a></li>
          <li><a href="https://searchengine.party/" target="_blank" rel="noopener">Search Engine Party comparison<span class="url">searchengine.party</span></a></li>
          <li><a href="https://www.securemessagingapps.com/" target="_blank" rel="noopener">Secure Messaging Apps comparison<span class="url">www.securemessagingapps.com</span></a></li>
          <li><a href="https://www.shouldiremoveit.com/" target="_blank" rel="noopener">ShouldIRemoveIt<span class="url">www.shouldiremoveit.com</span></a></li>
          <li><a href="https://justdeleteme.xyz/" target="_blank" rel="noopener">JustDeleteMe<span class="url">justdeleteme.xyz</span></a></li>
          <li><a href="https://ssd.eff.org/" target="_blank" rel="noopener">EFF Surveillance Self-Defense<span class="url">ssd.eff.org</span></a></li>
          <li><a href="https://www.emailnator.com/" target="_blank" rel="noopener">Emailinator disposable email<span class="url">www.emailnator.com</span></a></li>
          <li><a href="https://searx.tiekoetter.com/" target="_blank" rel="noopener">SearXNG private search engine<span class="url">searx.tiekoetter.com</span></a></li>
          <li><a href="https://yourdigitalrights.org/" target="_blank" rel="noopener">YourDigitalRights data removal<span class="url">yourdigitalrights.org</span></a></li>
          <li><a href="https://www.privacytools.io/" target="_blank" rel="noopener">PrivacyTools.io<span class="url">www.privacytools.io</span></a></li>
          <li><a href="https://github.com/yaelwrites/Big-Ass-Data-Broker-Opt-Out-List" target="_blank" rel="noopener">Data broker opt-out list<span class="url">github.com</span></a></li>
          <li><a href="https://donotpay.com/" target="_blank" rel="noopener">DoNotPay consumer tools<span class="url">donotpay.com</span></a></li>
          <li><a href="https://www.mailticking.com/" target="_blank" rel="noopener">MailTicking temp email<span class="url">www.mailticking.com</span></a></li>
          <li><a href="https://tempumail.com/mailbox" target="_blank" rel="noopener">Temp Mail<span class="url">tempumail.com</span></a></li>
        </ul>
      </div>

    </div>
  </div>
</div>

<script>
// ---------- sub-nav ----------
document.querySelectorAll('.sub-btn').forEach(function(btn){
  btn.addEventListener('click', function(){
    document.querySelectorAll('.sub-btn').forEach(function(b){ b.classList.toggle('active', b === btn); });
    var target = btn.getAttribute('data-view');
    document.querySelectorAll('.subview').forEach(function(v){ v.classList.toggle('active', v.id === target); });
  });
});

function uid(){ return Math.random().toString(36).slice(2,9); }
function todayISO(){ return new Date().toISOString().slice(0,10); }
function esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }

// ================= INCIDENT REPORT =================
(function(){
  const DRAFT_KEY = 'msp-dashboard-cybersec-incident-draft-v1';
  const FIELDS = ['ir-date','ir-time','ir-reporter','ir-severity','ir-type','ir-reportedclient','ir-affected','ir-desc','ir-actions','ir-rootcause','ir-followup'];

  let draft = null;
  try { const raw = localStorage.getItem(DRAFT_KEY); if (raw) draft = JSON.parse(raw); } catch(e) { /* ignore */ }

  document.getElementById('ir-date').value = (draft && draft['ir-date']) || todayISO();
  FIELDS.forEach(function(id){
    if (id === 'ir-date') return;
    const el = document.getElementById(id);
    if (el && draft && draft[id] !== undefined) el.value = draft[id];
  });

  function updateIrSavedAt(){
    const el = document.getElementById('irDraftSavedAt');
    if (el) el.textContent = ' \u2014 last saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  if (draft) updateIrSavedAt();

  function saveDraft(){
    try {
      const out = {};
      FIELDS.forEach(function(id){ const el = document.getElementById(id); if (el) out[id] = el.value; });
      localStorage.setItem(DRAFT_KEY, JSON.stringify(out));
      updateIrSavedAt();
    } catch(e) { /* ignore */ }
  }
  FIELDS.forEach(function(id){ const el = document.getElementById(id); if (el) el.addEventListener('input', saveDraft); });
  document.getElementById('ir-severity').addEventListener('change', saveDraft);
  document.getElementById('ir-type').addEventListener('change', saveDraft);
  document.getElementById('ir-reportedclient').addEventListener('change', saveDraft);

  function fmtDate(iso){ if(!iso) return '____-__-__'; const p = iso.split('-'); return p[0]+'-'+parseInt(p[1])+'-'+parseInt(p[2]); }
  function fmtTime(t){ if(!t) return '--:--'; const parts = t.split(':').map(Number); let h = parts[0], m = parts[1]; const ampm = h >= 12 ? 'pm' : 'am'; h = h % 12; if(h === 0) h = 12; return h+':'+String(m).padStart(2,'0')+ampm; }
  function linesOrNone(val){ const lines = val.split('\n').map(function(l){return l.trim();}).filter(Boolean); return lines.length ? lines.join('\n') : 'None'; }
  function numberedOrNone(val){ const lines = val.split('\n').map(function(l){return l.trim();}).filter(Boolean); if(!lines.length) return 'None'; return lines.map(function(l,i){return (i+1)+'. '+l;}).join('\n'); }

  window.generateIncidentReport = function(){
    const date = fmtDate(document.getElementById('ir-date').value);
    const time = fmtTime(document.getElementById('ir-time').value);
    const reporter = document.getElementById('ir-reporter').value.trim() || '____________';
    const severity = document.getElementById('ir-severity').value;
    const type = document.getElementById('ir-type').value;
    const reportedClient = document.getElementById('ir-reportedclient').value;
    const affected = document.getElementById('ir-affected').value.trim() || '____________';
    const desc = document.getElementById('ir-desc').value.trim() || 'None provided';
    const actions = linesOrNone(document.getElementById('ir-actions').value);
    const rootcause = document.getElementById('ir-rootcause').value.trim() || 'Under investigation';
    const followup = numberedOrNone(document.getElementById('ir-followup').value);

    const text = '=== __BRAND_NAME__ - Security Incident Report ===\n' +
      'Date Detected: ' + date + '\n' +
      'Time Detected: ' + time + '\n' +
      'Reported By: ' + reporter + '\n' +
      'Severity: ' + severity + '\n' +
      'Incident Type: ' + type + '\n' +
      'Reported To Client: ' + reportedClient + '\n' +
      'Affected System(s)/User(s): ' + affected + '\n' +
      '--- Description ---\n' + desc + '\n' +
      '--- Actions Taken / Containment ---\n' + actions + '\n' +
      '--- Root Cause ---\n' + rootcause + '\n' +
      '--- Follow-Up / Preventive Actions ---\n' + followup;

    document.getElementById('incidentOutput').textContent = text;
    document.getElementById('incidentCopiedMsg').textContent = '';
  };

  window.copyIncidentOutput = function(){
    const text = document.getElementById('incidentOutput').textContent;
    if(!text || text.indexOf('Fill in the form') !== -1) return;
    navigator.clipboard.writeText(text).then(function(){
      const msg = document.getElementById('incidentCopiedMsg');
      msg.textContent = 'Copied to clipboard';
      setTimeout(function(){ msg.textContent = ''; }, 2000);
    });
  };

  window.downloadIncidentOutput = function(){
    const text = document.getElementById('incidentOutput').textContent;
    if(!text || text.indexOf('Fill in the form') !== -1) return;
    const dateVal = document.getElementById('ir-date').value || 'incident';
    const blob = new Blob([text], {type:'text/plain'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'incident-report-' + dateVal + '.txt';
    a.click();
  };

  window.printIncidentOutput = function(){
    const text = document.getElementById('incidentOutput').textContent;
    if (!text || text.indexOf('Fill in the form') !== -1) return;
    const escHtml = function(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
    const printHtml = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Security Incident Report</title>' +
      '<style>' +
      'body{font-family:"Courier New",monospace;font-size:12.5px;line-height:1.5;color:#111;padding:32px;white-space:pre-wrap;max-width:800px;margin:0 auto;}' +
      'h1{font-family:Arial,sans-serif;font-size:18px;border-bottom:2px solid #D9333F;padding-bottom:10px;}' +
      '@media print{ body{padding:0;} }' +
      '</style></head><body>' +
      '<h1>Security Incident Report</h1>' +
      '<div>' + escHtml(text) + '</div>' +
      '<script>window.onload = function(){ window.print(); };<\/script>' +
      '</body></html>';
    const win = window.open('', '_blank');
    if (!win) { alert('Please allow pop-ups to open the printable report.'); return; }
    win.document.open();
    win.document.write(printHtml);
    win.document.close();
  };

  window.clearIncidentForm = function(){
    if (!confirm('Clear the whole form? This can\'t be undone.')) return;
    document.querySelectorAll('#view-incident input[type=text], #view-incident textarea').forEach(function(el){ el.value = ''; });
    document.getElementById('ir-date').value = todayISO();
    document.getElementById('ir-time').value = '';
    document.getElementById('ir-severity').value = 'Medium';
    document.getElementById('ir-type').value = 'Phishing';
    document.getElementById('ir-reportedclient').value = 'Not yet';
    document.getElementById('incidentOutput').innerHTML = '<span class="empty-note">Fill in the form and click "Generate report" to build the report here.</span>';
    try { localStorage.removeItem(DRAFT_KEY); } catch(e) { /* ignore */ }
  };
})();

// ================= HARDENING CHECKLIST =================
(function(){
  const STORE_KEY = 'msp-dashboard-cybersec-checklist-v1';
  const DEFAULTS = [
    { section: 'Identity & Access', name: 'Multi-factor authentication enforced on all accounts' },
    { section: 'Identity & Access', name: 'Local admin accounts reviewed / unnecessary admin rights removed' },
    { section: 'Identity & Access', name: 'Unused / stale accounts disabled' },
    { section: 'Identity & Access', name: 'Password policy enforced (length, complexity, rotation)' },
    { section: 'Endpoint', name: 'Antivirus / EDR installed and reporting' },
    { section: 'Endpoint', name: 'OS and third-party patches current' },
    { section: 'Endpoint', name: 'Disk encryption enabled' },
    { section: 'Endpoint', name: 'Local firewall enabled' },
    { section: 'Network', name: 'Remote access restricted to VPN / secured RDP' },
    { section: 'Network', name: 'Guest / IoT devices segmented from core network' },
    { section: 'Network', name: 'Firmware on routers / firewalls / switches current' },
    { section: 'Data & Backup', name: 'Backups running and recently verified/restorable' },
    { section: 'Data & Backup', name: 'Backup copies stored offsite / immutable' },
    { section: 'Email & Awareness', name: 'Email filtering / anti-phishing controls in place' },
    { section: 'Email & Awareness', name: 'Recent security awareness training completed' },
  ];

  function load(){
    try { const raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }
    catch(e) { /* fall through */ }
    const seeded = DEFAULTS.map(function(d){ return { id: uid(), section: d.section, name: d.name, checked: false }; });
    save(seeded);
    return seeded;
  }
  function save(list){ try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; } catch(e) { return false; } }

  let items = load();

  function render(){
    const body = document.getElementById('checklistBody');
    const sections = [];
    items.forEach(function(it){ if (sections.indexOf(it.section) === -1) sections.push(it.section); });
    let html = '';
    sections.forEach(function(sec){
      html += '<div class="check-section-title">' + esc(sec) + '</div>';
      items.filter(function(it){ return it.section === sec; }).forEach(function(it){
        html += '<label class="check-item">' +
          '<input type="checkbox" data-id="' + it.id + '" ' + (it.checked ? 'checked' : '') + '>' +
          '<span>' + esc(it.name) + '</span>' +
          '<button class="chk-del" data-del="' + it.id + '" title="Remove item">&times;</button>' +
        '</label>';
      });
    });
    body.innerHTML = html;
    const total = items.length;
    const done = items.filter(function(it){ return it.checked; }).length;
    document.getElementById('checklistProgress').textContent = '(' + done + ' / ' + total + ' complete)';

    body.querySelectorAll('[data-id]').forEach(function(cb){
      cb.addEventListener('change', function(){
        const it = items.find(function(x){ return x.id === cb.getAttribute('data-id'); });
        if (it) { it.checked = cb.checked; save(items); render(); }
      });
    });
    body.querySelectorAll('[data-del]').forEach(function(btn){
      btn.addEventListener('click', function(){
        items = items.filter(function(x){ return x.id !== btn.getAttribute('data-del'); });
        save(items);
        render();
      });
    });
  }
  render();

  document.getElementById('newCheckItem').addEventListener('keydown', function(e){
    if (e.key === 'Enter' && e.target.value.trim()) {
      items.push({ id: uid(), section: 'Custom', name: e.target.value.trim(), checked: false });
      e.target.value = '';
      save(items);
      render();
    }
  });

  window.copyChecklist = function(){
    const text = items.map(function(it){ return (it.checked ? '[x] ' : '[ ] ') + it.section + ': ' + it.name; }).join('\n');
    navigator.clipboard.writeText(text).then(function(){
      const msg = document.getElementById('checklistCopiedMsg');
      msg.textContent = 'Copied to clipboard';
      setTimeout(function(){ msg.textContent = ''; }, 2000);
    });
  };

  window.resetChecklist = function(){
    if (!confirm('Reset the checklist to defaults? Custom items and progress will be lost.')) return;
    items = DEFAULTS.map(function(d){ return { id: uid(), section: d.section, name: d.name, checked: false }; });
    save(items);
    render();
  };
})();

// ================= VULNERABILITY & ACCESS LOG =================
(function(){
  const STORE_KEY = 'msp-dashboard-cybersec-vulnlog-v1';

  function load(){ try { const raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch(e) { /* fall through */ } return []; }
  function save(list){ try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; } catch(e) { return false; } }

  let findings = load();
  let editingId = null;

  document.getElementById('tf-date').value = todayISO();

  function clearForm(){
    document.getElementById('tf-date').value = todayISO();
    document.getElementById('tf-severity').value = 'Medium';
    document.getElementById('tf-status').value = 'Open';
    document.getElementById('tf-system').value = '';
    document.getElementById('tf-finding').value = '';
    document.getElementById('tf-notes').value = '';
    editingId = null;
    document.getElementById('trackerFormTitle').textContent = 'Log a finding';
    document.getElementById('tf-save').textContent = 'Add finding';
    document.getElementById('tf-cancel').style.display = 'none';
  }

  function startEdit(id){
    const f = findings.find(function(x){ return x.id === id; });
    if (!f) return;
    editingId = id;
    document.getElementById('tf-date').value = f.date;
    document.getElementById('tf-severity').value = f.severity;
    document.getElementById('tf-status').value = f.status;
    document.getElementById('tf-system').value = f.system;
    document.getElementById('tf-finding').value = f.finding;
    document.getElementById('tf-notes').value = f.notes;
    document.getElementById('trackerFormTitle').textContent = 'Edit finding';
    document.getElementById('tf-save').textContent = 'Save changes';
    document.getElementById('tf-cancel').style.display = 'inline-block';
    window.scrollTo({top:0, behavior:'smooth'});
  }

  document.getElementById('tf-save').addEventListener('click', function(){
    const system = document.getElementById('tf-system').value.trim();
    const finding = document.getElementById('tf-finding').value.trim();
    if (!system) { document.getElementById('tf-system').focus(); return; }
    if (!finding) { document.getElementById('tf-finding').focus(); return; }
    const rec = {
      id: editingId || uid(),
      date: document.getElementById('tf-date').value || todayISO(),
      severity: document.getElementById('tf-severity').value,
      status: document.getElementById('tf-status').value,
      system: system,
      finding: finding,
      notes: document.getElementById('tf-notes').value.trim()
    };
    if (editingId) { findings = findings.map(function(x){ return x.id === editingId ? rec : x; }); }
    else { findings.unshift(rec); }
    save(findings);
    clearForm();
    renderList();
  });
  document.getElementById('tf-cancel').addEventListener('click', clearForm);

  function filtered(){
    const q = document.getElementById('trackerSearch').value.trim().toLowerCase();
    const sevF = document.getElementById('trackerSeverityFilter').value;
    const statF = document.getElementById('trackerStatusFilter').value;
    return findings.filter(function(f){
      if (sevF && f.severity !== sevF) return false;
      if (statF && f.status !== statF) return false;
      if (q) {
        const hay = [f.system, f.finding, f.notes].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function badgeClass(prefix, val){ return 'badge badge-' + val.toLowerCase().replace(/\s+/g,'-').replace('accepted-risk','accepted'); }

  function renderList(){
    const list = document.getElementById('trackerList');
    const items = filtered();
    document.getElementById('trackerCount').textContent = '(' + findings.length + ' total)';
    if (!items.length) {
      list.innerHTML = '<div class="empty-note">' + (findings.length === 0 ? 'No findings logged yet. Add the first one above.' : 'No findings match this search.') + '</div>';
      return;
    }
    list.innerHTML = items.map(function(f){
      return '<li class="tracker-row" data-id="' + f.id + '">' +
        '<div class="tracker-date">' + esc(f.date) + '</div>' +
        '<div class="tracker-main">' +
          '<div class="tracker-top">' +
            '<span class="tracker-title">' + esc(f.system) + '</span>' +
            '<span class="' + badgeClass('sev', f.severity) + '">' + esc(f.severity) + '</span>' +
            '<span class="' + badgeClass('stat', f.status) + '">' + esc(f.status) + '</span>' +
          '</div>' +
          '<div class="tracker-desc">' + esc(f.finding) + '</div>' +
          (f.notes ? '<div class="tracker-desc">' + esc(f.notes) + '</div>' : '') +
        '</div>' +
        '<div class="tracker-actions">' +
          '<button class="btn-link-text" data-edit="' + f.id + '">Edit</button>' +
          '<button class="btn-danger-text" data-del="' + f.id + '">Delete</button>' +
        '</div>' +
      '</li>';
    }).join('');

    list.querySelectorAll('[data-edit]').forEach(function(btn){ btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); }); });
    list.querySelectorAll('[data-del]').forEach(function(btn){
      btn.addEventListener('click', function(){
        const id = btn.getAttribute('data-del');
        if (!confirm('Delete this finding? This can\'t be undone.')) return;
        findings = findings.filter(function(x){ return x.id !== id; });
        save(findings);
        if (editingId === id) clearForm();
        renderList();
      });
    });
  }

  document.getElementById('trackerSearch').addEventListener('input', renderList);
  document.getElementById('trackerSeverityFilter').addEventListener('change', renderList);
  document.getElementById('trackerStatusFilter').addEventListener('change', renderList);

  renderList();
})();
` + '<' + '/script>\n</body>\n</html>\n';

  // srcdoc (not blob: URLs) keeps each tool page on the same origin as the
  // parent when opened from file://, so localStorage/sessionStorage inside
  // the iframes work reliably instead of throwing SecurityError.
  const QUARANTINE_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Quarantine Triage Toolkit</title>\n<style>:root{--accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');\n\n:root{\n  --bg:#14171c;\n  --panel:#1b1f27;\n  --panel-alt:#e4f5f9;\n  --border:#2b303b;\n  --text:#e7e9ee;\n  --muted:#9aa1ad;\n  --accent:#d9333f;\n  --accent-soft:rgba(21,70,224,.10);\n  --safe:#17744a;\n  --safe-soft:#ddf5e6;\n  --warn:#7a5200;\n  --warn-soft:#fff1cc;\n  --danger:#b42318;\n  --danger-soft:#fde0e0;\n  --mono:'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;\n  --sans:'Inter', system-ui, -apple-system, sans-serif;\n}\n*{box-sizing:border-box;}\nbody{\n  margin:0;\n  background:var(--bg);\n  color:var(--text);\n  font-family:var(--sans);\n  font-size:14px;\n  line-height:1.5;\n}\n.app{max-width:960px;margin:0 auto;padding:24px 20px 60px;}\n\n.masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border);padding-bottom:16px;margin-bottom:16px;flex-wrap:wrap;gap:8px;}\n.brand-block{display:flex;align-items:center;gap:16px;}\n.brand-logo{height:40px;width:auto;display:block;}\n.brand-divider{width:1px;height:28px;background:var(--border);}\n.brand-text{display:flex;flex-direction:column;gap:1px;}\n.brand-text .co-name{font-family:var(--mono);font-size:14px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n.masthead h1{font-family:var(--mono);font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--muted);}\n.masthead h1 span{color:var(--accent);}\n.masthead .tag{font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:0.08em;text-transform:uppercase;}\n.masthead-sub{color:var(--muted);font-size:12.5px;margin:2px 0 20px;}\n\n.tabs{display:flex;gap:2px;border-bottom:1px solid var(--border);margin-bottom:20px;}\n.tab{\n  font-family:var(--mono);\n  font-size:12.5px;\n  padding:10px 14px;\n  color:var(--muted);\n  cursor:pointer;\n  border-bottom:2px solid transparent;\n  user-select:none;\n}\n.tab:hover{color:var(--text);}\n.tab.active{color:var(--accent);border-bottom-color:var(--accent);}\n\n.panel{display:none;}\n.panel.active{display:block;}\n\n.card{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:18px;margin-bottom:16px;}\n.card h2{font-size:13px;margin:0 0 12px;font-weight:600;color:var(--text);}\n.card h2 .n{font-family:var(--mono);color:var(--muted);margin-right:8px;}\nlabel.field-label{display:block;font-size:11.5px;color:var(--muted);margin-bottom:6px;font-family:var(--mono);text-transform:uppercase;letter-spacing:0.04em;}\n\ntextarea, input[type=text], select{\n  width:100%;\n  background:var(--panel-alt);\n  border:1px solid var(--border);\n  color:var(--text);\n  border-radius:7px;\n  padding:10px 12px;\n  font-family:var(--mono);\n  font-size:12.5px;\n  resize:vertical;\n}\ntextarea:focus, input:focus, select:focus{outline:none;border-color:var(--accent);}\ntextarea{min-height:220px;}\n\n.btn{\n  font-family:var(--sans);\n  font-weight:600;\n  font-size:13px;\n  background:var(--accent);\n  color:#ffffff;\n  border:none;\n  border-radius:7px;\n  padding:9px 16px;\n  cursor:pointer;\n}\n.btn:hover{filter:brightness(1.08);}\n.btn.secondary{background:var(--panel-alt);color:var(--text);border:1px solid var(--border);}\n.btn.danger-outline{background:transparent;color:var(--danger);border:1px solid var(--danger);}\n.btn:disabled{opacity:0.5;cursor:not-allowed;}\n.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}\n\n.badge{display:inline-flex;align-items:center;gap:5px;font-family:var(--mono);font-size:11.5px;padding:3px 9px;border-radius:20px;font-weight:600;}\n.badge.safe{background:var(--safe-soft);color:var(--safe);}\n.badge.warn{background:var(--warn-soft);color:var(--warn);}\n.badge.danger{background:var(--danger-soft);color:var(--danger);}\n.badge.neutral{background:var(--panel-alt);color:var(--muted);}\n\n.kv{display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n.kv .k{color:var(--muted);font-family:var(--mono);font-size:11.5px;}\n.kv .v{font-family:var(--mono);word-break:break-all;}\n\n.gauge-wrap{margin:14px 0 4px;}\n.gauge-track{position:relative;height:10px;border-radius:6px;background:linear-gradient(90deg, var(--safe) 0 25%, var(--warn) 25% 55%, var(--danger) 55% 100%);opacity:0.85;}\n.gauge-marker{position:absolute;top:-5px;width:2px;height:20px;background:#06131b;box-shadow:0 0 6px rgba(255,255,255,0.6);}\n.gauge-labels{display:flex;justify-content:space-between;font-family:var(--mono);font-size:10.5px;color:var(--muted);margin-top:6px;}\n.score-readout{font-family:var(--mono);font-size:28px;font-weight:700;margin-right:10px;}\n\n.ioc-list{background:var(--panel-alt);border:1px solid var(--border);border-radius:7px;padding:10px 12px;font-family:var(--mono);font-size:12px;max-height:200px;overflow:auto;white-space:pre-wrap;word-break:break-all;}\n.section-title{font-family:var(--mono);font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 8px;}\n.section-title:first-child{margin-top:0;}\n\n.qrow{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--border);}\n.qrow:last-child{border-bottom:none;}\n.qrow .qtext{font-size:13px;max-width:70%;}\n.qrow .qhint{color:var(--muted);font-size:11.5px;margin-top:2px;}\n.toggle-group{display:flex;gap:6px;flex-shrink:0;}\n.toggle{font-family:var(--mono);font-size:11.5px;padding:6px 12px;border-radius:6px;border:1px solid var(--border);background:var(--panel-alt);color:var(--muted);cursor:pointer;}\n.toggle.yes.on{background:var(--danger-soft);color:var(--danger);border-color:var(--danger);}\n.toggle.no.on{background:var(--safe-soft);color:var(--safe);border-color:var(--safe);}\n\n.recommend-banner{border-radius:9px;padding:16px;margin-bottom:16px;border:1px solid var(--border);}\n.recommend-banner.safe{background:var(--safe-soft);border-color:var(--safe);}\n.recommend-banner.warn{background:var(--warn-soft);border-color:var(--warn);}\n.recommend-banner.danger{background:var(--danger-soft);border-color:var(--danger);}\n.recommend-banner .verdict{font-family:var(--mono);font-weight:700;font-size:15px;margin-bottom:3px;}\n.recommend-banner .action{font-size:12.5px;color:var(--text);}\n\ntable{width:100%;border-collapse:collapse;font-size:12px;}\nth{text-align:left;font-family:var(--mono);font-size:10.5px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--border);}\ntd{padding:8px;border-bottom:1px solid var(--border);vertical-align:top;}\ntr:last-child td{border-bottom:none;}\n.empty-state{color:var(--muted);font-size:12.5px;text-align:center;padding:24px 0;}\n.note{color:var(--muted);font-size:11.5px;margin-top:10px;line-height:1.5;}\n.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}\n@media(max-width:600px){.grid2{grid-template-columns:1fr;}}\n.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-alt);border:1px solid var(--accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:var(--mono);opacity:0;pointer-events:none;transition:opacity 0.2s;}\n.toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"app\">\n\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Quarantine <span>Triage</span> Toolkit</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Defender for O365</div>\n  </div>\n  <p class=\"masthead-sub\">Header/IOC parsing, a weighted triage checklist, and a case log \u2014 for working the quarantine queue faster. Heuristics only; always apply your own judgment before releasing or blocking.</p>\n\n  <div class=\"tabs\">\n    <div class=\"tab active\" data-tab=\"analyzer\">01 \u00b7 analyzer</div>\n    <div class=\"tab\" data-tab=\"triage\">02 \u00b7 triage</div>\n    <div class=\"tab\" data-tab=\"log\">03 \u00b7 case_log</div>\n  </div>\n\n  <!-- ================= ANALYZER ================= -->\n  <div class=\"panel active\" id=\"panel-analyzer\">\n    <div class=\"card\">\n      <h2><span class=\"n\">&gt;</span>Paste raw message source</h2>\n      <label class=\"field-label\">Full headers + body, or the raw .eml text (copy from Defender's \"Download email\" / message trace view)</label>\n      <textarea id=\"rawInput\" placeholder=\"From: ...&#10;Reply-To: ...&#10;Return-Path: ...&#10;Authentication-Results: spf=fail ... dkim=pass ... dmarc=fail ...&#10;Received: ...&#10;&#10;(body / links here)\"></textarea>\n      <div class=\"row\" style=\"margin-top:12px;\">\n        <button class=\"btn\" onclick=\"analyzeEmail()\">Analyze</button>\n        <button class=\"btn secondary\" onclick=\"document.getElementById('rawInput').value='';document.getElementById('resultsWrap').style.display='none';\">Clear</button>\n      </div>\n    </div>\n\n    <div id=\"resultsWrap\" style=\"display:none;\">\n      <div class=\"card\">\n        <h2><span class=\"n\">&gt;</span>Threat score</h2>\n        <div class=\"row\" style=\"align-items:flex-end;\">\n          <span class=\"score-readout\" id=\"scoreReadout\">0</span>\n          <span class=\"badge\" id=\"scoreBadge\">\u2014</span>\n        </div>\n        <div class=\"gauge-wrap\">\n          <div class=\"gauge-track\"><div class=\"gauge-marker\" id=\"gaugeMarker\" style=\"left:0%\"></div></div>\n          <div class=\"gauge-labels\"><span>0 \u00b7 low</span><span>25 \u00b7 medium</span><span>55 \u00b7 high</span><span>100</span></div>\n        </div>\n        <div class=\"note\" id=\"scoreFactors\"></div>\n      </div>\n\n      <div class=\"card\">\n        <h2><span class=\"n\">&gt;</span>Sender identity</h2>\n        <div class=\"kv\"><span class=\"k\">From</span><span class=\"v\" id=\"kvFrom\">\u2014</span></div>\n        <div class=\"kv\"><span class=\"k\">Reply-To</span><span class=\"v\" id=\"kvReplyTo\">\u2014</span></div>\n        <div class=\"kv\"><span class=\"k\">Return-Path</span><span class=\"v\" id=\"kvReturnPath\">\u2014</span></div>\n        <div class=\"kv\"><span class=\"k\">Subject</span><span class=\"v\" id=\"kvSubject\">\u2014</span></div>\n        <div class=\"kv\"><span class=\"k\">Domain match</span><span class=\"v\" id=\"kvDomainMatch\">\u2014</span></div>\n      </div>\n\n      <div class=\"card\">\n        <h2><span class=\"n\">&gt;</span>Authentication</h2>\n        <div class=\"row\" id=\"authBadges\"></div>\n      </div>\n\n      <div class=\"card\">\n        <h2><span class=\"n\">&gt;</span>Extracted indicators <span class=\"badge neutral\" style=\"margin-left:6px;\">defanged</span></h2>\n        <div class=\"section-title\">URLs (<span id=\"countUrls\">0</span>)</div>\n        <div class=\"ioc-list\" id=\"listUrls\">\u2014</div>\n        <div class=\"section-title\">Domains (<span id=\"countDomains\">0</span>)</div>\n        <div class=\"ioc-list\" id=\"listDomains\">\u2014</div>\n        <div class=\"section-title\">IP addresses (<span id=\"countIps\">0</span>)</div>\n        <div class=\"ioc-list\" id=\"listIps\">\u2014</div>\n        <div class=\"row\" style=\"margin-top:12px;\">\n          <button class=\"btn secondary\" onclick=\"copyIOCs()\">Copy full IOC list</button>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- ================= TRIAGE ================= -->\n  <div class=\"panel\" id=\"panel-triage\">\n    <div class=\"card\">\n      <h2><span class=\"n\">&gt;</span>Weighted triage checklist</h2>\n      <p class=\"note\" style=\"margin-top:0;margin-bottom:8px;\">Answer based on this specific message. The recommendation updates as you go \u2014 it's a starting point, not a final call.</p>\n      <div id=\"triageQuestions\"></div>\n    </div>\n    <div id=\"triageResultWrap\"></div>\n    <div class=\"card\">\n      <h2><span class=\"n\">&gt;</span>Reference: when to escalate</h2>\n      <p class=\"note\" style=\"margin-bottom:6px;\">Escalate to IR / security team rather than releasing when any of these are true, regardless of the score above:</p>\n      <p class=\"note\" style=\"margin:0;\">\n        \u00b7 Auth fully fails (SPF+DKIM+DMARC) on a message impersonating an internal exec or finance contact.<br>\n        \u00b7 Attachment or link matches a known-bad hash/domain in your threat intel feed.<br>\n        \u00b7 Multiple users report the same sender/subject in a short window (likely a campaign, not one-off spam).<br>\n        \u00b7 The message references an active internal process (payroll, wire approval, credential reset) with off-domain reply routing.<br>\n        \u00b7 You're not confident either way \u2014 a second reviewer is cheaper than a release you have to claw back.\n      </p>\n    </div>\n  </div>\n\n  <!-- ================= CASE LOG ================= -->\n  <div class=\"panel\" id=\"panel-log\">\n    <div class=\"card\">\n      <h2><span class=\"n\">&gt;</span>Log a case</h2>\n      <div class=\"grid2\">\n        <div>\n          <label class=\"field-label\">Sender / domain</label>\n          <input type=\"text\" id=\"logSender\" placeholder=\"billing@vendor-portal.co\">\n        </div>\n        <div>\n          <label class=\"field-label\">Subject</label>\n          <input type=\"text\" id=\"logSubject\" placeholder=\"Invoice #4471 overdue\">\n        </div>\n      </div>\n      <div class=\"grid2\" style=\"margin-top:10px;\">\n        <div>\n          <label class=\"field-label\">Verdict</label>\n          <select id=\"logVerdict\">\n            <option value=\"release\">Release \u2014 benign</option>\n            <option value=\"release_educate\">Release \u2014 educate user</option>\n            <option value=\"keep\">Keep quarantined</option>\n            <option value=\"block\">Block sender/domain</option>\n            <option value=\"escalate\">Escalated to IR</option>\n          </select>\n        </div>\n        <div>\n          <label class=\"field-label\">Threat score (optional)</label>\n          <input type=\"text\" id=\"logScore\" placeholder=\"e.g. 62\">\n        </div>\n      </div>\n      <div style=\"margin-top:10px;\">\n        <label class=\"field-label\">Notes</label>\n        <input type=\"text\" id=\"logNotes\" placeholder=\"Reason, IOC references, ticket #...\">\n      </div>\n      <div class=\"row\" style=\"margin-top:12px;\">\n        <button class=\"btn\" onclick=\"addCase()\">Add to log</button>\n      </div>\n    </div>\n\n    <div class=\"card\">\n      <h2><span class=\"n\">&gt;</span>Case history</h2>\n      <div id=\"logTableWrap\"><div class=\"empty-state\">Loading\u2026</div></div>\n      <div class=\"row\" style=\"margin-top:12px;\">\n        <button class=\"btn secondary\" onclick=\"exportCSV()\">Export CSV</button>\n        <button class=\"btn danger-outline\" onclick=\"clearLog()\">Clear all</button>\n      </div>\n      <p class=\"note\">Stored locally in this browser (like the rest of this dashboard) \u2014 not shared with anyone else, and won't sync across devices. Use \"Backup Data\" in the top bar to export everything, including this log.</p>\n    </div>\n  </div>\n\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n\n<script>\n// ---------- tab switching ----------\ndocument.querySelectorAll('.tab').forEach(t=>{\n  t.addEventListener('click', ()=>{\n    document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));\n    document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));\n    t.classList.add('active');\n    document.getElementById('panel-'+t.dataset.tab).classList.add('active');\n  });\n});\n\nfunction showToast(msg){\n  const el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  setTimeout(()=>el.classList.remove('show'), 1800);\n}\n\n// ================= ANALYZER =================\nconst SUSPICIOUS_TLDS = ['zip','xyz','top','click','work','country','gq','tk','men','review','loan','win','support'];\nconst URGENCY_WORDS = ['urgent','verify your account','suspended','password will expire','act now','immediately','wire transfer','gift card','confirm your identity','final notice','invoice overdue','click here'];\nconst PUBLIC_WEBMAIL = ['gmail.com','yahoo.com','outlook.com','hotmail.com','aol.com','icloud.com','mail.com','protonmail.com'];\n\nfunction getHeader(text, name){\n  const re = new RegExp('^'+name+':\\\\s*(.+)$', 'im');\n  const m = text.match(re);\n  return m ? m[1].trim() : '';\n}\nfunction extractDomain(addr){\n  const m = addr.match(/@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})/);\n  return m ? m[1].toLowerCase() : '';\n}\nfunction defangUrl(url){\n  return url.replace(/^http/i,'hxxp').replace(/\\./g,'[.]');\n}\nfunction defangDomain(d){ return d.replace(/\\./g,'[.]'); }\nfunction defangIp(ip){ return ip.replace(/\\./g,'[.]'); }\n\nfunction analyzeEmail(){\n  const raw = document.getElementById('rawInput').value;\n  if(!raw.trim()){ showToast('Paste a message first'); return; }\n\n  const from = getHeader(raw,'From');\n  const replyTo = getHeader(raw,'Reply-To');\n  const returnPath = getHeader(raw,'Return-Path');\n  const subject = getHeader(raw,'Subject');\n  const authResults = getHeader(raw,'Authentication-Results') || raw.match(/Authentication-Results:[\\s\\S]*?(?=\\n[A-Z][\\w-]*:|\\n\\n)/i)?.[0] || '';\n\n  const fromDomain = extractDomain(from);\n  const replyDomain = extractDomain(replyTo);\n  const returnDomain = extractDomain(returnPath);\n\n  let score = 0;\n  const factors = [];\n\n  function authStatus(mech){\n    const re = new RegExp(mech+'\\\\s*=\\\\s*(\\\\w+)', 'i');\n    const m = authResults.match(re);\n    return m ? m[1].toLowerCase() : 'unknown';\n  }\n  const spf = authStatus('spf');\n  const dkim = authStatus('dkim');\n  const dmarc = authStatus('dmarc');\n  if(spf === 'fail'){ score += 30; factors.push('SPF fail (+30)'); }\n  if(dkim === 'fail'){ score += 30; factors.push('DKIM fail (+30)'); }\n  if(dmarc === 'fail'){ score += 20; factors.push('DMARC fail (+20)'); }\n\n  let domainMatch = 'n/a';\n  if(fromDomain && replyDomain){\n    if(fromDomain !== replyDomain){\n      score += 15; factors.push('Reply-To domain differs from From (+15)');\n      domainMatch = `mismatch (${fromDomain} vs ${replyDomain})`;\n    } else {\n      domainMatch = 'match';\n    }\n  } else if(fromDomain){\n    domainMatch = 'no Reply-To present';\n  }\n\n  if(fromDomain && PUBLIC_WEBMAIL.includes(fromDomain)){\n    score += 5; factors.push('Sender uses public webmail domain (+5)');\n  }\n\n  const subjectLower = (subject||'').toLowerCase();\n  let urgencyHits = 0;\n  URGENCY_WORDS.forEach(w=>{ if(subjectLower.includes(w) || raw.toLowerCase().includes(w)) urgencyHits++; });\n  if(urgencyHits > 0){\n    const add = Math.min(urgencyHits*10, 20);\n    score += add; factors.push(`Urgency/pressure language x${urgencyHits} (+${add})`);\n  }\n\n  // URLs / domains / IPs\n  const urlMatches = [...new Set((raw.match(/https?:\\/\\/[^\\s\"'<>\\)\\]]+/g) || []))];\n  const ipMatches = [...new Set((raw.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g) || []))];\n  const domainSet = new Set();\n  urlMatches.forEach(u=>{\n    const m = u.match(/^https?:\\/\\/([^\\/\\s:]+)/i);\n    if(m) domainSet.add(m[1].toLowerCase());\n  });\n  const domainMatches = [...domainSet];\n\n  if(urlMatches.length > 3){\n    const add = Math.min((urlMatches.length-3)*5, 15);\n    score += add; factors.push(`${urlMatches.length} links present (+${add})`);\n  }\n  const ipUrlCount = urlMatches.filter(u=>/^https?:\\/\\/\\d{1,3}(\\.\\d{1,3}){3}/.test(u)).length;\n  if(ipUrlCount > 0){ score += 15; factors.push('Link uses raw IP instead of domain (+15)'); }\n\n  let tldHit = false;\n  domainMatches.forEach(d=>{\n    const tld = d.split('.').pop();\n    if(SUSPICIOUS_TLDS.includes(tld)) tldHit = true;\n  });\n  if(tldHit){ score += 10; factors.push('Link domain uses high-abuse TLD (+10)'); }\n\n  score = Math.min(score, 100);\n\n  // render\n  document.getElementById('resultsWrap').style.display = 'block';\n  document.getElementById('kvFrom').textContent = from || '\u2014';\n  document.getElementById('kvReplyTo').textContent = replyTo || '(none)';\n  document.getElementById('kvReturnPath').textContent = returnPath || '(none)';\n  document.getElementById('kvSubject').textContent = subject || '\u2014';\n  document.getElementById('kvDomainMatch').textContent = domainMatch;\n\n  const scoreReadout = document.getElementById('scoreReadout');\n  scoreReadout.textContent = score;\n  const badge = document.getElementById('scoreBadge');\n  let level;\n  if(score < 25){ level='safe'; badge.textContent='LOW'; }\n  else if(score < 55){ level='warn'; badge.textContent='MEDIUM'; }\n  else { level='danger'; badge.textContent='HIGH'; }\n  badge.className = 'badge ' + level;\n  scoreReadout.style.color = level==='safe' ? 'var(--safe)' : level==='warn' ? 'var(--warn)' : 'var(--danger)';\n  document.getElementById('gaugeMarker').style.left = score + '%';\n  document.getElementById('scoreFactors').innerHTML = factors.length ? ('Contributing factors: ' + factors.join(' \u00b7 ')) : 'No risk factors detected from parsed headers/content.';\n\n  const authWrap = document.getElementById('authBadges');\n  authWrap.innerHTML = '';\n  [['SPF',spf],['DKIM',dkim],['DMARC',dmarc]].forEach(([label,val])=>{\n    const cls = val==='pass' ? 'safe' : (val==='fail' ? 'danger' : 'neutral');\n    authWrap.innerHTML += `<span class=\"badge ${cls}\">${label}: ${val}</span>`;\n  });\n\n  document.getElementById('countUrls').textContent = urlMatches.length;\n  document.getElementById('listUrls').textContent = urlMatches.length ? urlMatches.map(defangUrl).join('\\n') : '(none found)';\n  document.getElementById('countDomains').textContent = domainMatches.length;\n  document.getElementById('listDomains').textContent = domainMatches.length ? domainMatches.map(defangDomain).join('\\n') : '(none found)';\n  document.getElementById('countIps').textContent = ipMatches.length;\n  document.getElementById('listIps').textContent = ipMatches.length ? ipMatches.map(defangIp).join('\\n') : '(none found)';\n\n  window._lastIOCs = {urlMatches, domainMatches, ipMatches, from, subject, score};\n}\n\nfunction copyIOCs(){\n  if(!window._lastIOCs){ showToast('Run analyze first'); return; }\n  const d = window._lastIOCs;\n  let out = `Quarantine IOC summary\\nFrom: ${d.from}\\nSubject: ${d.subject}\\nThreat score: ${d.score}\\n\\nURLs:\\n`;\n  out += d.urlMatches.map(defangUrl).join('\\n') || '(none)';\n  out += '\\n\\nDomains:\\n' + (d.domainMatches.map(defangDomain).join('\\n') || '(none)');\n  out += '\\n\\nIPs:\\n' + (d.ipMatches.map(defangIp).join('\\n') || '(none)');\n  navigator.clipboard.writeText(out).then(()=>showToast('IOC list copied')).catch(()=>showToast('Copy failed \u2014 select manually'));\n}\n\n// ================= TRIAGE CHECKLIST =================\nconst TRIAGE_QUESTIONS = [\n  {id:'q1', text:'Sender domain is unexpected / not a known partner', hint:'First-time sender or unfamiliar domain for this recipient', weight:15},\n  {id:'q2', text:'SPF, DKIM, or DMARC failed', hint:'Check the Authenticity/Authentication-Results header', weight:20},\n  {id:'q3', text:'Reply-To or Return-Path differs from From domain', hint:'Common in spoofed/BEC-style messages', weight:15},\n  {id:'q4', text:'Links resolve to a domain unrelated to the claimed sender', hint:'Hover/inspect before clicking \u2014 never click directly', weight:15},\n  {id:'q5', text:'Attachment has an unusual or risky extension', hint:'.exe, .js, .vbs, .iso, .html impersonating a login page, etc.', weight:15},\n  {id:'q6', text:'Message uses urgency or financial pressure language', hint:'\"act now\", wire transfer, gift cards, account suspension', weight:10},\n  {id:'q7', text:'Recipient does not recall expecting this email', hint:'Ask the user, if reported by them', weight:5},\n  {id:'q8', text:'Sender/domain has no history in your org (never seen before)', hint:'Check message trace / prior mail flow', weight:5},\n];\n\nfunction renderTriage(){\n  const wrap = document.getElementById('triageQuestions');\n  wrap.innerHTML = '';\n  TRIAGE_QUESTIONS.forEach(q=>{\n    wrap.innerHTML += `\n      <div class=\"qrow\">\n        <div>\n          <div class=\"qtext\">${q.text}</div>\n          <div class=\"qhint\">${q.hint}</div>\n        </div>\n        <div class=\"toggle-group\" data-q=\"${q.id}\">\n          <div class=\"toggle yes\" onclick=\"setAnswer('${q.id}', true, this)\">Yes</div>\n          <div class=\"toggle no\" onclick=\"setAnswer('${q.id}', false, this)\">No</div>\n        </div>\n      </div>`;\n  });\n  updateTriageResult();\n}\nconst triageAnswers = {};\nfunction setAnswer(id, val, el){\n  triageAnswers[id] = val;\n  const group = el.parentElement;\n  group.querySelectorAll('.toggle').forEach(t=>t.classList.remove('on'));\n  el.classList.add('on');\n  updateTriageResult();\n}\nfunction updateTriageResult(){\n  let score = 0;\n  let answered = 0;\n  TRIAGE_QUESTIONS.forEach(q=>{\n    if(triageAnswers[q.id] === true){ score += q.weight; }\n    if(triageAnswers[q.id] !== undefined) answered++;\n  });\n  const wrap = document.getElementById('triageResultWrap');\n  if(answered === 0){ wrap.innerHTML=''; return; }\n  let level, verdict, action;\n  if(score < 20){ level='safe'; verdict='Likely benign'; action='Candidate for release. Spot-check sender history before releasing.'; }\n  else if(score < 45){ level='warn'; verdict='Suspicious \u2014 investigate further'; action='Do not release yet. Check headers in the Analyzer tab and confirm with the recipient if needed.'; }\n  else { level='danger'; verdict='Likely malicious'; action='Keep quarantined. Consider blocking the sender/domain and escalating to IR if multiple users are affected.'; }\n  wrap.innerHTML = `\n    <div class=\"recommend-banner ${level}\">\n      <div class=\"verdict\">${verdict} \u2014 weighted score ${score}</div>\n      <div class=\"action\">${action}</div>\n    </div>`;\n}\nrenderTriage();\n\n// ================= CASE LOG (persistent) =================\nconst LOG_KEY = 'msp-dashboard-quarantine-case-log-v1';\nlet caseLog = [];\n\nfunction loadLog(){\n  try{\n    const raw = localStorage.getItem(LOG_KEY);\n    caseLog = raw ? JSON.parse(raw) : [];\n  }catch(e){\n    caseLog = [];\n  }\n  renderLog();\n}\nfunction saveLog(){\n  try{\n    localStorage.setItem(LOG_KEY, JSON.stringify(caseLog));\n  }catch(e){\n    showToast('Save failed \u2014 storage error');\n  }\n}\nfunction renderLog(){\n  const wrap = document.getElementById('logTableWrap');\n  if(!caseLog.length){\n    wrap.innerHTML = '<div class=\"empty-state\">No cases logged yet. Add your first one above.</div>';\n    return;\n  }\n  const verdictLabel = {release:'Release',release_educate:'Release+Educate',keep:'Keep quarantined',block:'Blocked',escalate:'Escalated'};\n  const verdictClass = {release:'safe',release_educate:'safe',keep:'warn',block:'danger',escalate:'danger'};\n  let rows = caseLog.slice().reverse().map(c=>`\n    <tr>\n      <td>${c.date}</td>\n      <td>${c.sender}</td>\n      <td>${c.subject}</td>\n      <td><span class=\"badge ${verdictClass[c.verdict]||'neutral'}\">${verdictLabel[c.verdict]||c.verdict}</span></td>\n      <td>${c.score||'\u2014'}</td>\n      <td>${c.notes||''}</td>\n      <td><span style=\"cursor:pointer;color:var(--danger);\" onclick=\"deleteCase('${c.id}')\">\u2715</span></td>\n    </tr>`).join('');\n  wrap.innerHTML = `\n    <table>\n      <thead><tr><th>Date</th><th>Sender</th><th>Subject</th><th>Verdict</th><th>Score</th><th>Notes</th><th></th></tr></thead>\n      <tbody>${rows}</tbody>\n    </table>`;\n}\nfunction addCase(){\n  const sender = document.getElementById('logSender').value.trim();\n  const subject = document.getElementById('logSubject').value.trim();\n  const verdict = document.getElementById('logVerdict').value;\n  const score = document.getElementById('logScore').value.trim();\n  const notes = document.getElementById('logNotes').value.trim();\n  if(!sender && !subject){ showToast('Add a sender or subject first'); return; }\n  caseLog.push({\n    id: 'c'+Date.now(),\n    date: new Date().toISOString().slice(0,10),\n    sender, subject, verdict, score, notes\n  });\n  saveLog();\n  renderLog();\n  document.getElementById('logSender').value='';\n  document.getElementById('logSubject').value='';\n  document.getElementById('logScore').value='';\n  document.getElementById('logNotes').value='';\n  showToast('Case logged');\n}\nfunction deleteCase(id){\n  caseLog = caseLog.filter(c=>c.id!==id);\n  saveLog();\n  renderLog();\n}\nfunction clearLog(){\n  if(!confirm('Clear the entire case log? This cannot be undone.')) return;\n  caseLog = [];\n  saveLog();\n  renderLog();\n}\nfunction exportCSV(){\n  if(!caseLog.length){ showToast('Nothing to export'); return; }\n  const header = ['date','sender','subject','verdict','score','notes'];\n  const rows = caseLog.map(c=>header.map(h=>`\"${(c[h]||'').toString().replace(/\"/g,'\"\"')}\"`).join(','));\n  const csv = [header.join(','), ...rows].join('\\n');\n  const blob = new Blob([csv], {type:'text/csv'});\n  const url = URL.createObjectURL(blob);\n  const a = document.createElement('a');\n  a.href = url; a.download = 'quarantine-case-log.csv';\n  document.body.appendChild(a); a.click(); document.body.removeChild(a);\n  URL.revokeObjectURL(url);\n}\nloadLog();\n<\/script>\n</body>\n</html>\n";
  const TICKET_TRIAGE_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Ticket Triage</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:960px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Ticket <span>Triage</span></h1>\n      </div>\n    </div>\n    <div class=\"tag\">Priority queue</div>\n  </div>\n  <div class=\"card\">\n    <h2>Weighted priority checklist</h2>\n    <p class=\"hint\" style=\"margin-top:0;margin-bottom:10px;\">Answer based on this specific ticket. The recommendation updates as you go.</p>\n    <div id=\"triageQuestions\"></div>\n  </div>\n  <div id=\"triageResultWrap\"></div>\n\n  <div class=\"card\">\n    <h2>Priority reference</h2>\n    <table>\n      <thead><tr><th>Priority</th><th>Typical response SLA</th><th>Typical resolve SLA</th></tr></thead>\n      <tbody>\n        <tr><td><span class=\"badge badge-bad\">P1 - Critical</span></td><td>15 min</td><td>4 hours</td></tr>\n        <tr><td><span class=\"badge badge-warn\">P2 - High</span></td><td>1 hour</td><td>1 business day</td></tr>\n        <tr><td><span class=\"badge badge-dim\">P3 - Normal</span></td><td>4 hours</td><td>3 business days</td></tr>\n        <tr><td><span class=\"badge badge-ok\">P4 - Low</span></td><td>1 business day</td><td>Best effort</td></tr>\n      </tbody>\n    </table>\n  </div>\n\n  <div class=\"card\">\n    <h2>Log to queue</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Ticket # / ref</label><input type=\"text\" id=\"qf-ref\" placeholder=\"e.g. #4821\"></div>\n      <div class=\"field\"><label>Summary</label><input type=\"text\" id=\"qf-summary\" placeholder=\"e.g. Printer offline, 3rd floor\"></div>\n      <div class=\"field\"><label>Requester</label><input type=\"text\" id=\"qf-requester\" placeholder=\"e.g. Jordan Alvarez\"></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"qf-save\">Add to queue</button>\n    </div>\n    <div class=\"hint\">Uses the current checklist score above. Answer the checklist first, then log the ticket.</div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Queue <span id=\"qCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <ul class=\"row-list\" id=\"queueList\"></ul>\n    <div class=\"btn-row\">\n      <button class=\"btn-danger-text\" id=\"clearQueueBtn\">Clear queue</button>\n    </div>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-ticket-queue-v1';\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nvar TRIAGE_QUESTIONS = [\n  {id:'q1', text:'A VIP or executive is affected', hint:'Owner, C-level, or otherwise high-visibility user', weight:15},\n  {id:'q2', text:'Multiple users or an entire site is affected', hint:'Not just one person - check for a pattern', weight:20},\n  {id:'q3', text:'Revenue-generating or safety-critical system is down', hint:'POS, production line, phones, core LOB app', weight:20},\n  {id:'q4', text:'No workaround exists', hint:'User is fully blocked, not just inconvenienced', weight:15},\n  {id:'q5', text:'Security-related (breach, malware, unauthorized access)', hint:'Route to cybersecurity process if severe', weight:15},\n  {id:'q6', text:'SLA clock is close to breach or already breached', hint:'Check contract terms for this client', weight:10},\n  {id:'q7', text:'Issue is recurring / a known pattern', hint:'Third+ time this has come up recently', weight:5},\n];\n\nfunction renderTriage(){\n  var wrap = document.getElementById('triageQuestions');\n  wrap.innerHTML = '';\n  TRIAGE_QUESTIONS.forEach(function(q){\n    wrap.innerHTML += '<div class=\"row-item\" style=\"align-items:center;\">' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\" style=\"font-size:13px;font-weight:400;\">' + esc(q.text) + '</div>' +\n        '<div class=\"row-sub\" style=\"font-family:inherit;color:var(--text-faint);\">' + esc(q.hint) + '</div>' +\n      '</div>' +\n      '<div class=\"btn-row\" data-q=\"' + q.id + '\" style=\"margin:0;\">' +\n        '<button data-yes=\"' + q.id + '\" style=\"padding:6px 12px;\">Yes</button>' +\n        '<button data-no=\"' + q.id + '\" style=\"padding:6px 12px;\">No</button>' +\n      '</div>' +\n    '</div>';\n  });\n  wrap.querySelectorAll('[data-yes]').forEach(function(btn){\n    btn.addEventListener('click', function(){ setAnswer(btn.getAttribute('data-yes'), true, btn); });\n  });\n  wrap.querySelectorAll('[data-no]').forEach(function(btn){\n    btn.addEventListener('click', function(){ setAnswer(btn.getAttribute('data-no'), false, btn); });\n  });\n  updateTriageResult();\n}\nvar triageAnswers = {};\nfunction setAnswer(id, val, el){\n  triageAnswers[id] = val;\n  var group = el.closest('[data-q]');\n  group.querySelectorAll('button').forEach(function(b){ b.style.background=''; b.style.borderColor=''; b.style.color=''; });\n  if (val) { el.style.background = 'var(--brand-accent)'; el.style.borderColor = 'var(--brand-accent)'; el.style.color = '#fff'; }\n  else { el.style.background = 'var(--ok)'; el.style.borderColor = 'var(--ok)'; el.style.color = '#ffffff'; }\n  updateTriageResult();\n}\nfunction currentScore(){\n  var score = 0;\n  TRIAGE_QUESTIONS.forEach(function(q){ if (triageAnswers[q.id] === true) score += q.weight; });\n  return score;\n}\nfunction priorityOf(score){\n  if (score >= 55) return {level:'P1', badge:'badge-bad', label:'P1 - Critical', action:'Respond immediately. Page on-call if after hours. Escalate to a senior tech.'};\n  if (score >= 35) return {level:'P2', badge:'badge-warn', label:'P2 - High', action:'Respond within the hour. Assign to next available tech; keep requester updated.'};\n  if (score >= 15) return {level:'P3', badge:'badge-dim', label:'P3 - Normal', action:'Standard queue. Respond within SLA window, no special escalation needed.'};\n  return {level:'P4', badge:'badge-ok', label:'P4 - Low', action:'Best-effort queue. Batch with similar low-priority work.'};\n}\nfunction updateTriageResult(){\n  var answered = Object.keys(triageAnswers).length;\n  var wrap = document.getElementById('triageResultWrap');\n  if (!answered) { wrap.innerHTML = ''; return; }\n  var score = currentScore();\n  var p = priorityOf(score);\n  wrap.innerHTML = '<div class=\"card\">' +\n    '<h2 style=\"border-bottom:none;margin-bottom:8px;padding-bottom:0;\">Recommendation</h2>' +\n    '<div style=\"display:flex;align-items:center;gap:12px;margin-bottom:8px;\">' +\n      '<span class=\"badge ' + p.badge + '\" style=\"font-size:14px;padding:6px 14px;\">' + p.label + '</span>' +\n      '<span style=\"font-family:\\'IBM Plex Mono\\',monospace;color:var(--text-dim);font-size:13px;\">weighted score ' + score + '</span>' +\n    '</div>' +\n    '<div style=\"font-size:13px;color:var(--text-dim);\">' + p.action + '</div>' +\n  '</div>';\n}\nrenderTriage();\n\n// ---------- queue ----------\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\nvar queue = load();\n\nfunction renderQueue(){\n  var list = document.getElementById('queueList');\n  document.getElementById('qCount').textContent = '(' + queue.length + ' total)';\n  if (!queue.length) {\n    list.innerHTML = '<div class=\"empty-note\">No tickets logged yet. Answer the checklist and log one above.</div>';\n    return;\n  }\n  var sorted = queue.slice().sort(function(a,b){ return b.score - a.score; });\n  list.innerHTML = sorted.map(function(t){\n    var p = priorityOf(t.score);\n    return '<li class=\"row-item\" data-id=\"' + t.id + '\">' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\">' + esc(t.ref || '(no ref)') + ' - ' + esc(t.summary || '(no summary)') + '</div>' +\n        '<div class=\"row-meta\"><span>Requester: <b>' + esc(t.requester || '-') + '</b></span><span>Score: <b>' + t.score + '</b></span></div>' +\n      '</div>' +\n      '<span class=\"badge ' + p.badge + '\">' + p.label + '</span>' +\n      '<div class=\"row-actions\"><button class=\"btn-danger-text\" data-del=\"' + t.id + '\">Delete</button></div>' +\n    '</li>';\n  }).join('');\n  list.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      queue = queue.filter(function(x){ return x.id !== id; });\n      save(queue);\n      renderQueue();\n    });\n  });\n}\n\ndocument.getElementById('qf-save').addEventListener('click', function(){\n  var summary = document.getElementById('qf-summary').value.trim();\n  var ref = document.getElementById('qf-ref').value.trim();\n  if (!summary && !ref) { showToast('Add a ticket ref or summary first'); return; }\n  queue.push({\n    id: uid(),\n    ref: ref,\n    summary: summary,\n    requester: document.getElementById('qf-requester').value.trim(),\n    score: currentScore(),\n    date: new Date().toISOString().slice(0,10)\n  });\n  save(queue);\n  document.getElementById('qf-ref').value = '';\n  document.getElementById('qf-summary').value = '';\n  document.getElementById('qf-requester').value = '';\n  renderQueue();\n  showToast('Ticket added to queue');\n});\ndocument.getElementById('clearQueueBtn').addEventListener('click', function(){\n  if (!queue.length) return;\n  if (!confirm('Clear the entire queue? This cannot be undone.')) return;\n  queue = [];\n  save(queue);\n  renderQueue();\n});\n\nrenderQueue();\n<\/script>\n</body>\n</html>\n";
  const CLIENT_DIRECTORY_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Client & Site Directory</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Client &amp; Site <span>Directory</span></h1>\n      </div>\n    </div>\n    <div class=\"tag\">Contacts &amp; escalation</div>\n  </div>\n  <div class=\"card\">\n    <h2 id=\"formTitle\">Add client / site</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Client name</label><input type=\"text\" id=\"cf-client\" placeholder=\"e.g. Alamo Roofing Co.\"></div>\n      <div class=\"field\"><label>Site name</label><input type=\"text\" id=\"cf-site\" placeholder=\"e.g. Main office\"></div>\n      <div class=\"field\"><label>Address</label><input type=\"text\" id=\"cf-address\" placeholder=\"e.g. 8288 NW 66 St, Miami, FL\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Primary contact</label><input type=\"text\" id=\"cf-contact\" placeholder=\"e.g. Jamie Rivera\"></div>\n      <div class=\"field\"><label>Contact phone</label><input type=\"text\" id=\"cf-phone\" placeholder=\"e.g. (210) 555-0142\"></div>\n      <div class=\"field\"><label>Contact email</label><input type=\"text\" id=\"cf-email\" placeholder=\"e.g. jamie@client.com\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Escalation contact</label><input type=\"text\" id=\"cf-escalation\" placeholder=\"e.g. Owner - Pat Alamo, (210) 555-0199\"></div>\n      <div class=\"field\"><label>ISP / circuit</label><input type=\"text\" id=\"cf-isp\" placeholder=\"e.g. Spectrum Business, Circuit #4471\"></div>\n      <div class=\"field\" style=\"max-width:150px;\"><label>Priority tier</label>\n        <select id=\"cf-tier\"><option>Standard</option><option>Priority</option><option>VIP</option></select>\n      </div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Key vendors / support numbers</label><textarea id=\"cf-vendors\" placeholder=\"One per line, e.g.&#10;ISP support: 1-800-555-0100&#10;Line-of-business app vendor: 1-800-555-0111\"></textarea></div>\n      <div class=\"field\"><label>Notes</label><textarea id=\"cf-notes\" placeholder=\"Anything a tech should know before showing up on-site\"></textarea></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"cf-save\">Add client</button>\n      <button id=\"cf-cancel\" style=\"display:none;\">Cancel edit</button>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Directory <span id=\"clientCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <div class=\"toolbar\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Search by client, site, contact, or address\">\n      <select id=\"tierFilter\"><option value=\"\">All tiers</option><option>Standard</option><option>Priority</option><option>VIP</option></select>\n    </div>\n    <ul class=\"row-list\" id=\"clientList\"></ul>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-clients-v1';\nvar TIER_COLOR = { 'Standard':'var(--text-faint)', 'Priority':'var(--warn)', 'VIP':'var(--brand-accent)' };\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar clients = load();\nvar editingId = null;\n\nfunction clearForm(){\n  ['cf-client','cf-site','cf-address','cf-contact','cf-phone','cf-email','cf-escalation','cf-isp','cf-vendors','cf-notes'].forEach(function(id){\n    document.getElementById(id).value = '';\n  });\n  document.getElementById('cf-tier').value = 'Standard';\n  editingId = null;\n  document.getElementById('formTitle').textContent = 'Add client / site';\n  document.getElementById('cf-save').textContent = 'Add client';\n  document.getElementById('cf-cancel').style.display = 'none';\n}\nfunction startEdit(id){\n  var c = clients.find(function(x){ return x.id === id; });\n  if (!c) return;\n  editingId = id;\n  document.getElementById('cf-client').value = c.client;\n  document.getElementById('cf-site').value = c.site;\n  document.getElementById('cf-address').value = c.address;\n  document.getElementById('cf-contact').value = c.contact;\n  document.getElementById('cf-phone').value = c.phone;\n  document.getElementById('cf-email').value = c.email;\n  document.getElementById('cf-escalation').value = c.escalation;\n  document.getElementById('cf-isp').value = c.isp;\n  document.getElementById('cf-tier').value = c.tier;\n  document.getElementById('cf-vendors').value = c.vendors || '';\n  document.getElementById('cf-notes').value = c.notes || '';\n  document.getElementById('formTitle').textContent = 'Edit client / site';\n  document.getElementById('cf-save').textContent = 'Save changes';\n  document.getElementById('cf-cancel').style.display = 'inline-block';\n  window.scrollTo({top:0, behavior:'smooth'});\n}\n\ndocument.getElementById('cf-save').addEventListener('click', function(){\n  var client = document.getElementById('cf-client').value.trim();\n  if (!client) { document.getElementById('cf-client').focus(); return; }\n  var rec = {\n    id: editingId || uid(),\n    client: client,\n    site: document.getElementById('cf-site').value.trim(),\n    address: document.getElementById('cf-address').value.trim(),\n    contact: document.getElementById('cf-contact').value.trim(),\n    phone: document.getElementById('cf-phone').value.trim(),\n    email: document.getElementById('cf-email').value.trim(),\n    escalation: document.getElementById('cf-escalation').value.trim(),\n    isp: document.getElementById('cf-isp').value.trim(),\n    tier: document.getElementById('cf-tier').value,\n    vendors: document.getElementById('cf-vendors').value.trim(),\n    notes: document.getElementById('cf-notes').value.trim()\n  };\n  if (editingId) { clients = clients.map(function(x){ return x.id === editingId ? rec : x; }); }\n  else { clients.unshift(rec); }\n  save(clients);\n  clearForm();\n  renderList();\n  showToast(editingId ? 'Client updated' : 'Client added');\n});\ndocument.getElementById('cf-cancel').addEventListener('click', clearForm);\n\nfunction filtered(){\n  var q = document.getElementById('searchInput').value.trim().toLowerCase();\n  var tierF = document.getElementById('tierFilter').value;\n  return clients.filter(function(c){\n    if (tierF && c.tier !== tierF) return false;\n    if (q) {\n      var hay = [c.client, c.site, c.address, c.contact, c.isp].join(' ').toLowerCase();\n      if (hay.indexOf(q) === -1) return false;\n    }\n    return true;\n  });\n}\n\nfunction renderList(){\n  var list = document.getElementById('clientList');\n  var items = filtered();\n  document.getElementById('clientCount').textContent = '(' + clients.length + ' total)';\n  if (!items.length) {\n    list.innerHTML = '<div class=\"empty-note\">' + (clients.length === 0 ? 'No clients logged yet. Add the first one above.' : 'No clients match this search.') + '</div>';\n    return;\n  }\n  list.innerHTML = items.map(function(c){\n    var vendorsHtml = c.vendors ? '<div class=\"row-notes\"><b style=\"color:var(--text);\">Vendors:</b> ' + esc(c.vendors).replace(/\\n/g,'<br>') + '</div>' : '';\n    return '<li class=\"row-item\" data-id=\"' + c.id + '\">' +\n      '<span class=\"row-dot\" style=\"background:' + (TIER_COLOR[c.tier] || 'var(--text-faint)') + '\"></span>' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\">' + esc(c.client) + (c.site ? ' <span class=\"row-sub\" style=\"display:inline;\">' + esc(c.site) + '</span>' : '') + '</div>' +\n        '<div class=\"row-meta\">' +\n          (c.address ? '<span>' + esc(c.address) + '</span>' : '') +\n          (c.contact ? '<span>Contact: <b>' + esc(c.contact) + '</b></span>' : '') +\n          (c.phone ? '<span>' + esc(c.phone) + '</span>' : '') +\n          (c.email ? '<span>' + esc(c.email) + '</span>' : '') +\n        '</div>' +\n        (c.escalation ? '<div class=\"row-notes\"><b style=\"color:var(--text);\">Escalation:</b> ' + esc(c.escalation) + '</div>' : '') +\n        (c.isp ? '<div class=\"row-notes\"><b style=\"color:var(--text);\">ISP/circuit:</b> ' + esc(c.isp) + '</div>' : '') +\n        vendorsHtml +\n        (c.notes ? '<div class=\"row-notes\">' + esc(c.notes) + '</div>' : '') +\n      '</div>' +\n      '<span class=\"badge badge-dim\">' + esc(c.tier) + '</span>' +\n      '<div class=\"row-actions\">' +\n        '<button class=\"btn-link-text\" data-edit=\"' + c.id + '\">Edit</button>' +\n        '<button class=\"btn-danger-text\" data-del=\"' + c.id + '\">Delete</button>' +\n      '</div>' +\n    '</li>';\n  }).join('');\n\n  list.querySelectorAll('[data-edit]').forEach(function(btn){\n    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });\n  });\n  list.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      var c = clients.find(function(x){ return x.id === id; });\n      if (!c) return;\n      if (!confirm('Delete \"' + c.client + '\"? This can\\'t be undone.')) return;\n      clients = clients.filter(function(x){ return x.id !== id; });\n      save(clients);\n      if (editingId === id) clearForm();\n      renderList();\n    });\n  });\n}\n\ndocument.getElementById('searchInput').addEventListener('input', renderList);\ndocument.getElementById('tierFilter').addEventListener('change', renderList);\n\nrenderList();\n<\/script>\n</body>\n</html>\n";
  const SUBNET_CALC_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Subnet & CIDR Calculator</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:900px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Subnet & <span>CIDR</span> Calculator</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Network utility</div>\n  </div>\n  <div class=\"card\">\n    <h2>Calculate</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>IP address</label><input type=\"text\" id=\"ipInput\" placeholder=\"e.g. 192.168.1.0\" value=\"192.168.1.0\"></div>\n      <div class=\"field\"><label>CIDR prefix or subnet mask</label><input type=\"text\" id=\"cidrInput\" placeholder=\"e.g. 24 or 255.255.255.0\" value=\"24\"></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"calcBtn\">Calculate</button>\n      <button id=\"copyBtn\">Copy summary</button>\n    </div>\n    <div class=\"hint\" id=\"errMsg\" style=\"color:var(--bad);\"></div>\n  </div>\n\n  <div class=\"card\" id=\"resultCard\" style=\"display:none;\">\n    <h2>Result</h2>\n    <div class=\"kv\"><span class=\"k\">Network address</span><span class=\"v\" id=\"rNetwork\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Broadcast address</span><span class=\"v\" id=\"rBroadcast\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Subnet mask</span><span class=\"v\" id=\"rMask\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Wildcard mask</span><span class=\"v\" id=\"rWildcard\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">CIDR notation</span><span class=\"v\" id=\"rCidr\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Total addresses</span><span class=\"v\" id=\"rTotal\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Usable hosts</span><span class=\"v\" id=\"rUsable\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">First usable host</span><span class=\"v\" id=\"rFirst\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Last usable host</span><span class=\"v\" id=\"rLast\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">IP class</span><span class=\"v\" id=\"rClass\">-</span></div>\n    <div class=\"kv\"><span class=\"k\">Binary subnet mask</span><span class=\"v\" id=\"rMaskBin\">-</span></div>\n  </div>\n\n  <div class=\"card\">\n    <h2>CIDR quick reference</h2>\n    <table>\n      <thead><tr><th>CIDR</th><th>Mask</th><th>Total addresses</th><th>Usable hosts</th></tr></thead>\n      <tbody id=\"refTable\"></tbody>\n    </table>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nfunction ipToInt(ip){\n  var parts = ip.trim().split('.');\n  if (parts.length !== 4) return null;\n  var out = 0;\n  for (var i=0;i<4;i++){\n    var n = Number(parts[i]);\n    if (!Number.isInteger(n) || n < 0 || n > 255) return null;\n    out = out * 256 + n;\n  }\n  return out >>> 0;\n}\nfunction intToIp(n){\n  return [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].join('.');\n}\nfunction intToBin(n){\n  var s = (n >>> 0).toString(2);\n  while (s.length < 32) s = '0' + s;\n  return s.match(/.{1,8}/g).join('.');\n}\nfunction maskToPrefix(maskInt){\n  var bin = (maskInt >>> 0).toString(2);\n  while (bin.length < 32) bin = '0' + bin;\n  if (!/^1*0*$/.test(bin)) return null;\n  return (bin.match(/1/g) || []).length;\n}\nfunction prefixToMaskInt(prefix){\n  if (prefix === 0) return 0;\n  return (0xFFFFFFFF << (32 - prefix)) >>> 0;\n}\nfunction ipClass(firstOctet){\n  if (firstOctet < 128) return 'A';\n  if (firstOctet < 192) return 'B';\n  if (firstOctet < 224) return 'C';\n  if (firstOctet < 240) return 'D (multicast)';\n  return 'E (reserved)';\n}\n\nfunction calculate(){\n  var errEl = document.getElementById('errMsg');\n  errEl.textContent = '';\n  var ipStr = document.getElementById('ipInput').value.trim();\n  var cidrStr = document.getElementById('cidrInput').value.trim();\n\n  var ipInt = ipToInt(ipStr);\n  if (ipInt === null){ errEl.textContent = 'Enter a valid IPv4 address, e.g. 192.168.1.0'; document.getElementById('resultCard').style.display='none'; return; }\n\n  var prefix;\n  if (/^\\d{1,2}$/.test(cidrStr)) {\n    prefix = Number(cidrStr);\n    if (prefix < 0 || prefix > 32) { errEl.textContent = 'CIDR prefix must be between 0 and 32'; document.getElementById('resultCard').style.display='none'; return; }\n  } else {\n    var maskInt = ipToInt(cidrStr);\n    if (maskInt === null) { errEl.textContent = 'Enter a CIDR prefix (0-32) or a dotted subnet mask'; document.getElementById('resultCard').style.display='none'; return; }\n    prefix = maskToPrefix(maskInt);\n    if (prefix === null) { errEl.textContent = 'That subnet mask is not a valid contiguous mask'; document.getElementById('resultCard').style.display='none'; return; }\n  }\n\n  var maskInt = prefixToMaskInt(prefix);\n  var networkInt = (ipInt & maskInt) >>> 0;\n  var wildcardInt = (~maskInt) >>> 0;\n  var broadcastInt = (networkInt | wildcardInt) >>> 0;\n  var total = Math.pow(2, 32 - prefix);\n  var usable = prefix >= 31 ? 0 : total - 2;\n  var firstHost = prefix >= 31 ? networkInt : networkInt + 1;\n  var lastHost = prefix >= 31 ? broadcastInt : broadcastInt - 1;\n\n  document.getElementById('resultCard').style.display = 'block';\n  document.getElementById('rNetwork').textContent = intToIp(networkInt);\n  document.getElementById('rBroadcast').textContent = intToIp(broadcastInt);\n  document.getElementById('rMask').textContent = intToIp(maskInt);\n  document.getElementById('rWildcard').textContent = intToIp(wildcardInt);\n  document.getElementById('rCidr').textContent = intToIp(networkInt) + '/' + prefix;\n  document.getElementById('rTotal').textContent = total.toLocaleString();\n  document.getElementById('rUsable').textContent = usable.toLocaleString();\n  document.getElementById('rFirst').textContent = usable > 0 ? intToIp(firstHost) : 'n/a';\n  document.getElementById('rLast').textContent = usable > 0 ? intToIp(lastHost) : 'n/a';\n  document.getElementById('rClass').textContent = ipClass((ipInt>>>24)&255);\n  document.getElementById('rMaskBin').textContent = intToBin(maskInt);\n\n  window._lastResult = {\n    ip: ipStr, prefix: prefix,\n    network: intToIp(networkInt), broadcast: intToIp(broadcastInt), mask: intToIp(maskInt),\n    wildcard: intToIp(wildcardInt), total: total, usable: usable,\n    first: usable > 0 ? intToIp(firstHost) : 'n/a', last: usable > 0 ? intToIp(lastHost) : 'n/a'\n  };\n}\n\ndocument.getElementById('calcBtn').addEventListener('click', calculate);\ndocument.getElementById('ipInput').addEventListener('keydown', function(e){ if (e.key === 'Enter') calculate(); });\ndocument.getElementById('cidrInput').addEventListener('keydown', function(e){ if (e.key === 'Enter') calculate(); });\n\ndocument.getElementById('copyBtn').addEventListener('click', function(){\n  if (!window._lastResult) { showToast('Calculate first'); return; }\n  var r = window._lastResult;\n  var text = 'Subnet summary for ' + r.ip + '/' + r.prefix + '\\n' +\n    'Network: ' + r.network + '\\nBroadcast: ' + r.broadcast + '\\nMask: ' + r.mask + '\\nWildcard: ' + r.wildcard + '\\n' +\n    'Total addresses: ' + r.total + '\\nUsable hosts: ' + r.usable + '\\nFirst usable: ' + r.first + '\\nLast usable: ' + r.last;\n  navigator.clipboard.writeText(text).then(function(){ showToast('Copied to clipboard'); });\n});\n\n// reference table\n(function(){\n  var tbody = document.getElementById('refTable');\n  var rows = '';\n  for (var p = 30; p >= 16; p--) {\n    var maskInt = prefixToMaskInt(p);\n    var total = Math.pow(2, 32-p);\n    var usable = p >= 31 ? 0 : total - 2;\n    rows += '<tr><td>/' + p + '</td><td>' + intToIp(maskInt) + '</td><td>' + total.toLocaleString() + '</td><td>' + usable.toLocaleString() + '</td></tr>';\n  }\n  tbody.innerHTML = rows;\n})();\n\ncalculate();\n<\/script>\n</body>\n</html>\n";
  const LICENSES_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - License & Renewal Tracker</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>License &amp; <span>Renewal</span> Tracker</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Certs, seats &amp; domains</div>\n  </div>\n  <div class=\"card\">\n    <h2 id=\"formTitle\">Add license / renewal</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Item name</label><input type=\"text\" id=\"lf-name\" placeholder=\"e.g. client-portal.com SSL cert\"></div>\n      <div class=\"field\" style=\"max-width:170px;\"><label>Type</label>\n        <select id=\"lf-type\"><option>SaaS seats</option><option>SSL certificate</option><option>Domain</option><option>Software license</option><option>Warranty/support contract</option><option>Other</option></select>\n      </div>\n      <div class=\"field\"><label>Client / system</label><input type=\"text\" id=\"lf-client\" placeholder=\"e.g. Alamo Roofing Co.\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Vendor</label><input type=\"text\" id=\"lf-vendor\" placeholder=\"e.g. DigiCert, Microsoft, GoDaddy\"></div>\n      <div class=\"field\" style=\"max-width:160px;\"><label>Expires</label><input type=\"date\" id=\"lf-expires\"></div>\n      <div class=\"field\" style=\"max-width:150px;\"><label>Seats / qty</label><input type=\"text\" id=\"lf-qty\" placeholder=\"e.g. 25\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Notes</label><textarea id=\"lf-notes\" placeholder=\"Renewal process, account owner, auto-renew status, etc.\"></textarea></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"lf-save\">Add item</button>\n      <button id=\"lf-cancel\" style=\"display:none;\">Cancel edit</button>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Tracked items <span id=\"licCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <div class=\"toolbar\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Search by name, client, or vendor\">\n      <select id=\"statusFilter\"><option value=\"\">All statuses</option><option value=\"expired\">Expired</option><option value=\"soon\">Expiring soon (60d)</option><option value=\"ok\">OK</option><option value=\"none\">No date set</option></select>\n    </div>\n    <ul class=\"row-list\" id=\"licList\"></ul>\n    <div class=\"hint\">\"Expiring soon\" flags anything due within 60 days so renewals don't sneak up on you.</div>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-licenses-v1';\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar items = load();\nvar editingId = null;\n\nfunction daysUntil(dateStr){\n  if (!dateStr) return null;\n  var target = new Date(dateStr + 'T00:00:00');\n  var now = new Date();\n  now.setHours(0,0,0,0);\n  return Math.round((target - now) / 86400000);\n}\nfunction statusOf(dateStr){\n  if (!dateStr) return 'none';\n  var d = daysUntil(dateStr);\n  if (d < 0) return 'expired';\n  if (d <= 60) return 'soon';\n  return 'ok';\n}\nfunction statusBadge(dateStr){\n  var s = statusOf(dateStr);\n  var d = daysUntil(dateStr);\n  if (s === 'none') return '<span class=\"badge badge-dim\">No date set</span>';\n  if (s === 'expired') return '<span class=\"badge badge-bad\">Expired ' + esc(dateStr) + '</span>';\n  if (s === 'soon') return '<span class=\"badge badge-warn\">Due in ' + d + 'd (' + esc(dateStr) + ')</span>';\n  return '<span class=\"badge badge-ok\">Renews ' + esc(dateStr) + '</span>';\n}\nfunction dotColor(dateStr){\n  var s = statusOf(dateStr);\n  if (s === 'expired') return 'var(--bad)';\n  if (s === 'soon') return 'var(--warn)';\n  if (s === 'ok') return 'var(--ok)';\n  return 'var(--text-faint)';\n}\n\nfunction clearForm(){\n  ['lf-name','lf-client','lf-vendor','lf-expires','lf-qty','lf-notes'].forEach(function(id){\n    document.getElementById(id).value = '';\n  });\n  document.getElementById('lf-type').value = 'SaaS seats';\n  editingId = null;\n  document.getElementById('formTitle').textContent = 'Add license / renewal';\n  document.getElementById('lf-save').textContent = 'Add item';\n  document.getElementById('lf-cancel').style.display = 'none';\n}\nfunction startEdit(id){\n  var it = items.find(function(x){ return x.id === id; });\n  if (!it) return;\n  editingId = id;\n  document.getElementById('lf-name').value = it.name;\n  document.getElementById('lf-type').value = it.type;\n  document.getElementById('lf-client').value = it.client;\n  document.getElementById('lf-vendor').value = it.vendor;\n  document.getElementById('lf-expires').value = it.expires || '';\n  document.getElementById('lf-qty').value = it.qty || '';\n  document.getElementById('lf-notes').value = it.notes || '';\n  document.getElementById('formTitle').textContent = 'Edit license / renewal';\n  document.getElementById('lf-save').textContent = 'Save changes';\n  document.getElementById('lf-cancel').style.display = 'inline-block';\n  window.scrollTo({top:0, behavior:'smooth'});\n}\n\ndocument.getElementById('lf-save').addEventListener('click', function(){\n  var name = document.getElementById('lf-name').value.trim();\n  if (!name) { document.getElementById('lf-name').focus(); return; }\n  var rec = {\n    id: editingId || uid(),\n    name: name,\n    type: document.getElementById('lf-type').value,\n    client: document.getElementById('lf-client').value.trim(),\n    vendor: document.getElementById('lf-vendor').value.trim(),\n    expires: document.getElementById('lf-expires').value,\n    qty: document.getElementById('lf-qty').value.trim(),\n    notes: document.getElementById('lf-notes').value.trim()\n  };\n  if (editingId) { items = items.map(function(x){ return x.id === editingId ? rec : x; }); }\n  else { items.unshift(rec); }\n  save(items);\n  clearForm();\n  renderList();\n  showToast(editingId ? 'Item updated' : 'Item added');\n});\ndocument.getElementById('lf-cancel').addEventListener('click', clearForm);\n\nfunction filtered(){\n  var q = document.getElementById('searchInput').value.trim().toLowerCase();\n  var statusF = document.getElementById('statusFilter').value;\n  return items.filter(function(it){\n    if (statusF && statusOf(it.expires) !== statusF) return false;\n    if (q) {\n      var hay = [it.name, it.client, it.vendor, it.type].join(' ').toLowerCase();\n      if (hay.indexOf(q) === -1) return false;\n    }\n    return true;\n  }).sort(function(a,b){\n    var da = a.expires ? new Date(a.expires) : new Date('2999-12-31');\n    var db = b.expires ? new Date(b.expires) : new Date('2999-12-31');\n    return da - db;\n  });\n}\n\nfunction renderList(){\n  var list = document.getElementById('licList');\n  var displayItems = filtered();\n  document.getElementById('licCount').textContent = '(' + items.length + ' total)';\n  if (!displayItems.length) {\n    list.innerHTML = '<div class=\"empty-note\">' + (items.length === 0 ? 'Nothing tracked yet. Add the first item above.' : 'No items match this filter.') + '</div>';\n    return;\n  }\n  list.innerHTML = displayItems.map(function(it){\n    return '<li class=\"row-item\" data-id=\"' + it.id + '\">' +\n      '<span class=\"row-dot\" style=\"background:' + dotColor(it.expires) + '\"></span>' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\">' + esc(it.name) + '</div>' +\n        '<div class=\"row-meta\">' +\n          '<span><b>' + esc(it.type) + '</b></span>' +\n          (it.client ? '<span>Client: <b>' + esc(it.client) + '</b></span>' : '') +\n          (it.vendor ? '<span>Vendor: <b>' + esc(it.vendor) + '</b></span>' : '') +\n          (it.qty ? '<span>Qty: <b>' + esc(it.qty) + '</b></span>' : '') +\n        '</div>' +\n        (it.notes ? '<div class=\"row-notes\">' + esc(it.notes) + '</div>' : '') +\n      '</div>' +\n      statusBadge(it.expires) +\n      '<div class=\"row-actions\">' +\n        '<button class=\"btn-link-text\" data-edit=\"' + it.id + '\">Edit</button>' +\n        '<button class=\"btn-danger-text\" data-del=\"' + it.id + '\">Delete</button>' +\n      '</div>' +\n    '</li>';\n  }).join('');\n\n  list.querySelectorAll('[data-edit]').forEach(function(btn){\n    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });\n  });\n  list.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      var it = items.find(function(x){ return x.id === id; });\n      if (!it) return;\n      if (!confirm('Delete \"' + it.name + '\"? This can\\'t be undone.')) return;\n      items = items.filter(function(x){ return x.id !== id; });\n      save(items);\n      if (editingId === id) clearForm();\n      renderList();\n    });\n  });\n}\n\ndocument.getElementById('searchInput').addEventListener('input', renderList);\ndocument.getElementById('statusFilter').addEventListener('change', renderList);\n\nrenderList();\n<\/script>\n</body>\n</html>\n";
  const MAINTENANCE_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Patch & Maintenance Windows</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Patch &amp; <span>Maintenance</span> Windows</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Scheduled work tracker</div>\n  </div>\n  <div class=\"card\">\n    <h2 id=\"formTitle\">Schedule a window</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Client / system</label><input type=\"text\" id=\"mf-client\" placeholder=\"e.g. Alamo Roofing Co. - file server\"></div>\n      <div class=\"field\" style=\"max-width:170px;\"><label>Scheduled date</label><input type=\"date\" id=\"mf-date\"></div>\n      <div class=\"field\" style=\"max-width:140px;\"><label>Time</label><input type=\"text\" id=\"mf-time\" placeholder=\"e.g. 10:00 PM\"></div>\n      <div class=\"field\" style=\"max-width:160px;\"><label>Status</label>\n        <select id=\"mf-status\"><option>Scheduled</option><option>In progress</option><option>Complete</option><option>Failed</option><option>Rescheduled</option></select>\n      </div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Work description</label><textarea id=\"mf-desc\" placeholder=\"What's being patched/maintained, expected downtime, rollback plan\"></textarea></div>\n      <div class=\"field\"><label>Notes / outcome</label><textarea id=\"mf-notes\" placeholder=\"Filled in after the window - what happened, any issues\"></textarea></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"mf-save\">Add window</button>\n      <button id=\"mf-cancel\" style=\"display:none;\">Cancel edit</button>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Windows <span id=\"mwCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <div class=\"toolbar\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Search by client or description\">\n      <select id=\"statusFilter\"><option value=\"\">All statuses</option><option>Scheduled</option><option>In progress</option><option>Complete</option><option>Failed</option><option>Rescheduled</option></select>\n    </div>\n    <ul class=\"row-list\" id=\"mwList\"></ul>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-maintenance-v1';\nvar STATUS_COLOR = { 'Scheduled':'#3d5f8f', 'In progress':'var(--warn)', 'Complete':'var(--ok)', 'Failed':'var(--bad)', 'Rescheduled':'var(--text-faint)' };\nvar STATUS_BADGE = { 'Scheduled':'badge-dim', 'In progress':'badge-warn', 'Complete':'badge-ok', 'Failed':'badge-bad', 'Rescheduled':'badge-dim' };\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar windows_ = load();\nvar editingId = null;\n\nfunction clearForm(){\n  ['mf-client','mf-date','mf-time','mf-desc','mf-notes'].forEach(function(id){\n    document.getElementById(id).value = '';\n  });\n  document.getElementById('mf-status').value = 'Scheduled';\n  editingId = null;\n  document.getElementById('formTitle').textContent = 'Schedule a window';\n  document.getElementById('mf-save').textContent = 'Add window';\n  document.getElementById('mf-cancel').style.display = 'none';\n}\nfunction startEdit(id){\n  var w = windows_.find(function(x){ return x.id === id; });\n  if (!w) return;\n  editingId = id;\n  document.getElementById('mf-client').value = w.client;\n  document.getElementById('mf-date').value = w.date || '';\n  document.getElementById('mf-time').value = w.time || '';\n  document.getElementById('mf-status').value = w.status;\n  document.getElementById('mf-desc').value = w.desc || '';\n  document.getElementById('mf-notes').value = w.notes || '';\n  document.getElementById('formTitle').textContent = 'Edit window';\n  document.getElementById('mf-save').textContent = 'Save changes';\n  document.getElementById('mf-cancel').style.display = 'inline-block';\n  window.scrollTo({top:0, behavior:'smooth'});\n}\n\ndocument.getElementById('mf-save').addEventListener('click', function(){\n  var client = document.getElementById('mf-client').value.trim();\n  if (!client) { document.getElementById('mf-client').focus(); return; }\n  var rec = {\n    id: editingId || uid(),\n    client: client,\n    date: document.getElementById('mf-date').value,\n    time: document.getElementById('mf-time').value.trim(),\n    status: document.getElementById('mf-status').value,\n    desc: document.getElementById('mf-desc').value.trim(),\n    notes: document.getElementById('mf-notes').value.trim()\n  };\n  if (editingId) { windows_ = windows_.map(function(x){ return x.id === editingId ? rec : x; }); }\n  else { windows_.unshift(rec); }\n  save(windows_);\n  clearForm();\n  renderList();\n  showToast(editingId ? 'Window updated' : 'Window scheduled');\n});\ndocument.getElementById('mf-cancel').addEventListener('click', clearForm);\n\nfunction filtered(){\n  var q = document.getElementById('searchInput').value.trim().toLowerCase();\n  var statusF = document.getElementById('statusFilter').value;\n  return windows_.filter(function(w){\n    if (statusF && w.status !== statusF) return false;\n    if (q) {\n      var hay = [w.client, w.desc, w.notes].join(' ').toLowerCase();\n      if (hay.indexOf(q) === -1) return false;\n    }\n    return true;\n  }).sort(function(a,b){\n    var da = a.date ? new Date(a.date) : new Date('2999-12-31');\n    var db = b.date ? new Date(b.date) : new Date('2999-12-31');\n    return da - db;\n  });\n}\n\nfunction renderList(){\n  var list = document.getElementById('mwList');\n  var items = filtered();\n  document.getElementById('mwCount').textContent = '(' + windows_.length + ' total)';\n  if (!items.length) {\n    list.innerHTML = '<div class=\"empty-note\">' + (windows_.length === 0 ? 'No windows scheduled yet. Add the first one above.' : 'No windows match this filter.') + '</div>';\n    return;\n  }\n  list.innerHTML = items.map(function(w){\n    return '<li class=\"row-item\" data-id=\"' + w.id + '\">' +\n      '<span class=\"row-dot\" style=\"background:' + (STATUS_COLOR[w.status] || 'var(--text-faint)') + '\"></span>' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\">' + esc(w.client) + '</div>' +\n        '<div class=\"row-meta\">' +\n          (w.date ? '<span><b>' + esc(w.date) + '</b></span>' : '<span>No date set</span>') +\n          (w.time ? '<span>' + esc(w.time) + '</span>' : '') +\n        '</div>' +\n        (w.desc ? '<div class=\"row-notes\">' + esc(w.desc) + '</div>' : '') +\n        (w.notes ? '<div class=\"row-notes\"><b style=\"color:var(--text);\">Outcome:</b> ' + esc(w.notes) + '</div>' : '') +\n      '</div>' +\n      '<span class=\"badge ' + (STATUS_BADGE[w.status] || 'badge-dim') + '\">' + esc(w.status) + '</span>' +\n      '<div class=\"row-actions\">' +\n        '<button class=\"btn-link-text\" data-edit=\"' + w.id + '\">Edit</button>' +\n        '<button class=\"btn-danger-text\" data-del=\"' + w.id + '\">Delete</button>' +\n      '</div>' +\n    '</li>';\n  }).join('');\n\n  list.querySelectorAll('[data-edit]').forEach(function(btn){\n    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });\n  });\n  list.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      var w = windows_.find(function(x){ return x.id === id; });\n      if (!w) return;\n      if (!confirm('Delete this window for \"' + w.client + '\"?')) return;\n      windows_ = windows_.filter(function(x){ return x.id !== id; });\n      save(windows_);\n      if (editingId === id) clearForm();\n      renderList();\n    });\n  });\n}\n\ndocument.getElementById('searchInput').addEventListener('input', renderList);\ndocument.getElementById('statusFilter').addEventListener('change', renderList);\n\nrenderList();\n<\/script>\n</body>\n</html>\n";
  const CHEATSHEET_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Command Cheat Sheet</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Command <span>Cheat Sheet</span></h1>\n      </div>\n    </div>\n    <div class=\"tag\">Quick reference</div>\n  </div>\n  <div class=\"card\">\n    <h2 id=\"formTitle\">Add command</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Command</label><input type=\"text\" id=\"cf-cmd\" placeholder=\"e.g. net user /domain username\"></div>\n      <div class=\"field\" style=\"max-width:160px;\"><label>OS / platform</label>\n        <select id=\"cf-os\"><option>Windows</option><option>Linux</option><option>macOS</option><option>Network/CLI</option><option>PowerShell</option><option>M365/Azure</option></select>\n      </div>\n      <div class=\"field\" style=\"max-width:180px;\"><label>Category</label><input type=\"text\" id=\"cf-category\" placeholder=\"e.g. Active Directory\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>What it does</label><textarea id=\"cf-desc\" placeholder=\"Short description of what this command does and when to use it\"></textarea></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"cf-save\">Add command</button>\n      <button id=\"cf-cancel\" style=\"display:none;\">Cancel edit</button>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Reference <span id=\"cmdCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <div class=\"toolbar\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Search commands, categories, or descriptions\">\n      <select id=\"osFilter\"><option value=\"\">All platforms</option><option>Windows</option><option>Linux</option><option>macOS</option><option>Network/CLI</option><option>PowerShell</option><option>M365/Azure</option></select>\n    </div>\n    <ul class=\"row-list\" id=\"cmdList\"></ul>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-cheatsheet-v1';\nvar OS_COLOR = { 'Windows':'#3d5f8f', 'Linux':'var(--ok)', 'macOS':'var(--text-dim)', 'Network/CLI':'var(--warn)', 'PowerShell':'#0b6a94', 'M365/Azure':'var(--brand-accent)' };\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nfunction seed(){\n  return [\n    {id:uid(), cmd:'ipconfig /flushdns', os:'Windows', category:'DNS', desc:'Clears the local DNS resolver cache. Use after DNS record changes propagate slowly.'},\n    {id:uid(), cmd:'nslookup domain.com', os:'Windows', category:'DNS', desc:'Looks up DNS records for a domain using the default or specified DNS server.'},\n    {id:uid(), cmd:'net user username /domain', os:'Windows', category:'Active Directory', desc:'Shows AD account details including lockout status and password expiry for a domain user.'},\n    {id:uid(), cmd:'Unlock-ADAccount -Identity username', os:'PowerShell', category:'Active Directory', desc:'Unlocks a locked-out Active Directory account (requires AD module + permissions).'},\n    {id:uid(), cmd:'Get-ADUser -Identity username -Properties LockedOut,PasswordExpired', os:'PowerShell', category:'Active Directory', desc:'Checks lockout and password expiry status for a specific AD user.'},\n    {id:uid(), cmd:'gpupdate /force', os:'Windows', category:'Group Policy', desc:'Forces an immediate refresh of Group Policy settings on the local machine.'},\n    {id:uid(), cmd:'sfc /scannow', os:'Windows', category:'System repair', desc:'Scans and repairs corrupted or missing Windows system files.'},\n    {id:uid(), cmd:'DISM /Online /Cleanup-Image /RestoreHealth', os:'Windows', category:'System repair', desc:'Repairs the Windows component store, often run before sfc /scannow if it fails.'},\n    {id:uid(), cmd:'tracert 8.8.8.8', os:'Windows', category:'Network', desc:'Traces the network path/hops to a destination to help pinpoint where latency or drops occur.'},\n    {id:uid(), cmd:'Test-NetConnection -ComputerName host -Port 443', os:'PowerShell', category:'Network', desc:'Tests TCP connectivity to a specific host and port, useful for firewall troubleshooting.'},\n    {id:uid(), cmd:'Get-Service | Where-Object {$_.Status -eq \"Stopped\"}', os:'PowerShell', category:'Services', desc:'Lists all stopped Windows services on the local machine.'},\n    {id:uid(), cmd:'sudo systemctl restart servicename', os:'Linux', category:'Services', desc:'Restarts a systemd-managed service on a Linux host.'},\n    {id:uid(), cmd:'sudo journalctl -u servicename -n 100 --no-pager', os:'Linux', category:'Logs', desc:'Shows the last 100 log lines for a specific systemd service.'},\n    {id:uid(), cmd:'df -h', os:'Linux', category:'Disk', desc:'Shows disk space usage in human-readable form across all mounted filesystems.'},\n    {id:uid(), cmd:'sudo tcpdump -i eth0 host 10.0.0.5', os:'Linux', category:'Network', desc:'Captures network traffic to/from a specific host on the given interface for troubleshooting.'},\n    {id:uid(), cmd:'dscacheutil -flushcache; sudo killall -HUP mDNSResponder', os:'macOS', category:'DNS', desc:'Flushes the DNS cache on macOS.'},\n    {id:uid(), cmd:'Connect-ExchangeOnline', os:'M365/Azure', category:'Exchange Online', desc:'Connects a PowerShell session to Exchange Online for mailbox/rule management.'},\n    {id:uid(), cmd:'Get-MsolUser -UserPrincipalName user@domain.com', os:'M365/Azure', category:'Entra ID', desc:'Retrieves account details for a Microsoft 365 / Entra ID user.'},\n    {id:uid(), cmd:'Get-MessageTrace -SenderAddress user@domain.com -StartDate (Get-Date).AddDays(-2)', os:'M365/Azure', category:'Exchange Online', desc:'Traces recent mail flow for a sender, useful for delivery/quarantine investigations.'},\n    {id:uid(), cmd:'show interface status', os:'Network/CLI', category:'Switching', desc:'Shows port status, VLAN, and speed/duplex for all switch interfaces (Cisco-style CLI).'},\n  ];\n}\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  var data = seed();\n  save(data);\n  return data;\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar commands = load();\nvar editingId = null;\n\nfunction clearForm(){\n  ['cf-cmd','cf-category','cf-desc'].forEach(function(id){ document.getElementById(id).value = ''; });\n  document.getElementById('cf-os').value = 'Windows';\n  editingId = null;\n  document.getElementById('formTitle').textContent = 'Add command';\n  document.getElementById('cf-save').textContent = 'Add command';\n  document.getElementById('cf-cancel').style.display = 'none';\n}\nfunction startEdit(id){\n  var c = commands.find(function(x){ return x.id === id; });\n  if (!c) return;\n  editingId = id;\n  document.getElementById('cf-cmd').value = c.cmd;\n  document.getElementById('cf-os').value = c.os;\n  document.getElementById('cf-category').value = c.category;\n  document.getElementById('cf-desc').value = c.desc;\n  document.getElementById('formTitle').textContent = 'Edit command';\n  document.getElementById('cf-save').textContent = 'Save changes';\n  document.getElementById('cf-cancel').style.display = 'inline-block';\n  window.scrollTo({top:0, behavior:'smooth'});\n}\n\ndocument.getElementById('cf-save').addEventListener('click', function(){\n  var cmd = document.getElementById('cf-cmd').value.trim();\n  if (!cmd) { document.getElementById('cf-cmd').focus(); return; }\n  var rec = {\n    id: editingId || uid(),\n    cmd: cmd,\n    os: document.getElementById('cf-os').value,\n    category: document.getElementById('cf-category').value.trim() || 'General',\n    desc: document.getElementById('cf-desc').value.trim()\n  };\n  if (editingId) { commands = commands.map(function(x){ return x.id === editingId ? rec : x; }); }\n  else { commands.unshift(rec); }\n  save(commands);\n  clearForm();\n  renderList();\n  showToast(editingId ? 'Command updated' : 'Command added');\n});\ndocument.getElementById('cf-cancel').addEventListener('click', clearForm);\n\nfunction filtered(){\n  var q = document.getElementById('searchInput').value.trim().toLowerCase();\n  var osF = document.getElementById('osFilter').value;\n  return commands.filter(function(c){\n    if (osF && c.os !== osF) return false;\n    if (q) {\n      var hay = [c.cmd, c.category, c.desc, c.os].join(' ').toLowerCase();\n      if (hay.indexOf(q) === -1) return false;\n    }\n    return true;\n  });\n}\n\nfunction renderList(){\n  var list = document.getElementById('cmdList');\n  var items = filtered();\n  document.getElementById('cmdCount').textContent = '(' + commands.length + ' total)';\n  if (!items.length) {\n    list.innerHTML = '<div class=\"empty-note\">' + (commands.length === 0 ? 'No commands saved yet.' : 'No commands match this search.') + '</div>';\n    return;\n  }\n  list.innerHTML = items.map(function(c){\n    return '<li class=\"row-item\" data-id=\"' + c.id + '\">' +\n      '<span class=\"row-dot\" style=\"background:' + (OS_COLOR[c.os] || 'var(--text-faint)') + '\"></span>' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-sub\" style=\"display:inline-block;background:var(--panel-2);padding:4px 8px;border-radius:4px;\">' + esc(c.cmd) + '</div>' +\n        '<div class=\"row-meta\" style=\"margin-top:8px;\"><span><b>' + esc(c.os) + '</b></span><span>' + esc(c.category) + '</span></div>' +\n        (c.desc ? '<div class=\"row-notes\">' + esc(c.desc) + '</div>' : '') +\n      '</div>' +\n      '<div class=\"row-actions\">' +\n        '<button class=\"btn-link-text\" data-copy=\"' + c.id + '\">Copy</button>' +\n        '<button class=\"btn-link-text\" data-edit=\"' + c.id + '\">Edit</button>' +\n        '<button class=\"btn-danger-text\" data-del=\"' + c.id + '\">Delete</button>' +\n      '</div>' +\n    '</li>';\n  }).join('');\n\n  list.querySelectorAll('[data-copy]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var c = commands.find(function(x){ return x.id === btn.getAttribute('data-copy'); });\n      if (!c) return;\n      navigator.clipboard.writeText(c.cmd).then(function(){ showToast('Command copied'); });\n    });\n  });\n  list.querySelectorAll('[data-edit]').forEach(function(btn){\n    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });\n  });\n  list.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      var c = commands.find(function(x){ return x.id === id; });\n      if (!c) return;\n      if (!confirm('Delete this command entry?')) return;\n      commands = commands.filter(function(x){ return x.id !== id; });\n      save(commands);\n      if (editingId === id) clearForm();\n      renderList();\n    });\n  });\n}\n\ndocument.getElementById('searchInput').addEventListener('input', renderList);\ndocument.getElementById('osFilter').addEventListener('change', renderList);\n\nrenderList();\n<\/script>\n</body>\n</html>\n";
  const ONBOARDING_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Onboarding & Offboarding</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Onboarding &amp; <span>Offboarding</span></h1>\n      </div>\n    </div>\n    <div class=\"tag\">Checklists</div>\n  </div>\n  <div style=\"display:grid;grid-template-columns:320px minmax(0,1fr);gap:20px;align-items:start;\">\n  <div>\n    <div class=\"card\">\n      <h2>New checklist</h2>\n      <div class=\"field-row\">\n        <div class=\"field\"><label>Employee name</label><input type=\"text\" id=\"nf-name\" placeholder=\"e.g. Jordan Alvarez\"></div>\n      </div>\n      <div class=\"field-row\">\n        <div class=\"field\" style=\"max-width:140px;\"><label>Type</label>\n          <select id=\"nf-type\"><option value=\"onboarding\">Onboarding</option><option value=\"offboarding\">Offboarding</option></select>\n        </div>\n        <div class=\"field\"><label>Client / department</label><input type=\"text\" id=\"nf-dept\" placeholder=\"e.g. Alamo Roofing Co.\"></div>\n      </div>\n      <div class=\"btn-row\">\n        <button class=\"primary\" id=\"nf-save\">Create checklist</button>\n      </div>\n    </div>\n    <div class=\"card\">\n      <h2>Checklists <span id=\"listCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n      <ul class=\"row-list\" id=\"checklistIndex\"></ul>\n    </div>\n  </div>\n\n  <div>\n    <div class=\"card\" id=\"detailCard\" style=\"display:none;\">\n      <h2><span id=\"detailTitle\">-</span><button class=\"btn-danger-text\" id=\"deleteBtn\">Delete checklist</button></h2>\n      <div class=\"row-meta\" style=\"margin-bottom:10px;\">\n        <span id=\"detailMeta\"></span>\n      </div>\n      <div style=\"background:var(--panel-2);border-radius:6px;height:8px;overflow:hidden;margin-bottom:16px;\">\n        <div id=\"progressBar\" style=\"height:100%;background:var(--brand-accent);width:0%;transition:width 0.2s;\"></div>\n      </div>\n      <ul class=\"row-list\" id=\"itemList\"></ul>\n      <div class=\"field-row\" style=\"margin-top:12px;\">\n        <div class=\"field\"><label>Add custom item</label><input type=\"text\" id=\"customItemInput\" placeholder=\"e.g. Return company laptop\"></div>\n      </div>\n      <div class=\"btn-row\">\n        <button id=\"addItemBtn\">Add item</button>\n      </div>\n    </div>\n    <div class=\"card\" id=\"emptyCard\"><div class=\"empty-note\">Create or select a checklist to get started.</div></div>\n  </div>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-onboard-offboard-v1';\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nvar ONBOARD_ITEMS = [\n  'Create AD / Entra ID account',\n  'Assign email mailbox and license',\n  'Add to relevant security groups / distribution lists',\n  'Provision hardware (laptop, monitor, peripherals)',\n  'Install standard software image',\n  'Set up MFA / security key',\n  'Grant access to line-of-business applications',\n  'Add to phone system / voicemail',\n  'Schedule IT orientation with new hire',\n  'Add to asset inventory'\n];\nvar OFFBOARD_ITEMS = [\n  'Disable AD / Entra ID account',\n  'Revoke all active sessions / force sign-out',\n  'Remove from security groups / distribution lists',\n  'Forward or archive mailbox per company policy',\n  'Reclaim software licenses',\n  'Collect company hardware',\n  'Revoke building/VPN/remote access',\n  'Remove from phone system',\n  'Update asset inventory (reassign or retire hardware)',\n  'Notify manager/HR that offboarding is complete'\n];\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar checklists = load();\nvar activeId = checklists.length ? checklists[0].id : null;\n\ndocument.getElementById('nf-save').addEventListener('click', function(){\n  var name = document.getElementById('nf-name').value.trim();\n  if (!name) { document.getElementById('nf-name').focus(); return; }\n  var type = document.getElementById('nf-type').value;\n  var dept = document.getElementById('nf-dept').value.trim();\n  var baseItems = type === 'onboarding' ? ONBOARD_ITEMS : OFFBOARD_ITEMS;\n  var rec = {\n    id: uid(),\n    name: name,\n    type: type,\n    dept: dept,\n    created: new Date().toISOString().slice(0,10),\n    items: baseItems.map(function(t){ return {id: uid(), text: t, done: false}; })\n  };\n  checklists.unshift(rec);\n  save(checklists);\n  activeId = rec.id;\n  document.getElementById('nf-name').value = '';\n  document.getElementById('nf-dept').value = '';\n  renderAll();\n  showToast('Checklist created');\n});\n\nfunction renderIndex(){\n  var list = document.getElementById('checklistIndex');\n  document.getElementById('listCount').textContent = '(' + checklists.length + ')';\n  if (!checklists.length) {\n    list.innerHTML = '<div class=\"empty-note\">No checklists yet.</div>';\n    return;\n  }\n  list.innerHTML = checklists.map(function(c){\n    var done = c.items.filter(function(i){ return i.done; }).length;\n    var pct = c.items.length ? Math.round((done / c.items.length) * 100) : 0;\n    var typeColor = c.type === 'onboarding' ? 'var(--ok)' : 'var(--warn)';\n    return '<li class=\"row-item\" data-id=\"' + c.id + '\" style=\"cursor:pointer;' + (c.id === activeId ? 'background:var(--panel-2);border-radius:6px;' : '') + '\">' +\n      '<span class=\"row-dot\" style=\"background:' + typeColor + '\"></span>' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\">' + esc(c.name) + '</div>' +\n        '<div class=\"row-meta\"><span>' + (c.type === 'onboarding' ? 'Onboarding' : 'Offboarding') + '</span><span>' + pct + '% complete</span></div>' +\n      '</div>' +\n    '</li>';\n  }).join('');\n  list.querySelectorAll('[data-id]').forEach(function(li){\n    li.addEventListener('click', function(){ activeId = li.getAttribute('data-id'); renderAll(); });\n  });\n}\n\nfunction renderDetail(){\n  var c = checklists.find(function(x){ return x.id === activeId; });\n  var detailCard = document.getElementById('detailCard');\n  var emptyCard = document.getElementById('emptyCard');\n  if (!c) { detailCard.style.display = 'none'; emptyCard.style.display = 'block'; return; }\n  detailCard.style.display = 'block';\n  emptyCard.style.display = 'none';\n\n  document.getElementById('detailTitle').textContent = c.name + ' \\u2014 ' + (c.type === 'onboarding' ? 'Onboarding' : 'Offboarding');\n  document.getElementById('detailMeta').textContent = (c.dept ? c.dept + ' \\u00b7 ' : '') + 'Created ' + c.created;\n\n  var done = c.items.filter(function(i){ return i.done; }).length;\n  var pct = c.items.length ? Math.round((done / c.items.length) * 100) : 0;\n  document.getElementById('progressBar').style.width = pct + '%';\n\n  var itemList = document.getElementById('itemList');\n  itemList.innerHTML = c.items.map(function(i){\n    return '<li class=\"row-item\" style=\"padding:8px 4px;\">' +\n      '<label style=\"display:flex;align-items:center;gap:10px;flex:1;cursor:pointer;font-size:13px;' + (i.done ? 'color:var(--text-faint);text-decoration:line-through;' : '') + '\">' +\n        '<input type=\"checkbox\" data-item=\"' + i.id + '\" ' + (i.done ? 'checked' : '') + ' style=\"width:16px;height:16px;\">' +\n        esc(i.text) +\n      '</label>' +\n      '<button class=\"btn-danger-text\" data-delitem=\"' + i.id + '\">Remove</button>' +\n    '</li>';\n  }).join('');\n\n  itemList.querySelectorAll('[data-item]').forEach(function(cb){\n    cb.addEventListener('change', function(){\n      var item = c.items.find(function(x){ return x.id === cb.getAttribute('data-item'); });\n      if (item) item.done = cb.checked;\n      save(checklists);\n      renderAll();\n    });\n  });\n  itemList.querySelectorAll('[data-delitem]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      c.items = c.items.filter(function(x){ return x.id !== btn.getAttribute('data-delitem'); });\n      save(checklists);\n      renderAll();\n    });\n  });\n}\n\ndocument.getElementById('addItemBtn').addEventListener('click', function(){\n  var c = checklists.find(function(x){ return x.id === activeId; });\n  if (!c) return;\n  var val = document.getElementById('customItemInput').value.trim();\n  if (!val) return;\n  c.items.push({id: uid(), text: val, done: false});\n  save(checklists);\n  document.getElementById('customItemInput').value = '';\n  renderAll();\n});\n\ndocument.getElementById('deleteBtn').addEventListener('click', function(){\n  var c = checklists.find(function(x){ return x.id === activeId; });\n  if (!c) return;\n  if (!confirm('Delete the checklist for \"' + c.name + '\"? This can\\'t be undone.')) return;\n  checklists = checklists.filter(function(x){ return x.id !== activeId; });\n  save(checklists);\n  activeId = checklists.length ? checklists[0].id : null;\n  renderAll();\n});\n\nfunction renderAll(){\n  renderIndex();\n  renderDetail();\n}\nrenderAll();\n<\/script>\n</body>\n</html>\n";
  const BACKUP_LOG_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Backup Verification Log</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Backup <span>Verification</span> Log</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Did it actually run?</div>\n  </div>\n  <div class=\"card\">\n    <h2 id=\"formTitle\">Log a verification</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Client / job</label><input type=\"text\" id=\"bf-job\" placeholder=\"e.g. Alamo Roofing Co. - nightly file server backup\"></div>\n      <div class=\"field\" style=\"max-width:160px;\"><label>Date checked</label><input type=\"date\" id=\"bf-date\"></div>\n      <div class=\"field\" style=\"max-width:170px;\"><label>Result</label>\n        <select id=\"bf-status\"><option>Success</option><option>Success with warnings</option><option>Failed</option><option>Not checked</option></select>\n      </div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Verified by</label><input type=\"text\" id=\"bf-verifier\" placeholder=\"e.g. J. Alvarez\"></div>\n      <div class=\"field\"><label>Notes</label><input type=\"text\" id=\"bf-notes\" placeholder=\"Job size, duration, restore test done, errors seen, etc.\"></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"bf-save\">Add entry</button>\n      <button id=\"bf-cancel\" style=\"display:none;\">Cancel edit</button>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Log <span id=\"bkCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <div class=\"toolbar\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Search by client/job or notes\">\n      <select id=\"statusFilter\"><option value=\"\">All results</option><option>Success</option><option>Success with warnings</option><option>Failed</option><option>Not checked</option></select>\n      <button id=\"exportBtn\">Export CSV</button>\n    </div>\n    <table>\n      <thead><tr><th>Date</th><th>Client / job</th><th>Result</th><th>Verified by</th><th>Notes</th><th></th></tr></thead>\n      <tbody id=\"bkTable\"></tbody>\n    </table>\n    <div class=\"hint\" id=\"emptyNote\"></div>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-backup-log-v1';\nvar STATUS_BADGE = { 'Success':'badge-ok', 'Success with warnings':'badge-warn', 'Failed':'badge-bad', 'Not checked':'badge-dim' };\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar entries = load();\nvar editingId = null;\n\nfunction todayISO(){ return new Date().toISOString().slice(0,10); }\ndocument.getElementById('bf-date').value = todayISO();\n\nfunction clearForm(){\n  ['bf-job','bf-verifier','bf-notes'].forEach(function(id){ document.getElementById(id).value = ''; });\n  document.getElementById('bf-date').value = todayISO();\n  document.getElementById('bf-status').value = 'Success';\n  editingId = null;\n  document.getElementById('formTitle').textContent = 'Log a verification';\n  document.getElementById('bf-save').textContent = 'Add entry';\n  document.getElementById('bf-cancel').style.display = 'none';\n}\nfunction startEdit(id){\n  var e = entries.find(function(x){ return x.id === id; });\n  if (!e) return;\n  editingId = id;\n  document.getElementById('bf-job').value = e.job;\n  document.getElementById('bf-date').value = e.date || todayISO();\n  document.getElementById('bf-status').value = e.status;\n  document.getElementById('bf-verifier').value = e.verifier || '';\n  document.getElementById('bf-notes').value = e.notes || '';\n  document.getElementById('formTitle').textContent = 'Edit entry';\n  document.getElementById('bf-save').textContent = 'Save changes';\n  document.getElementById('bf-cancel').style.display = 'inline-block';\n  window.scrollTo({top:0, behavior:'smooth'});\n}\n\ndocument.getElementById('bf-save').addEventListener('click', function(){\n  var job = document.getElementById('bf-job').value.trim();\n  if (!job) { document.getElementById('bf-job').focus(); return; }\n  var rec = {\n    id: editingId || uid(),\n    job: job,\n    date: document.getElementById('bf-date').value || todayISO(),\n    status: document.getElementById('bf-status').value,\n    verifier: document.getElementById('bf-verifier').value.trim(),\n    notes: document.getElementById('bf-notes').value.trim()\n  };\n  if (editingId) { entries = entries.map(function(x){ return x.id === editingId ? rec : x; }); }\n  else { entries.unshift(rec); }\n  save(entries);\n  clearForm();\n  renderTable();\n  showToast(editingId ? 'Entry updated' : 'Entry logged');\n});\ndocument.getElementById('bf-cancel').addEventListener('click', clearForm);\n\nfunction filtered(){\n  var q = document.getElementById('searchInput').value.trim().toLowerCase();\n  var statusF = document.getElementById('statusFilter').value;\n  return entries.filter(function(e){\n    if (statusF && e.status !== statusF) return false;\n    if (q) {\n      var hay = [e.job, e.notes, e.verifier].join(' ').toLowerCase();\n      if (hay.indexOf(q) === -1) return false;\n    }\n    return true;\n  }).sort(function(a,b){ return new Date(b.date) - new Date(a.date); });\n}\n\nfunction renderTable(){\n  var tbody = document.getElementById('bkTable');\n  var items = filtered();\n  document.getElementById('bkCount').textContent = '(' + entries.length + ' total)';\n  document.getElementById('emptyNote').textContent = items.length ? '' :\n    (entries.length === 0 ? 'No verifications logged yet.' : 'No entries match this filter.');\n  tbody.innerHTML = items.map(function(e){\n    return '<tr data-id=\"' + e.id + '\">' +\n      '<td>' + esc(e.date) + '</td>' +\n      '<td>' + esc(e.job) + '</td>' +\n      '<td><span class=\"badge ' + (STATUS_BADGE[e.status]||'badge-dim') + '\">' + esc(e.status) + '</span></td>' +\n      '<td>' + esc(e.verifier || '-') + '</td>' +\n      '<td>' + esc(e.notes || '') + '</td>' +\n      '<td style=\"white-space:nowrap;\"><button class=\"btn-link-text\" data-edit=\"' + e.id + '\">Edit</button> ' +\n      '<button class=\"btn-danger-text\" data-del=\"' + e.id + '\">Delete</button></td>' +\n    '</tr>';\n  }).join('');\n\n  tbody.querySelectorAll('[data-edit]').forEach(function(btn){\n    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });\n  });\n  tbody.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      if (!confirm('Delete this log entry?')) return;\n      entries = entries.filter(function(x){ return x.id !== id; });\n      save(entries);\n      if (editingId === id) clearForm();\n      renderTable();\n    });\n  });\n}\n\ndocument.getElementById('searchInput').addEventListener('input', renderTable);\ndocument.getElementById('statusFilter').addEventListener('change', renderTable);\n\ndocument.getElementById('exportBtn').addEventListener('click', function(){\n  if (!entries.length) { showToast('Nothing to export'); return; }\n  var header = ['Date','Client/Job','Result','Verified By','Notes'];\n  var rows = entries.map(function(e){\n    return [e.date, e.job, e.status, e.verifier, e.notes].map(function(v){\n      var s = (v || '').toString().replace(/\"/g, '\"\"');\n      return '\"' + s + '\"';\n    }).join(',');\n  });\n  var csv = header.join(',') + '\\n' + rows.join('\\n');\n  var blob = new Blob([csv], {type:'text/csv'});\n  var a = document.createElement('a');\n  a.href = URL.createObjectURL(blob);\n  a.download = 'backup-verification-log.csv';\n  a.click();\n});\n\nrenderTable();\n<\/script>\n</body>\n</html>\n";
  const POSTMORTEM_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Incident Postmortem Generator</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Incident <span>Postmortem</span> Generator</h1>\n      </div>\n    </div>\n    <div class=\"tag\">Report creator</div>\n  </div>\n  <div style=\"display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;\">\n  <div>\n\n  <div class=\"card\">\n    <h2>Incident details</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Incident title</label><input type=\"text\" id=\"pf-title\" placeholder=\"e.g. Email delivery outage - Contoso\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Date</label><input type=\"date\" id=\"pf-date\"></div>\n      <div class=\"field\" style=\"max-width:170px;\"><label>Severity</label>\n        <select id=\"pf-severity\"><option>P1 - Critical</option><option>P2 - High</option><option>P3 - Normal</option></select>\n      </div>\n      <div class=\"field\" style=\"max-width:150px;\"><label>Duration</label><input type=\"text\" id=\"pf-duration\" placeholder=\"e.g. 2h 15m\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Systems / clients affected</label><input type=\"text\" id=\"pf-affected\" placeholder=\"e.g. Exchange Online, all users at Alamo Roofing\"></div>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Timeline</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Events, one per line</label><textarea id=\"pf-timeline\" rows=\"6\" placeholder=\"e.g.&#10;14:02 - First alert received&#10;14:10 - Confirmed outage, incident opened&#10;14:45 - Root cause identified&#10;15:20 - Fix deployed&#10;15:30 - Confirmed resolved\"></textarea></div>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Root cause & resolution</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Root cause</label><textarea id=\"pf-rootcause\" placeholder=\"What actually caused this\"></textarea></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Resolution</label><textarea id=\"pf-resolution\" placeholder=\"What fixed it\"></textarea></div>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Impact</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Impact summary</label><textarea id=\"pf-impact\" placeholder=\"Who/what was affected and how badly\"></textarea></div>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Action items</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>One per line - will be numbered automatically</label><textarea id=\"pf-actions\" placeholder=\"e.g.&#10;Add monitoring alert for this failure mode&#10;Document runbook for this scenario&#10;Follow up with vendor on root cause\"></textarea></div>\n    </div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Lessons learned</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>What we'd do differently</label><textarea id=\"pf-lessons\" placeholder=\"Optional, but valuable for next time\"></textarea></div>\n    </div>\n  </div>\n\n  <div class=\"btn-row\" style=\"margin-bottom:8px;\">\n    <button class=\"primary\" id=\"genBtn\">Generate report</button>\n    <button id=\"clearBtn\">Clear form</button>\n  </div>\n  <div class=\"hint\" style=\"margin-bottom:40px;\">Draft auto-saves in this browser as you type.<span id=\"savedAt\"></span></div>\n\n  </div>\n  <div>\n    <div class=\"card\" style=\"position:sticky;top:20px;\">\n      <h2>Generated report</h2>\n      <div class=\"btn-row\" style=\"margin-bottom:10px;\">\n        <button id=\"copyBtn\">Copy</button>\n        <button id=\"downloadBtn\">Download .txt</button>\n      </div>\n      <div class=\"hint\" id=\"copiedMsg\"></div>\n      <pre id=\"output\" style=\"font-family:'IBM Plex Mono',monospace;font-size:12.5px;line-height:1.65;color:#06131b;white-space:pre-wrap;background:var(--panel-2);border:1px solid var(--line);border-radius:6px;padding:16px;margin:0;max-height:70vh;overflow-y:auto;\"><span class=\"empty-note\">Fill in the form and click \"Generate report\" to build it here.</span></pre>\n    </div>\n  </div>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar DRAFT_KEY = 'msp-dashboard-postmortem-draft-v1';\nvar DRAFT_FIELDS = ['pf-title','pf-date','pf-severity','pf-duration','pf-affected','pf-timeline','pf-rootcause','pf-resolution','pf-impact','pf-actions','pf-lessons'];\n\nfunction todayISO(){ return new Date().toISOString().slice(0,10); }\n\nvar draft = null;\ntry {\n  var raw = localStorage.getItem(DRAFT_KEY);\n  if (raw) draft = JSON.parse(raw);\n} catch(e) { /* start fresh */ }\n\ndocument.getElementById('pf-date').value = (draft && draft['pf-date']) || todayISO();\nDRAFT_FIELDS.forEach(function(id){\n  if (id === 'pf-date') return;\n  var el = document.getElementById(id);\n  if (el && draft && draft[id] !== undefined) el.value = draft[id];\n});\n\nfunction updateSavedAt(){\n  var el = document.getElementById('savedAt');\n  if (el) el.textContent = ' \\u2014 last saved ' + new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit', second:'2-digit' });\n}\nif (draft) updateSavedAt();\n\nfunction saveDraft(){\n  try {\n    var out = {};\n    DRAFT_FIELDS.forEach(function(id){\n      var el = document.getElementById(id);\n      if (el) out[id] = el.value;\n    });\n    localStorage.setItem(DRAFT_KEY, JSON.stringify(out));\n    updateSavedAt();\n  } catch(e) { /* storage unavailable */ }\n}\nDRAFT_FIELDS.forEach(function(id){\n  var el = document.getElementById(id);\n  if (el) el.addEventListener('input', saveDraft);\n});\n\nfunction linesOrNone(val){\n  var lines = (val||'').split('\\n').map(function(l){ return l.trim(); }).filter(Boolean);\n  return lines.length ? lines.join('\\n') : 'None';\n}\nfunction numberedOrNone(val){\n  var lines = (val||'').split('\\n').map(function(l){ return l.trim(); }).filter(Boolean);\n  if (!lines.length) return 'None';\n  return lines.map(function(l,i){ return (i+1) + '. ' + l; }).join('\\n');\n}\n\nfunction buildReportText(){\n  var title = document.getElementById('pf-title').value.trim() || 'Untitled incident';\n  var date = document.getElementById('pf-date').value || '____-__-__';\n  var severity = document.getElementById('pf-severity').value;\n  var duration = document.getElementById('pf-duration').value.trim() || '____________';\n  var affected = document.getElementById('pf-affected').value.trim() || '____________';\n  var timeline = linesOrNone(document.getElementById('pf-timeline').value);\n  var rootcause = document.getElementById('pf-rootcause').value.trim() || 'Not yet determined';\n  var resolution = document.getElementById('pf-resolution').value.trim() || 'Not yet documented';\n  var impact = document.getElementById('pf-impact').value.trim() || 'Not yet documented';\n  var actions = numberedOrNone(document.getElementById('pf-actions').value);\n  var lessons = document.getElementById('pf-lessons').value.trim() || 'None recorded';\n\n  return '=== Incident Postmortem: ' + title + ' ===\\n' +\n    'Date: ' + date + '\\nSeverity: ' + severity + '\\nDuration: ' + duration + '\\n' +\n    'Systems/Clients Affected: ' + affected + '\\n\\n' +\n    '--- Timeline ---\\n' + timeline + '\\n\\n' +\n    '--- Impact ---\\n' + impact + '\\n\\n' +\n    '--- Root Cause ---\\n' + rootcause + '\\n\\n' +\n    '--- Resolution ---\\n' + resolution + '\\n\\n' +\n    '--- Action Items ---\\n' + actions + '\\n\\n' +\n    '--- Lessons Learned ---\\n' + lessons;\n}\n\ndocument.getElementById('genBtn').addEventListener('click', function(){\n  document.getElementById('output').textContent = buildReportText();\n  document.getElementById('copiedMsg').textContent = '';\n});\n\ndocument.getElementById('copyBtn').addEventListener('click', function(){\n  var text = document.getElementById('output').textContent;\n  if (!text || text.indexOf('Fill in the form') !== -1) return;\n  navigator.clipboard.writeText(text).then(function(){\n    var msg = document.getElementById('copiedMsg');\n    msg.textContent = 'Copied to clipboard';\n    setTimeout(function(){ msg.textContent = ''; }, 2000);\n  });\n});\n\ndocument.getElementById('downloadBtn').addEventListener('click', function(){\n  var text = document.getElementById('output').textContent;\n  if (!text || text.indexOf('Fill in the form') !== -1) return;\n  var dateVal = document.getElementById('pf-date').value || 'report';\n  var blob = new Blob([text], {type:'text/plain'});\n  var a = document.createElement('a');\n  a.href = URL.createObjectURL(blob);\n  a.download = 'postmortem-' + dateVal + '.txt';\n  a.click();\n});\n\ndocument.getElementById('clearBtn').addEventListener('click', function(){\n  if (!confirm('Clear the whole form? This can\\'t be undone.')) return;\n  DRAFT_FIELDS.forEach(function(id){ var el = document.getElementById(id); if (el) el.value = ''; });\n  document.getElementById('pf-date').value = todayISO();\n  document.getElementById('pf-severity').value = 'P1 - Critical';\n  document.getElementById('output').innerHTML = '<span class=\"empty-note\">Fill in the form and click \"Generate report\" to build it here.</span>';\n  try { localStorage.removeItem(DRAFT_KEY); } catch(e) { /* ignore */ }\n});\n<\/script>\n</body>\n</html>\n";
  const HEALTH_SCORECARD_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>__BRAND_NAME__ - Client Health Scorecard</title>\n<style>:root{--brand-orange:__BRAND_ACCENT__ !important;--brand-accent:__BRAND_ACCENT__ !important;}</style>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');\n  :root{\n    --bg:#14171c; --panel:#1b1f27; --panel-2:#e4f5f9; --line:#2b303b; --line-soft:#262a34;\n    --text:#e7e9ee; --text-dim:#9aa1ad; --text-faint:#626a78;\n    --ok:#17744a; --warn:#7a5200; --bad:#b42318; --brand-accent:#d9333f;\n  }\n  *{box-sizing:border-box;}\n  body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;padding:28px 20px 60px;}\n  .wrap{max-width:1180px;margin:0 auto;}\n  .masthead{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px;flex-wrap:wrap;gap:8px;}\n  .brand-block{display:flex;align-items:center;gap:16px;}\n  .brand-logo{height:46px;width:auto;display:block;}\n  .brand-divider{width:1px;height:30px;background:var(--line);}\n  .brand-text{display:flex;flex-direction:column;gap:1px;}\n  .brand-text .co-name{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:600;color:var(--text);letter-spacing:0.02em;}\n  .masthead h1{font-family:'IBM Plex Mono',monospace;font-size:15px;font-weight:500;letter-spacing:0.02em;margin:0;color:var(--text-dim);}\n  .masthead h1 span{color:var(--brand-accent);}\n  .masthead .tag{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-faint);letter-spacing:0.08em;text-transform:uppercase;}\n\n  .card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;margin-bottom:16px;}\n  .card h2{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 14px;padding-bottom:8px;border-bottom:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;}\n\n  .field-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;}\n  .field{flex:1;min-width:150px;display:flex;flex-direction:column;gap:5px;}\n  .field label{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.06em;}\n  input[type=text], input[type=date], input[type=number], textarea, select{\n    background:var(--panel-2);border:1px solid var(--line);color:var(--text);border-radius:4px;\n    padding:8px 10px;font-family:'Inter',sans-serif;font-size:13.5px;width:100%;\n  }\n  input:focus, textarea:focus, select:focus{outline:none;border-color:var(--brand-accent);}\n  textarea{resize:vertical;min-height:56px;}\n\n  .btn-row{display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;align-items:center;}\n  button{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;padding:9px 16px;border-radius:4px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);cursor:pointer;}\n  button:hover{border-color:var(--text-faint);}\n  button.primary{background:var(--brand-accent);border-color:var(--brand-accent);color:#fff;}\n  button.primary:hover{filter:brightness(1.08);}\n  button:active{transform:scale(0.98);}\n  .btn-danger-text{background:none;border:none;color:var(--bad);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n  .btn-link-text{background:none;border:none;color:var(--text-dim);font-size:12px;cursor:pointer;font-weight:600;padding:2px 4px;}\n\n  .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}\n  .toolbar input[type=text]{flex:2;min-width:180px;}\n  .toolbar select{flex:1;min-width:130px;}\n\n  .row-list{list-style:none;margin:0;padding:0;}\n  .row-item{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line-soft);font-size:13px;}\n  .row-item:last-child{border-bottom:none;}\n  .row-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:5px;}\n  .row-main{flex:1;min-width:0;}\n  .row-title{font-weight:600;font-size:13.5px;}\n  .row-sub{font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--text-faint);margin-top:2px;}\n  .row-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .row-meta span b{color:var(--text);font-weight:500;}\n  .row-notes{margin-top:6px;font-size:12px;color:var(--text-dim);}\n  .badge{font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0;}\n  .badge-ok{background:#ddf5e6;color:var(--ok);}\n  .badge-warn{background:#fff1cc;color:var(--warn);}\n  .badge-bad{background:#fde0e0;color:var(--bad);}\n  .badge-dim{background:var(--panel-2);color:var(--text-faint);}\n  .row-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0;align-items:flex-end;}\n  .empty-note{color:var(--text-faint);font-size:13px;padding:12px 4px;}\n  .hint{font-size:11px;color:var(--text-faint);margin-top:8px;}\n  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;font-size:12.5px;margin-bottom:4px;}\n  .kv .k{color:var(--text-faint);font-family:'IBM Plex Mono',monospace;font-size:11.5px;}\n  .kv .v{font-family:'IBM Plex Mono',monospace;word-break:break-all;}\n  table{width:100%;border-collapse:collapse;font-size:12.5px;}\n  th{text-align:left;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.04em;padding:6px 8px;border-bottom:1px solid var(--line);}\n  td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;}\n  tr:last-child td{border-bottom:none;}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--panel-2);border:1px solid var(--brand-accent);color:var(--text);padding:9px 16px;border-radius:7px;font-size:12.5px;font-family:'IBM Plex Mono',monospace;opacity:0;pointer-events:none;transition:opacity 0.2s;}\n  .toast.show{opacity:1;}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"masthead\">\n    <div class=\"brand-block\">\n      <img src=\"__BRAND_LOGO_DATA__\" alt=\"__BRAND_NAME__\" class=\"brand-logo\">\n      <div class=\"brand-divider\"></div>\n      <div class=\"brand-text\">\n        <span class=\"co-name\">__BRAND_NAME__</span>\n        <h1>Client <span>Health</span> Scorecard</h1>\n      </div>\n    </div>\n    <div class=\"tag\">QBR reference</div>\n  </div>\n  <div class=\"card\">\n    <h2 id=\"formTitle\">Add / update scorecard</h2>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Client</label><input type=\"text\" id=\"sf-client\" placeholder=\"e.g. Alamo Roofing Co.\"></div>\n      <div class=\"field\" style=\"max-width:170px;\"><label>Period</label><input type=\"text\" id=\"sf-period\" placeholder=\"e.g. Q3 2026\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Ticket volume this period</label><input type=\"number\" id=\"sf-tickets\" placeholder=\"e.g. 14\"></div>\n      <div class=\"field\"><label>Uptime % (0-100)</label><input type=\"number\" id=\"sf-uptime\" placeholder=\"e.g. 99.8\"></div>\n      <div class=\"field\"><label>Satisfaction (1-10)</label><input type=\"number\" id=\"sf-csat\" placeholder=\"e.g. 8\" min=\"1\" max=\"10\"></div>\n      <div class=\"field\"><label>Security posture (1-10)</label><input type=\"number\" id=\"sf-security\" placeholder=\"e.g. 7\" min=\"1\" max=\"10\"></div>\n    </div>\n    <div class=\"field-row\">\n      <div class=\"field\"><label>Notes for QBR</label><textarea id=\"sf-notes\" placeholder=\"Open items, upsell opportunities, risks to flag\"></textarea></div>\n    </div>\n    <div class=\"btn-row\">\n      <button class=\"primary\" id=\"sf-save\">Add scorecard</button>\n      <button id=\"sf-cancel\" style=\"display:none;\">Cancel edit</button>\n    </div>\n    <div class=\"hint\">Health score weights: uptime 35% &middot; security posture 30% &middot; satisfaction 25% &middot; ticket volume (inverse, lower is better) 10%. A starting point for the QBR conversation, not a final grade.</div>\n  </div>\n\n  <div class=\"card\">\n    <h2>Scorecards <span id=\"scCount\" style=\"text-transform:none;font-weight:400;letter-spacing:0;\"></span></h2>\n    <div class=\"toolbar\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Search by client or period\">\n      <select id=\"statusFilter\"><option value=\"\">All health levels</option><option value=\"healthy\">Healthy</option><option value=\"watch\">Watch</option><option value=\"risk\">At risk</option></select>\n    </div>\n    <ul class=\"row-list\" id=\"scList\"></ul>\n  </div>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n<script>\nfunction showToast(msg){\n  var el = document.getElementById('toast');\n  el.textContent = msg;\n  el.classList.add('show');\n  clearTimeout(el._t);\n  el._t = setTimeout(function(){ el.classList.remove('show'); }, 1800);\n}\n<\/script>\n<script>\nvar STORE_KEY = 'msp-dashboard-health-scorecard-v1';\n\nfunction uid(){ return Math.random().toString(36).slice(2,9); }\nfunction esc(str){ var d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }\nfunction clamp(n, lo, hi){ return Math.max(lo, Math.min(hi, n)); }\n\nfunction load(){\n  try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); }\n  catch(e) { /* fall through */ }\n  return [];\n}\nfunction save(list){\n  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }\n  catch(e) { console.error(e); return false; }\n}\n\nvar cards = load();\nvar editingId = null;\n\nfunction computeScore(c){\n  var uptime = clamp(Number(c.uptime) || 0, 0, 100);\n  var csat = clamp(Number(c.csat) || 0, 0, 10) * 10;\n  var security = clamp(Number(c.security) || 0, 0, 10) * 10;\n  var tickets = Number(c.tickets) || 0;\n  // Inverse ticket score: 0 tickets = 100, scales down, floors at 0 by 40 tickets\n  var ticketScore = clamp(100 - (tickets * 2.5), 0, 100);\n  var score = (uptime * 0.35) + (security * 0.30) + (csat * 0.25) + (ticketScore * 0.10);\n  return Math.round(score);\n}\nfunction levelOf(score){\n  if (score >= 80) return 'healthy';\n  if (score >= 60) return 'watch';\n  return 'risk';\n}\nfunction levelBadge(score){\n  var lvl = levelOf(score);\n  if (lvl === 'healthy') return '<span class=\"badge badge-ok\">Healthy - ' + score + '</span>';\n  if (lvl === 'watch') return '<span class=\"badge badge-warn\">Watch - ' + score + '</span>';\n  return '<span class=\"badge badge-bad\">At risk - ' + score + '</span>';\n}\nfunction dotColor(score){\n  var lvl = levelOf(score);\n  if (lvl === 'healthy') return 'var(--ok)';\n  if (lvl === 'watch') return 'var(--warn)';\n  return 'var(--bad)';\n}\n\nfunction clearForm(){\n  ['sf-client','sf-period','sf-tickets','sf-uptime','sf-csat','sf-security','sf-notes'].forEach(function(id){\n    document.getElementById(id).value = '';\n  });\n  editingId = null;\n  document.getElementById('formTitle').textContent = 'Add / update scorecard';\n  document.getElementById('sf-save').textContent = 'Add scorecard';\n  document.getElementById('sf-cancel').style.display = 'none';\n}\nfunction startEdit(id){\n  var c = cards.find(function(x){ return x.id === id; });\n  if (!c) return;\n  editingId = id;\n  document.getElementById('sf-client').value = c.client;\n  document.getElementById('sf-period').value = c.period || '';\n  document.getElementById('sf-tickets').value = c.tickets || '';\n  document.getElementById('sf-uptime').value = c.uptime || '';\n  document.getElementById('sf-csat').value = c.csat || '';\n  document.getElementById('sf-security').value = c.security || '';\n  document.getElementById('sf-notes').value = c.notes || '';\n  document.getElementById('formTitle').textContent = 'Edit scorecard';\n  document.getElementById('sf-save').textContent = 'Save changes';\n  document.getElementById('sf-cancel').style.display = 'inline-block';\n  window.scrollTo({top:0, behavior:'smooth'});\n}\n\ndocument.getElementById('sf-save').addEventListener('click', function(){\n  var client = document.getElementById('sf-client').value.trim();\n  if (!client) { document.getElementById('sf-client').focus(); return; }\n  var rec = {\n    id: editingId || uid(),\n    client: client,\n    period: document.getElementById('sf-period').value.trim(),\n    tickets: document.getElementById('sf-tickets').value,\n    uptime: document.getElementById('sf-uptime').value,\n    csat: document.getElementById('sf-csat').value,\n    security: document.getElementById('sf-security').value,\n    notes: document.getElementById('sf-notes').value.trim()\n  };\n  if (editingId) { cards = cards.map(function(x){ return x.id === editingId ? rec : x; }); }\n  else { cards.unshift(rec); }\n  save(cards);\n  clearForm();\n  renderList();\n  showToast(editingId ? 'Scorecard updated' : 'Scorecard added');\n});\ndocument.getElementById('sf-cancel').addEventListener('click', clearForm);\n\nfunction filtered(){\n  var q = document.getElementById('searchInput').value.trim().toLowerCase();\n  var lvlF = document.getElementById('statusFilter').value;\n  return cards.filter(function(c){\n    if (lvlF && levelOf(computeScore(c)) !== lvlF) return false;\n    if (q) {\n      var hay = [c.client, c.period].join(' ').toLowerCase();\n      if (hay.indexOf(q) === -1) return false;\n    }\n    return true;\n  });\n}\n\nfunction renderList(){\n  var list = document.getElementById('scList');\n  var items = filtered();\n  document.getElementById('scCount').textContent = '(' + cards.length + ' total)';\n  if (!items.length) {\n    list.innerHTML = '<div class=\"empty-note\">' + (cards.length === 0 ? 'No scorecards yet. Add the first one above.' : 'No scorecards match this filter.') + '</div>';\n    return;\n  }\n  list.innerHTML = items.map(function(c){\n    var score = computeScore(c);\n    return '<li class=\"row-item\" data-id=\"' + c.id + '\">' +\n      '<span class=\"row-dot\" style=\"background:' + dotColor(score) + '\"></span>' +\n      '<div class=\"row-main\">' +\n        '<div class=\"row-title\">' + esc(c.client) + (c.period ? ' <span class=\"row-sub\" style=\"display:inline;\">' + esc(c.period) + '</span>' : '') + '</div>' +\n        '<div class=\"row-meta\">' +\n          '<span>Uptime: <b>' + esc(c.uptime || '-') + '%</b></span>' +\n          '<span>Satisfaction: <b>' + esc(c.csat || '-') + '/10</b></span>' +\n          '<span>Security: <b>' + esc(c.security || '-') + '/10</b></span>' +\n          '<span>Tickets: <b>' + esc(c.tickets || '0') + '</b></span>' +\n        '</div>' +\n        (c.notes ? '<div class=\"row-notes\">' + esc(c.notes) + '</div>' : '') +\n      '</div>' +\n      levelBadge(score) +\n      '<div class=\"row-actions\">' +\n        '<button class=\"btn-link-text\" data-edit=\"' + c.id + '\">Edit</button>' +\n        '<button class=\"btn-danger-text\" data-del=\"' + c.id + '\">Delete</button>' +\n      '</div>' +\n    '</li>';\n  }).join('');\n\n  list.querySelectorAll('[data-edit]').forEach(function(btn){\n    btn.addEventListener('click', function(){ startEdit(btn.getAttribute('data-edit')); });\n  });\n  list.querySelectorAll('[data-del]').forEach(function(btn){\n    btn.addEventListener('click', function(){\n      var id = btn.getAttribute('data-del');\n      var c = cards.find(function(x){ return x.id === id; });\n      if (!c) return;\n      if (!confirm('Delete the scorecard for \"' + c.client + '\"?')) return;\n      cards = cards.filter(function(x){ return x.id !== id; });\n      save(cards);\n      if (editingId === id) clearForm();\n      renderList();\n    });\n  });\n}\n\ndocument.getElementById('searchInput').addEventListener('input', renderList);\ndocument.getElementById('statusFilter').addEventListener('change', renderList);\n\nrenderList();\n<\/script>\n</body>\n</html>\n";
  const linksFrame = document.getElementById('frame-links');
  const shiftFrame = document.getElementById('frame-shift');
  const notesFrame = document.getElementById('frame-notes');
  const assetsFrame = document.getElementById('frame-assets');
  const runbooksFrame = document.getElementById('frame-runbooks');
  const changelogFrame = document.getElementById('frame-changelog');
  const cybersecFrame = document.getElementById('frame-cybersec');
  const quarantineFrame = document.getElementById('frame-quarantine');
  const ticket_triageFrame = document.getElementById('frame-ticket-triage');
  const client_directoryFrame = document.getElementById('frame-client-directory');
  const subnet_calcFrame = document.getElementById('frame-subnet-calc');
  const licensesFrame = document.getElementById('frame-licenses');
  const maintenanceFrame = document.getElementById('frame-maintenance');
  const cheatsheetFrame = document.getElementById('frame-cheatsheet');
  const onboardingFrame = document.getElementById('frame-onboarding');
  const backup_logFrame = document.getElementById('frame-backup-log');
  const postmortemFrame = document.getElementById('frame-postmortem');
  const health_scorecardFrame = document.getElementById('frame-health-scorecard');
  linksFrame.srcdoc = applyBrand(LINKS_HTML);
  shiftFrame.srcdoc = applyBrand(SHIFT_HTML);
  notesFrame.srcdoc = applyBrand(NOTES_HTML);
  assetsFrame.srcdoc = applyBrand(ASSETS_HTML);
  runbooksFrame.srcdoc = applyBrand(RUNBOOK_HTML);
  changelogFrame.srcdoc = applyBrand(CHANGELOG_HTML);
  cybersecFrame.srcdoc = applyBrand(CYBERSEC_HTML);
  quarantineFrame.srcdoc = applyBrand(QUARANTINE_HTML);
  ticket_triageFrame.srcdoc = applyBrand(TICKET_TRIAGE_HTML);
  client_directoryFrame.srcdoc = applyBrand(CLIENT_DIRECTORY_HTML);
  subnet_calcFrame.srcdoc = applyBrand(SUBNET_CALC_HTML);
  licensesFrame.srcdoc = applyBrand(LICENSES_HTML);
  maintenanceFrame.srcdoc = applyBrand(MAINTENANCE_HTML);
  cheatsheetFrame.srcdoc = applyBrand(CHEATSHEET_HTML);
  onboardingFrame.srcdoc = applyBrand(ONBOARDING_HTML);
  backup_logFrame.srcdoc = applyBrand(BACKUP_LOG_HTML);
  postmortemFrame.srcdoc = applyBrand(POSTMORTEM_HTML);
  health_scorecardFrame.srcdoc = applyBrand(HEALTH_SCORECARD_HTML);

  const LAST_TAB_KEY = 'msp-dashboard-last-tab';
  let restoredTab = null;
  try { restoredTab = localStorage.getItem(LAST_TAB_KEY); } catch(e) { /* ignore */ }
  const validTargets = ['frame-overview', 'frame-links', 'frame-shift', 'frame-notes', 'frame-assets', 'frame-runbooks', 'frame-changelog', 'frame-ircc', 'frame-eha', 'frame-cybersec', 'frame-quarantine', 'frame-ticket-triage', 'frame-client-directory', 'frame-subnet-calc', 'frame-licenses', 'frame-maintenance', 'frame-cheatsheet', 'frame-onboarding', 'frame-backup-log', 'frame-postmortem', 'frame-health-scorecard'];
  const initialTarget = (restoredTab && validTargets.indexOf(restoredTab) !== -1) ? restoredTab : 'frame-overview';

  function activateTab(target){
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-target') === target));
    document.querySelectorAll('.app-frame').forEach(f => f.classList.toggle('active', f.id === target));
    try { localStorage.setItem(LAST_TAB_KEY, target); } catch(e) { /* ignore */ }
    if (target === 'frame-overview') renderOverview();
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.getAttribute('data-target')));
  });
  document.querySelectorAll('#frame-overview [data-jump]').forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.getAttribute('data-jump')));
  });

  activateTab(initialTarget);
  if (restoredTab && restoredTab !== 'frame-overview' && restoredTab !== 'frame-links') {
    const note = document.getElementById('bootNote');
    note.classList.add('show');
    setTimeout(() => note.classList.remove('show'), 2200);
  }

  // =================================================================
  // EXPORT / PRINT REPORT
  // All tool iframes above are loaded from blob: URLs created by this
  // page, so they share this page's localStorage origin. That lets us
  // read every tool's saved data directly here, with no cross-frame
  // messaging needed, and build one combined report.
  // =================================================================
  const EXPORT_SOURCES = [
    { key: 'links',     label: 'IT Link Directory' },
    { key: 'shift',     label: 'IT End-of-Shift Report' },
    { key: 'notes',     label: "Technician's Notes" },
    { key: 'assets',    label: 'Asset Inventory' },
    { key: 'runbooks',  label: 'Troubleshooting Runbooks' },
    { key: 'changelog', label: 'Change Log' },
    { key: 'cybersec',  label: 'Cybersecurity Tools & Forms' },
    { key: 'quarantine', label: 'Quarantine Triage Toolkit' },
    { key: 'ticket-triage', label: 'Ticket Triage' },
    { key: 'client-directory', label: 'Client Directory' },
    { key: 'subnet-calc', label: 'Subnet Calculator' },
    { key: 'licenses', label: 'License Tracker' },
    { key: 'maintenance', label: 'Maintenance Windows' },
    { key: 'cheatsheet', label: 'Command Cheat Sheet' },
    { key: 'onboarding', label: 'Onboarding/Offboarding' },
    { key: 'backup-log', label: 'Backup Verification' },
    { key: 'postmortem', label: 'Postmortem Generator' },
    { key: 'health-scorecard', label: 'Health Scorecard' },
  ];

  function readJSON(key, fallback){
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch(e) { return fallback; }
  }

  // =================================================================
  // OVERVIEW TAB
  // Native panel (not an iframe) that reads the same localStorage keys
  // the tool iframes write to, and surfaces what needs attention across
  // the whole dashboard without having to click through every tab.
  // =================================================================
  function ovEsc(str){
    const d = document.createElement('div');
    d.textContent = str == null ? '' : String(str);
    return d.innerHTML;
  }
  function ovDaysUntil(dateStr){
    if (!dateStr) return null;
    const target = new Date(dateStr + 'T00:00:00');
    if (isNaN(target.getTime())) return null;
    const now = new Date();
    now.setHours(0,0,0,0);
    return Math.round((target - now) / 86400000);
  }
  function ovTicketPriority(score){
    if (score >= 55) return { label: 'P1', cls: 'bad' };
    if (score >= 35) return { label: 'P2', cls: 'warn' };
    if (score >= 15) return { label: 'P3', cls: 'dim' };
    return { label: 'P4', cls: 'ok' };
  }
  function ovClamp(n, lo, hi){ return Math.max(lo, Math.min(hi, n)); }
  function ovHealthOf(c){
    const uptime = ovClamp(Number(c.uptime) || 0, 0, 100);
    const csat = ovClamp(Number(c.csat) || 0, 0, 10) * 10;
    const security = ovClamp(Number(c.security) || 0, 0, 10) * 10;
    const tickets = Number(c.tickets) || 0;
    const ticketScore = ovClamp(100 - (tickets * 2.5), 0, 100);
    const score = Math.round((uptime * 0.35) + (security * 0.30) + (csat * 0.25) + (ticketScore * 0.10));
    const level = score >= 80 ? 'healthy' : score >= 60 ? 'watch' : 'risk';
    return { score, level };
  }
  function ovRow(title, sub, badgeHtml){
    return '<div class="ov-row"><div><div class="ov-title">' + title + '</div>' +
      (sub ? '<div class="ov-sub">' + sub + '</div>' : '') + '</div>' + (badgeHtml || '') + '</div>';
  }
  function ovEmpty(msg){ return '<div class="ov-empty">' + msg + '</div>'; }

  function renderOverview(){
    const now = new Date();
    const updatedEl = document.getElementById('ovUpdated');
    if (updatedEl) updatedEl.textContent = 'Updated ' + now.toLocaleDateString() + ' \u00b7 ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const clients = readJSON('msp-dashboard-clients-v1', []);
    const assets = readJSON('msp-dashboard-assets-v1', []);
    const licenses = readJSON('msp-dashboard-licenses-v1', []);
    const tickets = readJSON('msp-dashboard-ticket-queue-v1', []);
    const maint = readJSON('msp-dashboard-maintenance-v1', []);
    const scorecards = readJSON('msp-dashboard-health-scorecard-v1', []);
    const backups = readJSON('msp-dashboard-backup-log-v1', []);
    const changelog = readJSON('msp-dashboard-changelog-v1', []);

    // ---- stat strip ----
    const expiredLicenses = licenses.filter(l => l.expires && ovDaysUntil(l.expires) < 0).length;
    const openHighPriority = tickets.filter(t => (t.score || 0) >= 35).length;
    const atRiskClients = scorecards.filter(c => ovHealthOf(c).level === 'risk').length;
    const failedBackupsCount = backups.filter(b => b.status === 'Failed').length;

    const stats = [
      { n: clients.length, l: 'Clients tracked' },
      { n: assets.length, l: 'Assets logged' },
      { n: tickets.length, l: 'Tickets in queue', flag: openHighPriority > 0 },
      { n: expiredLicenses, l: 'Licenses expired', flag: expiredLicenses > 0 },
      { n: atRiskClients, l: 'Clients at risk', flag: atRiskClients > 0 },
      { n: failedBackupsCount, l: 'Failed backups', flag: failedBackupsCount > 0 },
    ];
    const statsEl = document.getElementById('ovStats');
    if (statsEl) {
      statsEl.innerHTML = stats.map(s =>
        '<div class="ov-stat"><div class="n' + (s.flag ? ' flag' : '') + '">' + s.n + '</div><div class="l">' + s.l + '</div></div>'
      ).join('');
    }

    // ---- priority tickets ----
    const topTickets = tickets.slice().sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 5);
    const ticketsEl = document.getElementById('ovTickets');
    if (ticketsEl) {
      ticketsEl.innerHTML = topTickets.length ? topTickets.map(t => {
        const p = ovTicketPriority(t.score || 0);
        return ovRow(
          ovEsc(t.ref || '(no ref)') + ' \u2014 ' + ovEsc(t.summary || '(no summary)'),
          ovEsc(t.requester || ''),
          '<span class="ov-badge ' + p.cls + '">' + p.label + '</span>'
        );
      }).join('') : ovEmpty('No tickets in the queue.');
    }

    // ---- licenses ----
    const relevantLic = licenses
      .filter(l => l.expires)
      .map(l => ({ l, d: ovDaysUntil(l.expires) }))
      .filter(x => x.d !== null && x.d <= 60)
      .sort((a, b) => a.d - b.d)
      .slice(0, 5);
    const licEl = document.getElementById('ovLicenses');
    if (licEl) {
      licEl.innerHTML = relevantLic.length ? relevantLic.map(x => {
        const badge = x.d < 0
          ? '<span class="ov-badge bad">Expired ' + Math.abs(x.d) + 'd ago</span>'
          : '<span class="ov-badge warn">Due in ' + x.d + 'd</span>';
        return ovRow(ovEsc(x.l.name), ovEsc(x.l.client || x.l.vendor || ''), badge);
      }).join('') : ovEmpty('Nothing expired or expiring within 60 days.');
    }

    // ---- maintenance ----
    const upcomingMaint = maint
      .filter(w => w.status === 'Scheduled' || w.status === 'In progress')
      .sort((a, b) => new Date(a.date || '2999-12-31') - new Date(b.date || '2999-12-31'))
      .slice(0, 5);
    const failedMaint = maint.filter(w => w.status === 'Failed').length;
    const maintEl = document.getElementById('ovMaintenance');
    if (maintEl) {
      let html = '';
      if (failedMaint > 0) html += '<div class="ov-flag-row">' + failedMaint + ' failed window' + (failedMaint > 1 ? 's' : '') + ' need review</div>';
      if (upcomingMaint.length) {
        html += upcomingMaint.map(w => ovRow(
          ovEsc(w.client),
          ovEsc(w.date || 'No date set') + (w.time ? ' ' + ovEsc(w.time) : ''),
          '<span class="ov-badge dim">' + ovEsc(w.status) + '</span>'
        )).join('');
      } else if (!failedMaint) {
        html += ovEmpty('Nothing scheduled.');
      }
      maintEl.innerHTML = html;
    }

    // ---- client health ----
    const riskClients = scorecards
      .map(c => ({ c, h: ovHealthOf(c) }))
      .filter(x => x.h.level !== 'healthy')
      .sort((a, b) => a.h.score - b.h.score)
      .slice(0, 5);
    const healthEl = document.getElementById('ovHealth');
    if (healthEl) {
      healthEl.innerHTML = riskClients.length ? riskClients.map(x => {
        const cls = x.h.level === 'risk' ? 'bad' : 'warn';
        return ovRow(ovEsc(x.c.client), ovEsc(x.c.period || ''), '<span class="ov-badge ' + cls + '">' + x.h.score + '</span>');
      }).join('') : ovEmpty('No clients flagged as watch or at-risk.');
    }

    // ---- backup verification ----
    const recentBackups = backups.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    const backupsEl = document.getElementById('ovBackups');
    if (backupsEl) {
      let html = '';
      if (failedBackupsCount > 0) html += '<div class="ov-flag-row">' + failedBackupsCount + ' failed verification' + (failedBackupsCount > 1 ? 's' : '') + ' on record</div>';
      if (recentBackups.length) {
        html += recentBackups.map(b => {
          const cls = b.status === 'Failed' ? 'bad' : b.status === 'Success with warnings' ? 'warn' : b.status === 'Not checked' ? 'dim' : 'ok';
          return ovRow(ovEsc(b.job), ovEsc(b.date), '<span class="ov-badge ' + cls + '">' + ovEsc(b.status) + '</span>');
        }).join('');
      } else if (!failedBackupsCount) {
        html += ovEmpty('No verifications logged yet.');
      }
      backupsEl.innerHTML = html;
    }

    // ---- recent changes ----
    const recentChanges = changelog.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    const changelogEl = document.getElementById('ovChangelog');
    if (changelogEl) {
      changelogEl.innerHTML = recentChanges.length ? recentChanges.map(e =>
        ovRow(ovEsc(e.system || e.category), ovEsc(e.date) + ' \u00b7 ' + ovEsc(e.category), '<span class="ov-badge dim">' + ovEsc(e.status) + '</span>')
      ).join('') : ovEmpty('No changes logged yet.');
    }
  }

  function sectionText(sourceKey){
    if (sourceKey === 'links') {
      const data = readJSON('msp-dashboard-links-v2', null);
      if (!data || !data.links || !data.links.length) return null;
      const catName = (id) => { const c = data.categories.find(c => c.id === id); return c ? c.name : 'Uncategorized'; };
      return data.links.map(l => '- ' + l.title + ' (' + catName(l.categoryId) + ')\n  ' + l.url + (l.notes ? '\n  Notes: ' + l.notes : '')).join('\n');
    }
    if (sourceKey === 'shift') {
      const d = readJSON('msp-dashboard-shift-draft-v1', null);
      if (!d) return null;
      const sys = (d.systems || []).map(s => (s.checked ? '\u2714' : '\u2718') + '  ' + s.name).join('\n');
      const lines = (v) => (v || '').split('\n').map(l => l.trim()).filter(Boolean).join('\n') || 'None';
      return 'Date: ' + (d.date || '') + '   Shift: ' + (d.shift || '') + '   Tech: ' + (d.tech || '') + '\n' +
        'Start: ' + (d.startTime || '') + '   End: ' + (d.endTime || '') + '   Location: ' + (d.location || '') + '\n' +
        '-- Systems Checked --\n' + sys +
        '\n-- Priority Tickets --\n' + lines(d.tickets) +
        '\n-- Tickets Worked On --\n' + lines(d.ticketsWorkOn) +
        '\n-- Incidents / Outages --\n' + lines(d.incidents) +
        '\n-- Follow-Ups --\n' + lines(d.followups) +
        '\n-- Notes & Handoff --\n' + lines(d.notes) +
        '\n-- Blockers / Risks --\n' + lines(d.blockers);
    }
    if (sourceKey === 'notes') {
      const free = localStorage.getItem('msp-dashboard-tech-notes-v1') || '';
      const log = readJSON('msp-dashboard-tech-log-v1', []);
      let out = '';
      if (free.trim()) out += '-- Freeform Notes --\n' + free.trim() + '\n';
      if (log.length) out += (out ? '\n' : '') + '-- Timestamped Log --\n' + log.map(e => '[' + e.time + '] ' + e.text).join('\n');
      return out || null;
    }
    if (sourceKey === 'assets') {
      const list = readJSON('msp-dashboard-assets-v1', []);
      if (!list.length) return null;
      return list.map(a => '- ' + (a.model || 'Unnamed asset') + ' [' + (a.type||'') + ', ' + (a.status||'') + ']\n' +
        '  Serial: ' + (a.serial||'-') + '   Assigned to: ' + (a.assignee||'-') + '   Dept: ' + (a.department||'-') +
        (a.notes ? '\n  Notes: ' + a.notes : '')).join('\n');
    }
    if (sourceKey === 'runbooks') {
      const list = readJSON('msp-dashboard-runbooks-v1', []);
      if (!list.length) return null;
      return list.map(rb => '- ' + (rb.title || 'Untitled runbook') + (rb.category ? ' (' + rb.category + ')' : '')).join('\n');
    }
    if (sourceKey === 'changelog') {
      const list = readJSON('msp-dashboard-changelog-v1', []);
      if (!list.length) return null;
      return list.map(e => '- [' + e.date + '] ' + e.system + ' (' + e.category + ', ' + e.status + ')\n  ' + e.desc).join('\n');
    }
    if (sourceKey === 'cybersec') {
      let out = '';
      const incident = readJSON('msp-dashboard-cybersec-incident-draft-v1', null);
      if (incident && (incident['ir-desc'] || incident['ir-affected'])) {
        out += '-- Current Incident Report Draft --\n' +
          'Date: ' + (incident['ir-date']||'') + '   Severity: ' + (incident['ir-severity']||'') + '   Type: ' + (incident['ir-type']||'') + '\n' +
          'Affected: ' + (incident['ir-affected']||'') + '\n' +
          'Description: ' + (incident['ir-desc']||'') + '\n';
      }
      const checklist = readJSON('msp-dashboard-cybersec-checklist-v1', []);
      if (checklist.length) {
        const done = checklist.filter(i => i.checked).length;
        out += (out ? '\n' : '') + '-- Hardening Checklist (' + done + '/' + checklist.length + ' complete) --\n' +
          checklist.map(i => (i.checked ? '[x] ' : '[ ] ') + i.section + ': ' + i.name).join('\n');
      }
      const findings = readJSON('msp-dashboard-cybersec-vulnlog-v1', []);
      if (findings.length) {
        out += (out ? '\n\n' : '') + '-- Vulnerability & Access Findings --\n' +
          findings.map(f => '- [' + f.date + '] ' + f.system + ' - ' + f.finding + ' (' + f.severity + ', ' + f.status + ')' + (f.notes ? '\n  ' + f.notes : '')).join('\n');
      }
      return out || null;
    }
    if (sourceKey === 'quarantine') {
      const list = readJSON('msp-dashboard-quarantine-case-log-v1', []);
      if (!list.length) return null;
      const verdictLabel = {release:'Release',release_educate:'Release+Educate',keep:'Keep quarantined',block:'Blocked',escalate:'Escalated'};
      return list.map(c => '- [' + c.date + '] ' + (c.sender||'(no sender)') + ' - ' + (c.subject||'(no subject)') +
        ' \u2192 ' + (verdictLabel[c.verdict] || c.verdict) + (c.score ? ' (score ' + c.score + ')' : '') +
        (c.notes ? '\n  Notes: ' + c.notes : '')).join('\n');
    }
    if (sourceKey === 'ticket-triage') {
      const list = readJSON('msp-dashboard-ticket-queue-v1', []);
      if (!list.length) return null;
      return list.slice().sort((a,b)=>b.score-a.score).map(t => '- ' + (t.ref||'(no ref)') + ' - ' + (t.summary||'(no summary)') +
        '  [score ' + t.score + ']' + (t.requester ? '   Requester: ' + t.requester : '')).join('\n');
    }
    if (sourceKey === 'client-directory') {
      const list = readJSON('msp-dashboard-clients-v1', []);
      if (!list.length) return null;
      return list.map(c => '- ' + c.client + (c.site ? ' (' + c.site + ')' : '') + ' [' + c.tier + ']\n' +
        '  Contact: ' + (c.contact||'-') + '  ' + (c.phone||'') + '  ' + (c.email||'') +
        (c.escalation ? '\n  Escalation: ' + c.escalation : '') +
        (c.notes ? '\n  Notes: ' + c.notes : '')).join('\n');
    }
    if (sourceKey === 'licenses') {
      const list = readJSON('msp-dashboard-licenses-v1', []);
      if (!list.length) return null;
      return list.map(it => '- ' + it.name + ' [' + it.type + ']' + (it.client ? '   Client: ' + it.client : '') +
        (it.expires ? '   Expires: ' + it.expires : '   No expiry date set') +
        (it.notes ? '\n  Notes: ' + it.notes : '')).join('\n');
    }
    if (sourceKey === 'maintenance') {
      const list = readJSON('msp-dashboard-maintenance-v1', []);
      if (!list.length) return null;
      return list.map(w => '- ' + w.client + '  [' + w.status + ']' + (w.date ? '   ' + w.date : '') + (w.time ? ' ' + w.time : '') +
        (w.desc ? '\n  ' + w.desc : '') + (w.notes ? '\n  Outcome: ' + w.notes : '')).join('\n');
    }
    if (sourceKey === 'backup-log') {
      const list = readJSON('msp-dashboard-backup-log-v1', []);
      if (!list.length) return null;
      return list.map(e => '- [' + e.date + '] ' + e.job + '  [' + e.status + ']' +
        (e.verifier ? '   Verified by: ' + e.verifier : '') + (e.notes ? '\n  ' + e.notes : '')).join('\n');
    }
    if (sourceKey === 'health-scorecard') {
      const list = readJSON('msp-dashboard-health-scorecard-v1', []);
      if (!list.length) return null;
      return list.map(c => '- ' + c.client + (c.period ? ' (' + c.period + ')' : '') +
        '   Uptime: ' + (c.uptime||'-') + '%  CSAT: ' + (c.csat||'-') + '/10  Security: ' + (c.security||'-') + '/10  Tickets: ' + (c.tickets||'0') +
        (c.notes ? '\n  ' + c.notes : '')).join('\n');
    }
    if (sourceKey === 'postmortem') {
      const raw = localStorage.getItem('msp-dashboard-postmortem-draft-v1');
      if (!raw) return null;
      try {
        const d = JSON.parse(raw);
        if (!d['pf-title'] && !d['pf-timeline']) return null;
        return 'Draft in progress: ' + (d['pf-title'] || '(untitled incident)') +
          (d['pf-date'] ? '   Date: ' + d['pf-date'] : '') + (d['pf-severity'] ? '   ' + d['pf-severity'] : '') +
          '\n(Open the Postmortem Generator tool to view or finish this report.)';
      } catch(e) { return null; }
    }
    return null;
  }

  function buildCombinedText(selectedKeys){
    const now = new Date();
    let out = BRAND.name + ' - Combined Report\n';
    out += 'Generated: ' + now.toLocaleString() + '\n';
    out += '='.repeat(50) + '\n';
    let any = false;
    EXPORT_SOURCES.forEach(src => {
      if (selectedKeys.indexOf(src.key) === -1) return;
      const body = sectionText(src.key);
      out += '\n\n' + src.label.toUpperCase() + '\n' + '-'.repeat(src.label.length) + '\n';
      out += body ? body : '(nothing recorded)';
      if (body) any = true;
    });
    if (!any) out += '\n\n(No data recorded yet in the selected tools.)';
    return out;
  }

  function selectedExportKeys(){
    return Array.from(document.querySelectorAll('#exportCheckGrid input[type=checkbox]:checked')).map(cb => cb.value);
  }

  function renderExportChecklist(){
    const grid = document.getElementById('exportCheckGrid');
    grid.innerHTML = EXPORT_SOURCES.map(src =>
      '<label class="export-check-row"><input type="checkbox" value="' + src.key + '" checked> ' + src.label + '</label>'
    ).join('');
  }
  renderExportChecklist();

  function openExportModal(){ document.getElementById('exportOverlay').classList.add('show'); }
  function closeExportModal(){ document.getElementById('exportOverlay').classList.remove('show'); }

  document.getElementById('exportBtn').addEventListener('click', openExportModal);
  document.getElementById('closeExportModal').addEventListener('click', closeExportModal);
  document.getElementById('exportOverlay').addEventListener('click', (e) => { if (e.target.id === 'exportOverlay') closeExportModal(); });

  document.getElementById('exportCopyBtn').addEventListener('click', () => {
    const text = buildCombinedText(selectedExportKeys());
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('exportCopyBtn');
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 1800);
    });
  });

  document.getElementById('exportPrintBtn').addEventListener('click', () => {
    const text = buildCombinedText(selectedExportKeys());
    const escHtml = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const printHtml = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + escHtml(BRAND.name) + ' - Combined Report</title>' +
      '<style>' +
      'body{font-family:"Courier New",monospace;font-size:12.5px;line-height:1.5;color:#111;padding:32px;white-space:pre-wrap;max-width:800px;margin:0 auto;}' +
      'h1{font-family:Arial,sans-serif;font-size:18px;border-bottom:2px solid #D9333F;padding-bottom:10px;}' +
      '@media print{ body{padding:0;} }' +
      '</style></head><body>' +
      '<h1>' + escHtml(BRAND.name) + ' &mdash; Combined Report</h1>' +
      '<div>' + escHtml(text.split('\n').slice(2).join('\n')) + '</div>' +
      '<script>window.onload = function(){ window.print(); };<\/script>' +
      '</body></html>';
    const win = window.open('', '_blank');
    if (!win) { alert('Please allow pop-ups to open the printable report.'); return; }
    win.document.open();
    win.document.write(printHtml);
    win.document.close();
  });

  // =================================================================
  // Backup / Restore — a full JSON snapshot of every tool's saved data.
  // srcdoc iframes share the parent's origin, so the parent can read/write
  // the same localStorage keys directly without messaging into each frame.
  // =================================================================
  const ALL_DATA_KEYS = [
    'msp-dashboard-links-v2',
    'msp-dashboard-shift-draft-v1',
    'msp-dashboard-tech-notes-v1',
    'msp-dashboard-tech-log-v1',
    'msp-dashboard-assets-v1',
    'msp-dashboard-runbooks-v1',
    'msp-dashboard-changelog-v1',
    'msp-dashboard-cybersec-checklist-v1',
    'msp-dashboard-cybersec-incident-draft-v1',
    'msp-dashboard-cybersec-vulnlog-v1',
    'msp-dashboard-quarantine-case-log-v1',
    'msp-dashboard-ticket-queue-v1',
    'msp-dashboard-clients-v1',
    'msp-dashboard-licenses-v1',
    'msp-dashboard-maintenance-v1',
    'msp-dashboard-cheatsheet-v1',
    'msp-dashboard-onboard-offboard-v1',
    'msp-dashboard-backup-log-v1',
    'msp-dashboard-postmortem-draft-v1',
    'msp-dashboard-health-scorecard-v1',
    // IR Command Center and Email Header Appliance
    'ircc_ralphcastillo_v1',
    'rc-eha-trusted',
    'rc-eha-brand',
    'rc-eha-me',
    'rc-eha-lang',
    'rc-eha-explain',
  ];

  document.getElementById('backupBtn').addEventListener('click', () => {
    const snapshot = { app: BRAND.name + ' dashboard backup', exportedAt: new Date().toISOString(), data: {} };
    ALL_DATA_KEYS.forEach(key => {
      const val = localStorage.getItem(key);
      if (val !== null) snapshot.data[key] = val;
    });
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'msp-dashboard-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
  });

  document.getElementById('restoreBtn').addEventListener('click', () => {
    document.getElementById('restoreFileInput').click();
  });

  document.getElementById('restoreFileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let snapshot;
      try { snapshot = JSON.parse(reader.result); }
      catch (err) { alert('That file is not a valid backup (could not parse JSON).'); e.target.value = ''; return; }
      if (!snapshot || typeof snapshot.data !== 'object') { alert('That file does not look like a dashboard backup.'); e.target.value = ''; return; }
      const foundKeys = ALL_DATA_KEYS.filter(k => Object.prototype.hasOwnProperty.call(snapshot.data, k));
      if (!foundKeys.length) { alert('No recognizable dashboard data was found in that file.'); e.target.value = ''; return; }
      const when = snapshot.exportedAt ? new Date(snapshot.exportedAt).toLocaleString() : 'an unknown time';
      if (!confirm('This will overwrite current dashboard data (' + foundKeys.length + ' section' + (foundKeys.length === 1 ? '' : 's') + ') with a backup taken ' + when + '. This cannot be undone. Continue?')) {
        e.target.value = ''; return;
      }
      foundKeys.forEach(k => { try { localStorage.setItem(k, snapshot.data[k]); } catch (err) { /* storage unavailable */ } });
      e.target.value = '';
      alert('Backup restored. Reloading the dashboard now.');
      location.reload();
    };
    reader.readAsText(file);
  });
