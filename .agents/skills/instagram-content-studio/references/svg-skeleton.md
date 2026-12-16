# Unified `1080 × 1350` SVG Starter Skeleton

Replace `<SLIDE_ROLE>` (`cover` | `content` | `ending`), `<IG_HANDLE>` (from `apps/api/.env` `INSTAGRAM_USERNAME` — never hardcoded in git), `<BADGE_TEXT>`, `<EYEBROW>`, `<TITLE>`, `<SUBTITLE>`, and `<FOOTER_TEXT>`.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350" lang="en" data-pptx-page-role="<SLIDE_ROLE>" font-family="Segoe UI, sans-serif">
  <defs>
    <radialGradient id="warmGlow" cx="50%" cy="22%" r="74%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="60%" stop-color="#FAF3E5"/>
      <stop offset="100%" stop-color="#F2E6CE"/>
    </radialGradient>
    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="5" stdDeviation="10" flood-color="#0F2342" flood-opacity="0.08"/>
    </filter>
  </defs>

  <rect x="0" y="0" width="1080" height="1350" fill="url(#warmGlow)"/>
  <path id="deco_ribbon_1" data-pptx-role="decoration" d="M 0 0 L 420 0 C 310 68 185 110 0 165 Z" fill="#E8540D" fill-opacity="0.10"/>
  <path id="deco_ribbon_2" data-pptx-role="decoration" d="M 0 110 C 170 72 295 40 390 0 L 460 0 C 345 84 195 140 0 198 Z" fill="#137A2A" fill-opacity="0.09"/>

  <g id="header_brand" data-pptx-bounds="48 36 984 54">
    <use data-icon="simple-icons/instagram" x="48" y="42" width="26" height="26" fill="#0F2342"/>
    <text x="84" y="64" font-size="24" font-weight="700" fill="#0F2342" letter-spacing="0.4"><IG_HANDLE></text>
    <line x1="48" y1="76" x2="112" y2="76" stroke="#E8540D" stroke-width="3"/>
    <line x1="112" y1="76" x2="174" y2="76" stroke="#D5CBB8" stroke-width="3"/>
    <line x1="174" y1="76" x2="238" y2="76" stroke="#137A2A" stroke-width="3"/>

    <rect x="920" y="38" width="112" height="38" rx="19" fill="#FFFDF9" stroke="#D5CBB8" stroke-width="1.5"/>
    <text x="976" y="64" font-size="18" font-weight="700" fill="#0F2342" text-anchor="middle"><BADGE_TEXT></text>
  </g>

  <g id="page_title" data-pptx-bounds="56 108 968 134">
    <text x="56" y="134" font-size="18" font-weight="700" fill="#B83B08" letter-spacing="1.8"><EYEBROW></text>
    <text x="56" y="188" font-size="43" font-weight="800" fill="#0F2342"><TITLE></text>
    <text x="56" y="228" font-size="23" font-weight="500" fill="#334155"><SUBTITLE></text>
  </g>

  <!-- Main Content Modules: stay inside x=56..1024, y=262..1245; use >=20px body, >=23px card titles, >=18px compact labels -->
  <g id="main_content" data-pptx-bounds="56 266 968 970">
    <rect x="56" y="266" width="968" height="240" rx="20" fill="#FFFDF9" stroke="#DFD5C3" stroke-width="1.5" filter="url(#cardShadow)"/>
  </g>

  <g id="footer_bar" data-pptx-bounds="0 1288 1080 62">
    <rect x="0" y="1288" width="1080" height="62" fill="#0F2342"/>
    <rect x="0" y="1288" width="360" height="4" fill="#E8540D"/>
    <rect x="360" y="1288" width="360" height="4" fill="#FAF5EB"/>
    <rect x="720" y="1288" width="360" height="4" fill="#137A2A"/>
    <text x="540" y="1327" font-size="19" font-weight="700" fill="#FAF5EB" text-anchor="middle" letter-spacing="2.2"><FOOTER_TEXT></text>
  </g>
</svg>
```
