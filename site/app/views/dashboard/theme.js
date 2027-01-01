  // =================================================================
  // Ralph Castillo brand theme, injected into every dashboard tool.
  // Remaps each tool's colours to the website palette and maps the tools'
  // original font names onto the website's self-hosted fonts.
  // =================================================================
  const RPT_FONT_BASE = (document.currentScript && document.currentScript.getAttribute('data-font-base')) || '/fonts/';
  const RPT_THEME_CSS = [
    // Headline fonts (Unbounded / Manrope in the tools) -> Red Hat Display, like the website
    "@font-face{font-family:'Unbounded';font-style:normal;font-weight:100 900;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-display.woff2') format('woff2')}",
    "@font-face{font-family:'Manrope';font-style:normal;font-weight:100 900;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-display.woff2') format('woff2')}",
    // Body fonts (Archivo / Inter) -> Inter
    "@font-face{font-family:'Inter';font-style:normal;font-weight:400;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    "@font-face{font-family:'Inter';font-style:normal;font-weight:500;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    "@font-face{font-family:'Inter';font-style:normal;font-weight:600;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    "@font-face{font-family:'Inter';font-style:normal;font-weight:700 900;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    "@font-face{font-family:'Archivo';font-style:normal;font-weight:400;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    "@font-face{font-family:'Archivo';font-style:normal;font-weight:500 600;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    "@font-face{font-family:'Archivo';font-style:normal;font-weight:700 900;font-display:swap;src:url('" + RPT_FONT_BASE + "redhat-text.woff2') format('woff2')}",
    // Monospace -> IBM Plex Mono 
    "@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:400;src:url('" + RPT_FONT_BASE + "ibm-plex-mono-latin-400-normal.woff2') format('woff2')}",
    "@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:500 700;src:url('" + RPT_FONT_BASE + "ibm-plex-mono-latin-500-normal.woff2') format('woff2')}",
    "@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;src:url('" + RPT_FONT_BASE + "ibm-plex-mono-latin-400-normal.woff2') format('woff2')}",
    "@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:500 700;src:url('" + RPT_FONT_BASE + "ibm-plex-mono-latin-500-normal.woff2') format('woff2')}",
    // Colour palette -> Ralph Castillo (white, ice, teal)
    ":root{" +
      "--bg:#f1f9fb!important;--paper:#f1f9fb!important;--navy:#f1f9fb!important;" +
      "--panel:#FFFFFF!important;--card:#FFFFFF!important;--panel-2:#e4f5f9!important;--panel-alt:#e4f5f9!important;--field-bg:#FFFFFF!important;" +
      "--line:#c3dbe2!important;--line-soft:#d8eff5!important;--border:#c3dbe2!important;" +
      "--text:#06131b!important;--text-dim:#3b5663!important;--muted:#3b5663!important;--slate:#3b5663!important;" +
      "--text-faint:#3b5663!important;--slate-light:#3b5663!important;" +
      "--brand-orange:#067089!important;--brand-accent:#067089!important;--accent:#067089!important;--red:#067089!important;" +
      "--accent-soft:rgba(6, 112, 137,.14)!important;--orange-dim:#d8eff5!important;--red-dim:#d8eff5!important;" +
      "--brand-blue:#27434f!important;--blue-dim:#e4f5f9!important;" +
    "}",
    "body{background:#f1f9fb}",
    "h1,h2,.title,.brand-title{font-family:Unbounded,sans-serif;letter-spacing:0;font-style:normal}",
    "::selection{background:#067089;color:#FFFFFF}",
    ":focus-visible{outline:3px solid #067089!important;outline-offset:2px}",
    // Buttons that used the old accent with white text: white text on teal
    "button[class*='primary'],.btn-primary,.btn-add,.btn-export-primary{color:#FFFFFF!important;font-weight:700!important}",
    "input,select,textarea{border-radius:6px}",
    "input:focus,select:focus,textarea:focus{border-color:#067089!important;outline:none}",
    "::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-thumb{background:#8fb9c5;border-radius:6px}::-webkit-scrollbar-track{background:transparent}"
  ].join('\n').replace(/ format\('woff2'\)/g, '').replace(/'/g, ''); // no quotes: safe inside any page
