import { findIcons } from './findIcons'
import type { Item } from './grid'

// The item faces are drawn in bag coordinates so that they rotate as a unit.
function picture(width: number, height: number, shapes: string) {
  return `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}">${shapes}</svg>`
}

const shopper = picture(
  72,
  90,
  `
  <path d="M17 43C21 9 23 5 31 5S43 13 43 43M27 43C30 9 31 5 38 5S51 14 53 43" fill="none" stroke="#f4e3bf" stroke-width="4"/>
  <path d="M11 33L60 34L69 81L58 87L3 83Z" fill="#ecdfc3"/>
  <path d="M3 83L14 56L10 81L16 76L14 84M57 86L59 36L69 81Z" fill="#ac976a"/>
  <path d="M36 51C12 44 14 77 35 73C55 77 55 46 36 51Z" fill="#cf4a2d"/>
  <path d="M35 54L24 55L31 51L25 47L34 50L37 39L38 50L47 47L40 52L46 58L36 54L30 60Z" fill="#486337"/>
  <path d="M23 60L24 57M24 64L26 67" stroke="#ffe0a2" stroke-width="2"/>`,
)

const backpack = picture(
  72,
  90,
  `
  <path d="M27 14C26 1 46 1 45 14" stroke="#c6a067" stroke-width="5" fill="none"/>
  <rect x="7" y="12" width="58" height="73" rx="18" stroke="#af9768" stroke-width="3" fill="#384951"/>
  <path d="M14 48V33Q16 5 47 17Q58 22 58 34V49" fill="#526065" stroke="#293338" stroke-width="4"/>
  <path d="M25 35L36 24L47 35L36 46Z" fill="#c6935b"/><path d="M34 31V39M38 31V39" stroke="#4e3827" stroke-width="1.5"/>
  <rect x="14" y="51" width="44" height="28" rx="7" fill="#52646b" stroke="#a38760" stroke-width="2"/>
  <path d="M16 59H56" fill="none" stroke="#1c2b30" stroke-width="3"/>`,
)

export function container(size: number) {
  return size > 3 ? backpack : shopper
}

function eyelet(x: number, y: number) {
  return `<g transform="translate(${x} ${y})">
    <circle r="8" fill="#362915" stroke="#713211" stroke-width="3"/>
    <circle r="6" fill="#18201b" stroke="#d4b989" stroke-width="3"/>
    <path d="M-7 0A7 7 0 0 1 4 -6" fill="none" stroke="#fff1d2" stroke-width="1.6"/>
  </g>`
}

const tarp = picture(
  160,
  240,
  `
  <defs>
    <linearGradient id="tarp-sun" x2="95%" y2="43%">
      <stop stop-color="#f39444"/><stop offset=".26" stop-color="#cc5824"/>
      <stop offset=".58" stop-color="#ec7b32"/><stop offset="1" stop-color="#a03916"/>
    </linearGradient>
    <pattern id="tarp-stitch" width="7" height="7" patternUnits="userSpaceOnUse">
      <path d="M7 0H0V7" fill="none" stroke="#4d2211" stroke-width=".7" opacity=".34"/>
    </pattern>
  </defs>
  <g stroke-linejoin="round" stroke="#672a12">
    <path d="M9 10L145 4L154 23L150 188L156 229L138 236L8 235L16 127Z" fill="#863315" stroke-width="3"/>
    <path d="M12 14L147 13L145 155L151 225Q97 229 9 231L5 211Z" fill="#d0511d"/>
    <path d="M9 221Q31 228 62 224L135 219L148 222Q63 229 9 226Z" fill="#66260f"/>
    <path d="M6 14Q77 12 135 4L141 16L137 147L141 206L133 216Q63 214 8 223L3 209L10 133Z" fill="url(#tarp-sun)" stroke-width="2"/>
  </g>
  <path d="M6 14L135 4L141 16L137 147L141 206L133 216L8 223L3 209L10 133Z" fill="url(#tarp-stitch)"/>
  <path d="M10 19L131 10L134 26L131 143L135 208L8 217Z" fill="none" stroke="#632e13" stroke-width="1.3" stroke-dasharray="3 2" opacity=".8"/>
  <path d="M11 58L91 30L23 61L100 53L8 70ZM13 162L122 42L30 154L121 102L58 146L116 135L12 170ZM121 29L124 114L130 52ZM6 196L114 178L10 201Z" fill="#602510" opacity=".3"/>
  <path d="M6 19L9 15L101 10M6 174Q38 155 108 69M22 215L123 210M145 23L144 119M29 231L128 227" stroke="#ffb365" stroke-width="2" fill="none" opacity=".72"/>
  ${eyelet(120, 23)}${eyelet(119, 195)}
  <path d="M34 25L54 23L56 34L35 36Z" fill="#e1ae75"/>
  <path d="M37 28L50 26M38 31L53 29" stroke="#562c19" stroke-width="1.6"/>`,
)

function strand(path: string) {
  return `<g fill="none" stroke-linecap="round">
    <path d="${path}" stroke="#523318" stroke-width="10"/>
    <path d="${path}" stroke="#b57b3f" stroke-width="8"/>
    <path d="${path}" stroke="#825024" stroke-width="8" stroke-dasharray="1 5"/>
    <path d="${path}" stroke="#f4ce88" stroke-width="3.5" stroke-dasharray="2 4" stroke-dashoffset="-2" transform="translate(-1 -1)"/>
  </g>`
}

const cord = picture(
  100,
  200,
  `
  ${[0, 1, 2]
    .map((i) => {
      const d = i * 8
      return strand(
        `M${35 + i * 5} 100 C${33 + d} 85 ${-31 + d * 1.8} ${8 + d} 50 ${6 + d} C${126 - d * 1.6} ${6 + d} ${67 - d} 88 ${65 - i * 5} 100 C${68 - d} 125 ${128 - d * 1.8} ${193 - d} 50 ${194 - d} C${-17 + d * 1.6} ${194 - d} ${30 + d} 122 ${35 + i * 5} 100Z`,
      )
    })
    .join('')}
  ${strand('M32 98Q9 64 10 39Q14 15 38 11M39 101Q7 172 29 187M55 92Q92 185 64 185')}
  ${[0, 1, 2, 3, 4].map((i) => strand(`M24 ${81 + i * 9}Q48 ${85 + i * 9} 76 ${77 + i * 9}`)).join('')}
  ${strand('M31 85Q50 94 72 117')}`,
)

const beanCan = picture(
  100,
  106,
  `
  <defs>
    <linearGradient id="beans-metal">
      <stop stop-color="#5a4831"/><stop offset=".16" stop-color="#e6c591"/><stop offset=".33" stop-color="#856c47"/>
      <stop offset=".65" stop-color="#ecdfb0"/><stop offset="1" stop-color="#584020"/>
    </linearGradient>
    <linearGradient id="beans-shade"><stop stop-color="#441709" stop-opacity=".5"/><stop offset=".22" stop-color="#fff5c3" stop-opacity=".2"/><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".5"/></linearGradient>
  </defs>
  <path d="M7 14H93V94C93 109 7 109 7 94Z" fill="url(#beans-metal)"/>
  <path d="M8 16H92V88C93 102 7 102 8 88Z" fill="#a93818"/>
  <path d="M8 23Q50 36 92 23V56Q50 65 8 56Z" fill="#efe2bc"/>
  <text x="50" y="51" text-anchor="middle" fill="#512611" font-family="'Barlow Condensed',sans-serif" font-size="24" font-weight="700">BONEN</text>
  ${Array.from({ length: 15 }, (_, i) => {
    const x = 18 + (i % 5) * 16
    const y = 61 + Math.floor(i / 5) * 11 + (i % 5 === 0 || i % 5 === 4 ? 1 : 6)
    return `<g transform="translate(${x} ${y}) rotate(${((i * 43) % 70) - 35})">
      <ellipse rx="9" ry="6" fill="#c3581f" stroke="#7d3216"/><path d="M-5 -2L0 -3" stroke="#f7ad5c" stroke-width="2.5" stroke-linecap="round"/></g>`
  }).join('')}
  <path d="M7 14H93V90C93 105 7 105 7 90Z" fill="url(#beans-shade)"/>
  <ellipse cx="50" cy="13" rx="43" ry="10" stroke="url(#beans-metal)" stroke-width="5" fill="#947a4d"/>
  <ellipse cx="50" cy="13" rx="33" ry="6" fill="none" stroke="#e1c494" stroke-width="1.5"/>
  <ellipse cx="50" cy="13" rx="23" ry="4" fill="none" stroke="#cfae77" stroke-width="1.5"/>`,
)

const goose = picture(
  172,
  172,
  `
  <defs>
    <linearGradient id="goose-ivory" x2="65%" y2="90%">
      <stop stop-color="#fffdf3"/><stop offset=".46" stop-color="#eee1c5"/><stop offset="1" stop-color="#afa082"/>
    </linearGradient>
  </defs>
  <path d="M67 143Q70 153 49 156L50 163Q65 167 84 162L83 142M95 143L93 154L75 163L82 169L112 164L109 135Z" fill="#d46f21" stroke="#8c4719" stroke-width="3"/>
  <path d="M32 24Q43 1 63 8C92 16 75 58 85 70Q97 85 112 85Q145 91 158 77Q168 98 144 116Q141 139 117 149Q49 164 40 112C37 84 62 66 58 42L36 35Z" fill="url(#goose-ivory)" stroke="#d7c6a4" stroke-width="2"/>
  <path d="M77 84C92 71 112 95 150 88Q154 96 138 101Q143 111 126 116Q126 125 112 124C86 125 63 103 77 84Z" stroke="#b6a281" stroke-width="2" fill="#e7dabe"/>
  <path d="M90 95Q105 109 138 101M87 102Q99 117 126 116M44 21Q54 11 63 19M50 104Q52 92 60 81" fill="none" stroke="#fffaf0" stroke-linecap="round" stroke-width="4"/>
  <path d="M37 20Q25 28 8 29L11 37L43 36Z" fill="#ea8326" stroke="#b25b1e" stroke-width="2"/>
  <path d="M10 34L38 32" stroke="#8d4319" stroke-width="2"/>
  <circle cx="56" cy="25" r="4" fill="#2f251c"/><circle cx="55" cy="24" r="1" fill="#fff"/>
  <path d="M55 117L65 115L70 127L68 134M96 143L105 134L112 138L119 135" fill="none" stroke="#887858" stroke-width="1.5"/>
  <path d="M46 110L52 114L57 111L59 120L53 125L49 122Z" fill="#9e6534"/>`,
)

export const artwork: Record<Item, string> = { tarp, cord, beans: beanCan, goose, ...findIcons }
