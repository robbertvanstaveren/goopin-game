import type { Find } from '../finds'

const icon = (shapes: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 96 96">` +
  `<ellipse cx="48" cy="89" rx="30" ry="4" fill="#000" opacity=".25"/>${shapes}</svg>`

const ink = '#2a1d14'

export const findIcons: Record<Find, string> = {
  lantern: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M30 34C30 6 66 6 66 34" fill="none" stroke="#2e2420" stroke-width="3.5"/>
    <path d="M43 13h10v9H43z" fill="#2e2420"/>
    <path d="M28 37L38 22H58L68 37Z" fill="#b8301f" stroke="#5a150d" stroke-width="2.5"/>
    <path d="M32 37H64L67 67H29Z" fill="#ffd98a" stroke="#5a150d" stroke-width="2.5"/>
    <ellipse cx="48" cy="52" rx="11" ry="14" fill="#fff0bd"/>
    <path d="M48 40C55 50 56 59 48 63C40 59 41 50 48 40Z" fill="#ee8a24"/>
    <path d="M48 49C52 54 52 59 48 61C44 59 44 54 48 49Z" fill="#ffe27a"/>
    <path d="M38 37L36 67M58 37L60 67" stroke="#b8301f" stroke-width="3"/>
    <path d="M27 67H69L72 80Q72 84 66 84H30Q24 84 24 80Z" fill="#b8301f" stroke="#5a150d" stroke-width="2.5"/>
    <rect x="25" y="82" width="46" height="6" rx="2" fill="#2e2420"/>
    <path d="M32 71L31 78" stroke="#f08a6c" stroke-width="2.5" opacity=".8"/>
  </g>`),

  battery: icon(`
  <g stroke-linejoin="round">
    <rect x="29" y="11" width="11" height="12" rx="2" fill="#b0b3b0" stroke="${ink}" stroke-width="2"/>
    <rect x="56" y="11" width="11" height="12" rx="2" fill="#8a8e8b" stroke="${ink}" stroke-width="2"/>
    <rect x="20" y="22" width="56" height="9" rx="3" fill="#2d2b28"/>
    <rect x="22" y="29" width="52" height="56" rx="5" fill="#f0bd2a" stroke="#6b4b08" stroke-width="2.5"/>
    <rect x="22" y="66" width="52" height="19" rx="4" fill="#2d2b28"/>
    <path d="M52 36L38 56H48L44 72L60 50H50Z" fill="#e0701d" stroke="#8a3a0c" stroke-width="1.5"/>
    <path d="M28 62H38M62 76H72M67 71V81" stroke="#f0bd2a" stroke-width="2.5"/>
    <rect x="26" y="34" width="5" height="46" fill="#fff3a8" opacity=".5"/>
    <path d="M60 33L66 40M64 33L68 38" stroke="#8a6d1a" stroke-width="1.5" opacity=".7"/>
  </g>`),

  radio: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M70 32L84 6" stroke="#cfd3d0" stroke-width="2.8"/><circle cx="84" cy="6" r="3" fill="#cfd3d0"/>
    <path d="M26 32V24Q26 19 31 19H56Q61 19 61 24V32" fill="none" stroke="#1c2a29" stroke-width="4.5"/>
    <rect x="9" y="31" width="78" height="52" rx="8" fill="#2f9a93" stroke="#123f3c" stroke-width="3"/>
    <rect x="16" y="39" width="35" height="37" rx="4" fill="#1d5754"/>
    <path d="M20 46H47M20 52H47M20 58H47M20 64H47M20 70H47" stroke="#82cbc1" stroke-width="2.4"/>
    <rect x="56" y="39" width="25" height="13" rx="2" fill="#f1e4b8" stroke="#123f3c" stroke-width="1.5"/>
    <path d="M60 48V43M65 48V45M70 48V45M75 48V43M70 52V39" stroke="#4a3b22" stroke-width="1.2"/>
    <path d="M68 52V39" stroke="#c2362a" stroke-width="2"/>
    <circle cx="62" cy="66" r="7" fill="#efe3c4" stroke="#5a4a30" stroke-width="2"/><path d="M62 66V60" stroke="#5a4a30" stroke-width="2"/>
    <circle cx="77" cy="66" r="7" fill="#efe3c4" stroke="#5a4a30" stroke-width="2"/><path d="M77 66L81 62" stroke="#5a4a30" stroke-width="2"/>
    <path d="M13 35H83" stroke="#8fddd2" stroke-width="2" opacity=".6"/>
  </g>`),

  wire: icon(`
  <defs><linearGradient id="find-cu" x2="0" y2="1"><stop stop-color="#f0a56a"/><stop offset=".45" stop-color="#c9743a"/><stop offset="1" stop-color="#7d3e1a"/></linearGradient></defs>
  <g stroke-linejoin="round" stroke-linecap="round">
    <rect x="22" y="26" width="52" height="46" fill="url(#find-cu)"/>
    <path d="M28 26V72M34 26V72M40 26V72M46 26V72M52 26V72M58 26V72M64 26V72M70 26V72" stroke="#7d3e1a" stroke-width="1.3" opacity=".6"/>
    <rect x="12" y="18" width="12" height="62" rx="3" fill="#8d6a42" stroke="#3d2a16" stroke-width="2.5"/>
    <rect x="72" y="18" width="12" height="62" rx="3" fill="#8d6a42" stroke="#3d2a16" stroke-width="2.5"/>
    <circle cx="18" cy="49" r="3" fill="#3d2a16"/><circle cx="78" cy="49" r="3" fill="#3d2a16"/>
    <path d="M15 24V74M81 24V74" stroke="#c49a66" stroke-width="1.5" opacity=".7"/>
    <path d="M62 72C62 84 76 86 84 80" fill="none" stroke="#3d1f0c" stroke-width="5"/>
    <path d="M62 72C62 84 76 86 84 80" fill="none" stroke="#c9743a" stroke-width="3"/>
    <path d="M84 80L90 77" stroke="#e7b583" stroke-width="3"/>
  </g>`),

  kettle: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M26 48C22 12 74 12 70 48" fill="none" stroke="#1c1c1e" stroke-width="4.5"/>
    <path d="M24 68L8 44Q6 39 11 41L30 52Z" fill="#3b78bb" stroke="#16365f" stroke-width="2.5"/>
    <path d="M20 85C13 62 23 41 38 37H58C73 41 83 62 76 85Z" fill="#3b78bb" stroke="#16365f" stroke-width="3"/>
    <path d="M18 83H78" stroke="#16365f" stroke-width="5"/>
    <path d="M33 38Q48 27 63 38Z" fill="#2f66a3" stroke="#16365f" stroke-width="2.5"/>
    <circle cx="48" cy="28" r="4" fill="#1c1c1e"/>
    <path d="M29 50C25 62 27 72 29 78" fill="none" stroke="#a9d0f2" stroke-width="3.5" opacity=".75"/>
    <circle cx="66" cy="74" r="2.6" fill="#2b2b2d"/><circle cx="66" cy="74" r="1.2" fill="#f3efe2"/>
    <circle cx="44" cy="58" r="1.2" fill="#f3efe2"/><circle cx="55" cy="66" r="1.2" fill="#f3efe2"/><circle cx="50" cy="52" r="1" fill="#f3efe2"/>
  </g>`),

  stove: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <rect x="73" y="40" width="16" height="44" rx="5" fill="#d6c25f" stroke="#5c4d14" stroke-width="2.5"/>
    <rect x="74" y="56" width="14" height="12" fill="#b23a2a"/>
    <rect x="77" y="31" width="10" height="10" rx="2" fill="#777b78" stroke="${ink}" stroke-width="2"/>
    <path d="M73 48Q64 46 58 56" fill="none" stroke="#2c2b2a" stroke-width="3.5"/>
    <path d="M20 36H62M25 42V32M57 42V32M41 42V32" stroke="#b4b7b6" stroke-width="3"/>
    <path d="M20 36L24 52M62 36L58 52" stroke="#b4b7b6" stroke-width="3"/>
    <ellipse cx="41" cy="45" rx="14" ry="5" fill="#2c2b2a"/>
    <path d="M35 44Q41 38 47 44Q41 48 35 44Z" fill="#f0a030"/>
    <rect x="9" y="50" width="64" height="32" rx="5" fill="#c2392b" stroke="#5a150d" stroke-width="3"/>
    <rect x="15" y="57" width="48" height="19" rx="3" fill="#8d281d"/>
    <circle cx="24" cy="66" r="6" fill="#2c2b2a" stroke="#b4b7b6" stroke-width="2"/><path d="M24 66V61" stroke="#e8d08a" stroke-width="2"/>
    <path d="M36 62H58M36 68H58" stroke="#c2392b" stroke-width="2" opacity=".7"/>
    <path d="M12 54H70" stroke="#ef7a5c" stroke-width="2" opacity=".6"/>
  </g>`),

  blanket: icon(`
  <defs>
    <pattern id="find-plaid" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="#a8412e"/><rect width="5" height="14" fill="#23412f" opacity=".7"/>
      <rect width="14" height="5" fill="#23412f" opacity=".7"/><path d="M9 0V14M0 9H14" stroke="#e2d2a4" stroke-width="1.2"/>
    </pattern>
    <linearGradient id="find-roll" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
  </defs>
  <g stroke-linejoin="round">
    <rect x="16" y="32" width="64" height="42" fill="url(#find-plaid)" stroke="${ink}" stroke-width="2.5"/>
    <ellipse cx="16" cy="53" rx="11" ry="21" fill="#7f3223" stroke="${ink}" stroke-width="2.5"/>
    <ellipse cx="80" cy="53" rx="11" ry="21" fill="#e2d2a4" stroke="${ink}" stroke-width="2.5"/>
    <ellipse cx="80" cy="53" rx="8" ry="15" fill="#a8412e"/><ellipse cx="80" cy="53" rx="5.5" ry="10" fill="#e2d2a4"/>
    <ellipse cx="80" cy="53" rx="3" ry="5.5" fill="#3f6b4f"/>
    <rect x="30" y="31" width="6" height="44" fill="#6b4528" stroke="${ink}" stroke-width="1.5"/>
    <rect x="58" y="31" width="6" height="44" fill="#6b4528" stroke="${ink}" stroke-width="1.5"/>
    <rect x="31.5" y="50" width="3" height="6" fill="#c9a24a"/><rect x="59.5" y="50" width="3" height="6" fill="#c9a24a"/>
    <rect x="16" y="32" width="64" height="42" fill="url(#find-roll)"/>
    <path d="M84 70L90 72M82 74L88 78M78 73L82 79" stroke="#e2d2a4" stroke-width="2.5" stroke-linecap="round"/>
  </g>`),

  pillow: icon(`
  <defs><clipPath id="find-pillow"><path d="M10 30Q48 18 86 30Q92 52 86 68Q48 80 10 68Q4 52 10 30Z"/></clipPath></defs>
  <g stroke-linejoin="round">
    <path d="M10 30Q48 18 86 30Q92 52 86 68Q48 80 10 68Q4 52 10 30Z" fill="#e9dab5"/>
    <g clip-path="url(#find-pillow)" fill="#3f7088">
      <rect x="10" y="10" width="9" height="75"/><rect x="28" y="10" width="9" height="75"/><rect x="46" y="10" width="9" height="75"/>
      <rect x="64" y="10" width="9" height="75"/><rect x="82" y="10" width="9" height="75"/>
      <ellipse cx="38" cy="38" rx="30" ry="12" fill="#fff" opacity=".22"/>
      <path d="M0 70Q48 86 96 68V90H0Z" fill="#000" opacity=".2"/>
    </g>
    <path d="M10 30Q48 18 86 30Q92 52 86 68Q48 80 10 68Q4 52 10 30Z" fill="none" stroke="${ink}" stroke-width="3"/>
    <path d="M22 36Q48 28 74 36M22 62Q48 70 74 62" fill="none" stroke="#7a5a35" stroke-width="1.2" stroke-dasharray="2 2"/>
    <circle cx="48" cy="49" r="3.4" fill="#c9a24a" stroke="${ink}" stroke-width="1.2"/>
    <path d="M48 49L34 40M48 49L62 40M48 49L34 59M48 49L62 59" stroke="#2c2018" stroke-width="1" opacity=".35"/>
    <circle cx="9" cy="30" r="4.5" fill="#b8512f" stroke="${ink}" stroke-width="1.5"/><circle cx="87" cy="30" r="4.5" fill="#b8512f" stroke="${ink}" stroke-width="1.5"/>
    <circle cx="9" cy="68" r="4.5" fill="#b8512f" stroke="${ink}" stroke-width="1.5"/><circle cx="87" cy="68" r="4.5" fill="#b8512f" stroke="${ink}" stroke-width="1.5"/>
  </g>`),

  hammer: icon(`
  <g transform="rotate(-38 48 50)" stroke-linejoin="round" stroke-linecap="round">
    <rect x="43" y="22" width="10" height="68" rx="4" fill="#bb8750" stroke="#5a3a1c" stroke-width="2.5"/>
    <rect x="43" y="62" width="10" height="28" rx="4" fill="#7a2f22" stroke="#3a1610" stroke-width="2.5"/>
    <path d="M47 28V58M50 34V54" stroke="#8a5a30" stroke-width="1.2" opacity=".7"/>
    <path d="M24 10H60L68 14C76 12 86 16 92 26L88 28C80 22 74 22 68 24L60 28H24Z" fill="#80868a" stroke="#34383a" stroke-width="2.5"/>
    <rect x="15" y="8" width="11" height="22" rx="2" fill="#aab0b3" stroke="#34383a" stroke-width="2.5"/>
    <path d="M28 13H58" stroke="#d6dadc" stroke-width="2.5" opacity=".8"/>
    <path d="M36 22L46 20" stroke="#a5602f" stroke-width="3" opacity=".8"/>
  </g>`),

  nails: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 44L16 20H80L76 44Z" fill="#d9ae66" stroke="#5c4018" stroke-width="2.5"/>
    <path d="M14 52L22 40H74L82 52Z" fill="#6b4c22" stroke="#5c4018" stroke-width="2.5"/>
    <g stroke="#b4b8ba" stroke-width="2.6">
      <path d="M30 48L26 28M38 47L40 26M46 48L44 24M54 47L58 27M62 48L66 30M70 47L72 36M34 46L33 32"/>
    </g>
    <g fill="#d0d3d4"><rect x="23" y="25" width="7" height="3"/><rect x="37" y="23" width="7" height="3"/><rect x="41" y="21" width="7" height="3"/><rect x="55" y="24" width="7" height="3"/><rect x="63" y="27" width="7" height="3"/></g>
    <rect x="14" y="52" width="68" height="31" fill="#c99a55" stroke="#5c4018" stroke-width="2.5"/>
    <rect x="22" y="58" width="52" height="19" fill="#b8402c"/><rect x="26" y="62" width="44" height="11" fill="#f0e2b8"/>
    <path d="M30 66H52M30 70H44" stroke="#3a2a1a" stroke-width="2"/>
    <path d="M88 78L94 70M84 84L92 82" stroke="#b4b8ba" stroke-width="2.6"/>
    <path d="M17 55V80" stroke="#e8c27c" stroke-width="2" opacity=".6"/>
  </g>`),

  planks: icon(`
  <g stroke-linejoin="round" stroke-linecap="round" stroke="#3d2a16" stroke-width="2.2">
    <rect x="8" y="58" width="80" height="16" rx="1.5" fill="#8f6338"/>
    <rect x="12" y="43" width="76" height="16" rx="1.5" fill="#b08048"/>
    <rect x="6" y="28" width="82" height="16" rx="1.5" fill="#c89a62"/>
    <rect x="10" y="14" width="74" height="16" rx="1.5" fill="#ba8a54"/>
    <path d="M16 22H40M52 20H76M14 36H34M50 38H80M20 51H44M60 52H82M16 66H38M56 68H80" stroke="#7a5230" stroke-width="1.3" opacity=".7"/>
    <path d="M84 16V28M88 31V43M84 46V58M88 61V73" stroke="#6e4a28" stroke-width="1.5"/>
    <g fill="none" stroke="#dcc48f" stroke-width="6"><path d="M28 10V78M66 10V78"/></g>
    <g fill="none" stroke="#9b7e43" stroke-width="1.3"><path d="M25 12V76M31 12V76M63 12V76M69 12V76"/></g>
    <circle cx="28" cy="44" r="6" fill="#c9ac72"/><path d="M28 48L20 62M28 48L36 64" stroke="#dcc48f" stroke-width="3.5"/>
    <circle cx="14" cy="22" r="1.6" fill="#2a1d14" stroke="none"/><circle cx="82" cy="66" r="1.6" fill="#2a1d14" stroke="none"/>
  </g>`),

  paint: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 40C20 8 76 8 76 40" fill="none" stroke="#35373a" stroke-width="3"/>
    <path d="M24 36V76Q48 88 72 76V36Z" fill="#b9b9ae" stroke="#4a4a44" stroke-width="2.5"/>
    <path d="M24 46V68Q48 80 72 68V46Q48 56 24 46Z" fill="#2f9a52" stroke="#1f6a38" stroke-width="1.5"/>
    <ellipse cx="48" cy="60" rx="14" ry="9" fill="#f0e6c4"/><path d="M38 60H58" stroke="#1f6a38" stroke-width="3"/>
    <ellipse cx="48" cy="36" rx="24" ry="8" fill="#d0d0c5" stroke="#4a4a44" stroke-width="2.5"/>
    <ellipse cx="48" cy="36" rx="19" ry="5.5" fill="#38b061"/>
    <ellipse cx="42" cy="35" rx="7" ry="1.8" fill="#8fe0a4" opacity=".8"/>
    <path d="M24 38V54Q27 58 30 54V42Z" fill="#38b061"/>
    <path d="M62 43V52Q64 55 66 52V42Z" fill="#38b061"/>
    <path d="M28 70L29 76M68 62V72" stroke="#fff" stroke-width="2" opacity=".35"/>
  </g>`),

  jam: icon(`
  <defs><pattern id="find-gingham" width="8" height="8" patternUnits="userSpaceOnUse">
    <rect width="8" height="8" fill="#f0e2b8"/><rect width="4" height="8" fill="#c6322f" opacity=".6"/><rect width="8" height="4" fill="#c6322f" opacity=".6"/>
  </pattern></defs>
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M24 28Q48 14 72 28L77 38H19Z" fill="url(#find-gingham)" stroke="#6b4a2a" stroke-width="2"/>
    <rect x="25" y="36" width="46" height="6" rx="2" fill="#c9a24a" stroke="#5c4018" stroke-width="2"/>
    <path d="M27 40H69V76Q69 87 59 87H37Q27 87 27 76Z" fill="#a81f30" stroke="#4c0b14" stroke-width="2.5"/>
    <path d="M30 42H66" stroke="#e9c0bf" stroke-width="2" opacity=".6"/>
    <path d="M33 48V74" stroke="#ff9a9f" stroke-width="3" opacity=".6"/>
    <path d="M24 40H72" stroke="#7a5a35" stroke-width="3" stroke-dasharray="4 2"/>
    <rect x="34" y="52" width="30" height="24" rx="3" fill="#f0e2b8" stroke="#8a6d3a" stroke-width="1.5"/>
    <path d="M49 74C38 68 38 58 49 59C60 58 60 68 49 74Z" fill="#c6222f"/>
    <path d="M44 59L49 55L54 59L49 61Z" fill="#3f7a35"/>
    <circle cx="46" cy="64" r=".9" fill="#f4d08a"/><circle cx="52" cy="65" r=".9" fill="#f4d08a"/><circle cx="49" cy="68" r=".9" fill="#f4d08a"/>
  </g>`),

  apples: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <circle cx="33" cy="38" r="14" fill="#c82f2a" stroke="#5e1410" stroke-width="2.5"/>
    <circle cx="62" cy="36" r="14" fill="#b3241f" stroke="#5e1410" stroke-width="2.5"/>
    <circle cx="47" cy="28" r="14" fill="#d8453a" stroke="#5e1410" stroke-width="2.5"/>
    <path d="M47 14L49 7M33 25L32 19M62 23L65 17" stroke="#4a3018" stroke-width="2.5"/>
    <path d="M50 10Q60 4 68 9Q60 15 50 10Z" fill="#4f8a3a" stroke="#2b4f1f" stroke-width="1.5"/>
    <path d="M40 22Q42 18 47 18M26 34Q27 30 31 29M56 31Q57 27 62 27" stroke="#fff" stroke-width="2.2" opacity=".5" fill="none"/>
    <path d="M22 48C14 66 18 84 36 86H62C80 84 84 66 74 48Q48 42 22 48Z" fill="#c9a671" stroke="#6b5230" stroke-width="2.8"/>
    <path d="M22 62H32M60 70H72M40 78H52M30 52L36 56M64 56L68 62" stroke="#a8844d" stroke-width="1.5" opacity=".8"/>
    <path d="M23 50Q48 60 74 50" fill="none" stroke="#7a5430" stroke-width="5"/>
    <path d="M44 56L40 70M52 56L56 68" stroke="#7a5430" stroke-width="3"/>
    <rect x="62" y="68" width="10" height="9" fill="#a8844d" stroke="#6b5230" stroke-width="1" stroke-dasharray="2 1"/>
    <circle cx="84" cy="82" r="8" fill="#b3241f" stroke="#5e1410" stroke-width="2"/>
  </g>`),

  teddy: icon(`
  <g stroke-linejoin="round" stroke-linecap="round" stroke="${ink}" stroke-width="2.4">
    <circle cx="30" cy="20" r="10" fill="#b98e5c"/><circle cx="30" cy="20" r="5" fill="#8a6040" stroke="none"/>
    <circle cx="66" cy="20" r="10" fill="#b98e5c"/><circle cx="66" cy="20" r="5" fill="#8a6040" stroke="none"/>
    <ellipse cx="29" cy="86" rx="14" ry="8" fill="#b98e5c"/><ellipse cx="67" cy="86" rx="14" ry="8" fill="#b98e5c"/>
    <ellipse cx="28" cy="87" rx="7" ry="4" fill="#d9bc8c" stroke="none"/><ellipse cx="68" cy="87" rx="7" ry="4" fill="#d9bc8c" stroke="none"/>
    <ellipse cx="48" cy="68" rx="23" ry="22" fill="#b98e5c"/>
    <ellipse cx="22" cy="62" rx="8" ry="14" transform="rotate(25 22 62)" fill="#b98e5c"/>
    <ellipse cx="74" cy="62" rx="8" ry="14" transform="rotate(-25 74 62)" fill="#b98e5c"/>
    <ellipse cx="48" cy="70" rx="13" ry="14" fill="#d9bc8c" stroke="none"/>
    <rect x="54" y="62" width="12" height="12" fill="#d0a23a" stroke="#6b4a1a" stroke-width="1.2" stroke-dasharray="2 1.5" transform="rotate(8 60 68)"/>
    <circle cx="48" cy="34" r="22" fill="#b98e5c"/>
    <path d="M30 54Q48 64 66 54L64 60Q48 70 32 60Z" fill="#a23a35"/>
    <ellipse cx="48" cy="41" rx="11" ry="8.5" fill="#d9bc8c"/>
    <ellipse cx="48" cy="37" rx="4.2" ry="3" fill="#2a1d14"/>
    <path d="M48 40V44M44 45Q48 48 52 45" fill="none" stroke-width="1.8"/>
    <circle cx="38" cy="29" r="3.2" fill="#2a1d14" stroke="none"/>
    <path d="M55 26L61 32M61 26L55 32" stroke="#7a1f1a" stroke-width="2"/>
    <path d="M70 30L74 27M71 33L76 32" stroke="#e3d2a4" stroke-width="1.6" fill="none"/>
    <path d="M30 28Q34 18 42 16" stroke="#e0c08e" stroke-width="2" opacity=".6" fill="none"/>
  </g>`),

  compass: icon(`
  <g stroke-linejoin="round" stroke-linecap="round">
    <circle cx="48" cy="11" r="7" fill="none" stroke="#bf8f3c" stroke-width="3.5"/>
    <rect x="43" y="14" width="10" height="9" rx="2" fill="#bf8f3c" stroke="#5a3c0f" stroke-width="2"/>
    <circle cx="48" cy="55" r="35" fill="#bf8f3c" stroke="#5a3c0f" stroke-width="3"/>
    <circle cx="48" cy="55" r="29" fill="#d9b25a" stroke="#7a5a22" stroke-width="1.5"/>
    <circle cx="48" cy="55" r="25" fill="#f0e4c0" stroke="#7a5a22" stroke-width="1.5"/>
    <path d="M48 32V37M48 73V78M25 55H30M66 55H71M32 39L35 42M64 39L61 42M32 71L35 68M64 71L61 68" stroke="#3a2a1a" stroke-width="2"/>
    <g transform="rotate(32 48 55)">
      <path d="M48 33L54 55H42Z" fill="#c2362a" stroke="#6a1a12" stroke-width="1.3"/>
      <path d="M48 77L54 55H42Z" fill="#4b5156" stroke="#2a2d30" stroke-width="1.3"/>
    </g>
    <circle cx="48" cy="55" r="3" fill="#d9b45a" stroke="#5a3c0f" stroke-width="1.2"/>
    <path d="M26 44Q30 33 42 30" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/>
    <path d="M73 70L78 74" stroke="#7a5a22" stroke-width="2" opacity=".7"/>
  </g>`),
}
