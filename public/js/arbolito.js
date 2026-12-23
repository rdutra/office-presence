/* Bajo el arbolito: Christmas in Uruguay, under the family tree. Each person is always the same toy.
   Keys: f = a gag, a = replay an arrival. Preview a date: ?template=arbolito&date=2026-12-24&time=21:00 */
(() => {
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){ let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const keyOf = p => p.user_id || p.person;
let UID = 0;
const badPhotos = new Set();

/* ---------- shared toy parts ---------- */
const SKINS = ['#f3cfa8', '#e6b88c', '#c98d5e', '#9a6238', '#f7dcc0'];
const HAIRS = ['#3b2416', '#6b3a1c', '#1d1b1a', '#b5651d', '#d9a441', '#8a8580'];
function face(cx, cy, k, sleep, o = {}){
  const e = (o.gap || 9.5) * k, ink = o.ink || '#2a1a12';
  let s = '';
  if (sleep) s += `<path d="M${cx - e - 4 * k} ${cy} q${4 * k} ${3.4 * k} ${8 * k} 0 M${cx + e - 4 * k} ${cy} q${4 * k} ${3.4 * k} ${8 * k} 0" stroke="${ink}" stroke-width="${2.4 * k}" fill="none" stroke-linecap="round"/>`;
  else s += `<ellipse cx="${cx - e}" cy="${cy}" rx="${3.5 * k}" ry="${4.4 * k}" fill="${ink}"/><ellipse cx="${cx + e}" cy="${cy}" rx="${3.5 * k}" ry="${4.4 * k}" fill="${ink}"/><circle cx="${cx - e + 1.2 * k}" cy="${cy - 1.6 * k}" r="${1.2 * k}" fill="#fff"/><circle cx="${cx + e + 1.2 * k}" cy="${cy - 1.6 * k}" r="${1.2 * k}" fill="#fff"/>`;
  if (!o.noCheeks) s += `<circle cx="${cx - e - 6.5 * k}" cy="${cy + 8.5 * k}" r="${5.4 * k}" fill="#e9705f" opacity=".5"/><circle cx="${cx + e + 6.5 * k}" cy="${cy + 8.5 * k}" r="${5.4 * k}" fill="#e9705f" opacity=".5"/>`;
  if (!o.noMouth) s += sleep ? `<ellipse cx="${cx}" cy="${cy + 11 * k}" rx="${3 * k}" ry="${2.3 * k}" fill="#7a3a22"/>` : `<path d="M${cx - 6.5 * k} ${cy + 8.5 * k} q${6.5 * k} ${6.5 * k} ${13 * k} 0" stroke="#5a2a14" stroke-width="${2.5 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}
/* a photo cut out with scissors and glued on, like a school craft */
function photo(cx, cy, r, url){
  const id = 'ph' + (++UID); let pts = '', pts2 = '';
  const h = hash(url + id);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, j = 1 + (((h >>> (i * 2)) & 3) - 1.5) * .035; pts += `${(cx + Math.cos(a) * r * j).toFixed(1)},${(cy + Math.sin(a) * r * j).toFixed(1)} `; pts2 += `${(cx + Math.cos(a) * (r + 4.5) * j).toFixed(1)},${(cy + Math.sin(a) * (r + 4.5) * j).toFixed(1)} `; }
  return `<g transform="rotate(${(h % 13) - 6} ${cx} ${cy})"><polygon points="${pts2}" fill="#0002" transform="translate(1.5 2.5)"/><polygon points="${pts2}" fill="#fffdf6"/><clipPath id="${id}"><polygon points="${pts}"/></clipPath>` +
    `<image href="${esc(url)}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` +
    `<rect x="${cx - 13}" y="${cy - r - 9}" width="26" height="11" fill="#f5e7a8" opacity=".85" transform="rotate(-5 ${cx} ${cy - r})"/></g>`;
}
const shadow = (rx = 52, cx = 80) => `<ellipse cx="${cx}" cy="194" rx="${rx}" ry="7" fill="#5a3413" opacity=".22"/>`;
const pick = (arr, h, sh) => arr[(h >>> sh) % arr.length];

/* ---------- the 10 toys. each: draw(h, f) where f(cx,cy,k,opts) draws the face or the glued photo ---------- */
const TOYS = [
  { name: 'robot de lata', top: [80, 4], draw(h, f){
    const [c1, c1d, c2] = pick([['#3f8fb0', '#2f7391', '#e9b949'], ['#d2553f', '#b03f2c', '#f1e2c0'], ['#e0a93a', '#c08a22', '#3f8fb0']], h, 8);
    return shadow(46) +
      `<rect x="56" y="154" width="18" height="32" fill="#8d979c"/><rect x="86" y="154" width="18" height="32" fill="#8d979c"/><rect x="46" y="180" width="32" height="14" rx="5" fill="${c1d}"/><rect x="82" y="180" width="32" height="14" rx="5" fill="${c1d}"/>` +
      `<rect x="18" y="96" width="20" height="46" rx="9" fill="${c1d}"/><rect x="122" y="96" width="20" height="46" rx="9" fill="${c1d}"/><circle cx="28" cy="148" r="10" fill="#aeb7bb"/><circle cx="132" cy="148" r="10" fill="#aeb7bb"/>` +
      `<rect x="134" y="112" width="12" height="6" fill="#c9a23a"/><ellipse cx="152" cy="115" rx="7" ry="12" fill="none" stroke="#e2b93f" stroke-width="5"/>` +
      `<rect x="36" y="88" width="88" height="72" rx="11" fill="${c1}"/><rect x="36" y="88" width="20" height="72" rx="10" fill="#fff" opacity=".13"/>` +
      `<rect x="50" y="100" width="60" height="30" rx="5" fill="#fbf1dc"/><circle cx="63" cy="115" r="6.5" fill="#d2553f"/><circle cx="80" cy="115" r="6.5" fill="#e9b949"/><circle cx="97" cy="115" r="6.5" fill="#2f8a57"/><rect x="54" y="140" width="52" height="7" rx="3.5" fill="${c1d}"/>` +
      `<rect x="68" y="78" width="24" height="12" fill="#8d979c"/><rect x="31" y="42" width="12" height="22" rx="4" fill="${c2}"/><rect x="117" y="42" width="12" height="22" rx="4" fill="${c2}"/>` +
      `<rect x="78" y="10" width="4" height="18" fill="#8d979c"/><circle cx="80" cy="9" r="7.5" fill="#d2553f"/>` +
      `<rect x="40" y="24" width="80" height="58" rx="13" fill="#dfe4e6"/><rect x="40" y="24" width="18" height="58" rx="9" fill="#fff" opacity=".35"/>` +
      f(80, 50, 1.15);
  } },
  { name: 'carpincho de peluche', top: [52, 40], draw(h, f){
    const [c1, c2, c3] = pick([['#a56a3a', '#b98150', '#7d4c26'], ['#96603a', '#ad7a4e', '#6e4324'], ['#b47a44', '#c7905c', '#8a5a2e']], h, 8);
    return carpincho(c1, c2, c3, pick(['#c8302a', '#2f8a57', '#f1e2c0'], h, 11), f);
  } },
  { name: 'futbolista celeste', top: [80, 12], draw(h, f){
    const skin = pick(SKINS, h, 8), hair = pick(HAIRS, h, 11), num = [10, 9, 5, 7, 22, 3, 15, 21][((h >>> 13) ^ (h >>> 3)) % 8], st = ((h >>> 17) ^ (h >>> 6)) % 3;
    return `<ellipse cx="80" cy="190" rx="54" ry="8" fill="#256e45"/><ellipse cx="80" cy="186" rx="54" ry="8" fill="#39a065"/>` +
      `<rect x="61" y="140" width="15" height="28" fill="${skin}"/><rect x="84" y="140" width="15" height="28" fill="${skin}"/><rect x="60" y="158" width="17" height="20" rx="3" fill="#1d1d1d"/><rect x="83" y="158" width="17" height="20" rx="3" fill="#1d1d1d"/><rect x="60" y="158" width="17" height="5" fill="#69bdea"/><rect x="83" y="158" width="17" height="5" fill="#69bdea"/>` +
      `<ellipse cx="66" cy="182" rx="13" ry="6.5" fill="#111"/><ellipse cx="94" cy="182" rx="13" ry="6.5" fill="#111"/>` +
      `<path d="M55 120 h50 l3 28 h-23 l-5 -13 l-5 13 h-23 z" fill="#1d1d1d"/>` +
      `<path d="M52 82 L31 112 L43 121 L60 100 Z" fill="#69bdea"/><path d="M108 82 L129 112 L117 121 L100 100 Z" fill="#69bdea"/><circle cx="35" cy="121" r="9" fill="${skin}"/><circle cx="125" cy="121" r="9" fill="${skin}"/>` +
      `<path d="M52 78 Q80 68 108 78 L109 126 Q80 133 51 126 Z" fill="#69bdea"/><path d="M52 78 Q60 74 66 73 L64 128 Q57 127 51 126 Z" fill="#fff" opacity=".2"/>` +
      `<path d="M69 73 L80 86 L91 73" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<text x="80" y="117" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="25" fill="#fff">${num}</text>` +
      `<circle cx="126" cy="174" r="14" fill="#fff" stroke="#222" stroke-width="2.5"/><path d="M126 166 l7 5 l-3 8 h-8 l-3 -8 z" fill="#222"/>` +
      `<circle cx="80" cy="44" r="28" fill="${skin}"/>` +
      (st === 0 ? `<path d="M52 44 C50 22 66 12 82 13 C98 12 110 24 108 44 C102 32 92 28 80 30 C68 28 58 32 52 44 Z" fill="${hair}"/>` :
       st === 1 ? `<path d="M52 42 C52 20 68 12 80 12 C96 12 108 22 108 42 C100 36 96 26 90 24 C80 34 62 34 52 42 Z" fill="${hair}"/>` :
                  `<path d="M51 46 C47 18 70 6 84 14 C100 8 114 26 109 46 C104 36 98 30 80 31 C62 30 56 36 51 46 Z" fill="${hair}"/><circle cx="80" cy="12" r="9" fill="${hair}"/>`) +
      f(80, 48, 1);
  } },
  { name: 'ñandú de peluche', top: [56, 6], draw(h, f){
    const [c1, c2, c3] = pick([['#8f8478', '#b3a898', '#6f655b'], ['#9a8068', '#bea58c', '#77604c'], ['#7f8a90', '#a8b2b6', '#5f6a70']], h, 8);
    return shadow(40, 90) +
      `<path d="M78 148 L72 186 M100 148 L106 186" stroke="#d79a78" stroke-width="7" stroke-linecap="round"/><circle cx="75" cy="168" r="5.5" fill="#d79a78"/><circle cx="103" cy="168" r="5.5" fill="#d79a78"/>` +
      `<path d="M72 187 l-14 6 M72 187 l1 8 M72 187 l13 5 M106 187 l-13 5 M106 187 l1 8 M106 187 l14 6" stroke="#d79a78" stroke-width="5.5" stroke-linecap="round"/>` +
      `<path d="M128 100 Q158 96 152 132 Q146 116 132 124 Z" fill="${c3}"/>` +
      `<ellipse cx="92" cy="116" rx="48" ry="40" fill="${c1}"/>` +
      `<path d="M62 132 q8 12 16 0 q8 12 16 0 q8 12 16 0 q8 12 16 0" stroke="${c3}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>` +
      `<path d="M74 98 Q108 84 134 110 Q112 140 80 126 Z" fill="${c3}"/><path d="M84 104 q12 -6 26 0 M88 114 q10 -4 20 2" stroke="${c1}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M62 106 C52 86 60 70 56 50" stroke="${c2}" stroke-width="20" stroke-linecap="round" fill="none"/>` +
      `<path d="M50 14 l-5 -12 M57 12 l0 -13 M64 14 l6 -11" stroke="${c3}" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="56" cy="38" r="25" fill="${c2}"/>` +
      f(56, 34, .92, { beak: true });
  } },
  { name: 'muñeca de trapo', top: [80, 6], draw(h, f){
    const [c1, c2] = pick([['#2f8a57', '#f5c95a'], ['#3f6fb0', '#f1a13a'], ['#c8436a', '#69bdea']], h, 8), hair = pick(['#d2553f', '#e9a02c', '#5a2f18', '#1d1b1a'], h, 11);
    return shadow(44) +
      `<rect x="60" y="150" width="15" height="36" fill="#fbf1dc"/><rect x="85" y="150" width="15" height="36" fill="#fbf1dc"/><g fill="#c8302a"><rect x="60" y="156" width="15" height="6"/><rect x="60" y="168" width="15" height="6"/><rect x="85" y="156" width="15" height="6"/><rect x="85" y="168" width="15" height="6"/></g>` +
      `<ellipse cx="65" cy="188" rx="14" ry="7.5" fill="#3b2416"/><ellipse cx="95" cy="188" rx="14" ry="7.5" fill="#3b2416"/>` +
      `<path d="M56 92 L27 126 M104 92 L133 126" stroke="#f7dcc0" stroke-width="15" stroke-linecap="round"/><path d="M56 90 L42 107 M104 90 L118 107" stroke="${c1}" stroke-width="19" stroke-linecap="round"/>` +
      `<path d="M57 80 L103 80 L126 156 Q80 170 34 156 Z" fill="${c1}"/><g fill="#fff" opacity=".35"><circle cx="52" cy="140" r="4"/><circle cx="112" cy="138" r="4"/><circle cx="46" cy="118" r="3.5"/><circle cx="114" cy="114" r="3.5"/><circle cx="60" cy="96" r="3"/><circle cx="102" cy="96" r="3"/><circle cx="76" cy="160" r="3.5"/></g>` +
      `<path d="M66 102 h28 l9 50 q-23 7 -46 0 z" fill="#fbf1dc"/><rect x="72" y="122" width="17" height="17" fill="${c2}" transform="rotate(8 80 130)"/><path d="M70 120 l22 4 M68 140 l22 4" stroke="#3b2416" stroke-width="1.6" stroke-dasharray="3 3"/>` +
      `<path d="M60 80 Q80 98 100 80 Z" fill="#fbf1dc"/>` +
      `<ellipse cx="33" cy="58" rx="13" ry="23" fill="${hair}" transform="rotate(14 33 58)"/><ellipse cx="127" cy="58" rx="13" ry="23" fill="${hair}" transform="rotate(-14 127 58)"/>` +
      `<path d="M30 36 l-10 -8 v16 z M30 36 l10 -8 v16 z" fill="${c2}"/><path d="M130 36 l-10 -8 v16 z M130 36 l10 -8 v16 z" fill="${c2}"/>` +
      `<circle cx="80" cy="46" r="36" fill="${hair}"/><circle cx="80" cy="50" r="31" fill="#f7dcc0"/>` +
      `<path d="M50 44 Q58 22 80 32 Q102 22 110 44 Q104 12 80 13 Q56 12 50 44 Z" fill="${hair}"/>` +
      f(80, 52, 1.05, { button: true });
  } },
  { name: 'trompo', top: [76, 4], draw(h, f){
    const [c1, c2, c3] = pick([['#cf9450', '#c8302a', '#2f8a57'], ['#cf9450', '#3f6fb0', '#f5c95a'], ['#c98a45', '#2f8a57', '#c8302a']], h, 8), id = 'tr' + (++UID);
    return `<ellipse cx="86" cy="194" rx="26" ry="5" fill="#5a3413" opacity=".22"/>` +
      `<path d="M112 150 C150 150 150 178 122 182 C100 186 104 196 130 194" stroke="#f1e2c0" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      `<g transform="rotate(-7 80 192)"><rect x="70" y="8" width="20" height="26" rx="6" fill="${c2}"/><path d="M79 180 h4 l-2 14 z" fill="#8d979c"/>` +
      `<clipPath id="${id}"><path d="M80 26 C128 26 140 54 138 84 C136 124 104 160 84 184 L78 184 C58 160 26 124 24 84 C22 54 34 26 80 26 Z"/></clipPath>` +
      `<g clip-path="url(#${id})"><rect x="10" y="20" width="140" height="170" fill="${c1}"/><rect x="10" y="104" width="140" height="90" fill="${c2}"/><rect x="10" y="116" width="140" height="9" fill="#fbf1dc"/><rect x="10" y="134" width="140" height="12" fill="${c3}"/><rect x="10" y="20" width="140" height="18" fill="${c3}"/><rect x="24" y="20" width="26" height="170" fill="#fff" opacity=".16"/></g>` +
      f(81, 70, 1.12) + `</g>`;
  } },
  { name: 'osito', top: [80, 18], draw(h, f){
    const [c1, c2, c3] = pick([['#dba24e', '#f3d9a4', '#b97f30'], ['#c98a52', '#f1d3b0', '#a36a38'], ['#efe2c6', '#fffaf0', '#cdbb96']], h, 8), bow = pick(['#c8302a', '#2f8a57', '#3f6fb0'], h, 11);
    return shadow(50) +
      `<circle cx="50" cy="178" r="18" fill="${c1}"/><circle cx="110" cy="178" r="18" fill="${c1}"/><circle cx="50" cy="180" r="9.5" fill="${c2}"/><circle cx="110" cy="180" r="9.5" fill="${c2}"/>` +
      `<ellipse cx="38" cy="124" rx="14" ry="23" fill="${c3}" transform="rotate(24 38 124)"/><ellipse cx="122" cy="124" rx="14" ry="23" fill="${c3}" transform="rotate(-24 122 124)"/>` +
      `<ellipse cx="80" cy="136" rx="41" ry="45" fill="${c1}"/><ellipse cx="80" cy="144" rx="25" ry="28" fill="${c2}"/>` +
      `<circle cx="49" cy="33" r="15" fill="${c1}"/><circle cx="111" cy="33" r="15" fill="${c1}"/><circle cx="49" cy="33" r="8" fill="${c2}"/><circle cx="111" cy="33" r="8" fill="${c2}"/>` +
      `<circle cx="80" cy="60" r="37" fill="${c1}"/>` +
      `<path d="M80 96 l-20 -9 v20 z M80 96 l20 -9 v20 z" fill="${bow}"/><circle cx="80" cy="97" r="5.5" fill="${bow}"/><circle cx="80" cy="97" r="5.5" fill="#000" opacity=".15"/>` +
      f(80, 56, 1.1, { muzzle: c2 });
  } },
  { name: 'caballito de madera', top: [40, 18], draw(h, f){
    const [c1, c2, c3] = pick([['#f7ecd2', '#c8302a', '#6b3a1c'], ['#8a5632', '#2f8a57', '#2a1a12'], ['#fbf6ea', '#3f6fb0', '#8a8580']], h, 8);
    return `<path d="M8 164 Q80 204 152 164 L156 175 Q80 218 4 175 Z" fill="${c2}"/><path d="M8 164 Q80 204 152 164 L153 168 Q80 208 7 168 Z" fill="#fff" opacity=".25"/>` +
      `<g fill="${c1}"><rect x="50" y="126" width="13" height="56"/><rect x="118" y="126" width="13" height="50"/></g><g fill="#000" opacity=".1"><rect x="50" y="126" width="13" height="56"/><rect x="118" y="126" width="13" height="50"/></g>` +
      `<rect x="66" y="126" width="13" height="60" fill="${c1}"/><rect x="104" y="126" width="13" height="58" fill="${c1}"/>` +
      `<path d="M132 98 Q160 98 154 144 Q146 122 130 116 Z" fill="${c3}"/>` +
      `<rect x="44" y="86" width="96" height="52" rx="25" fill="${c1}"/>` +
      `<path d="M46 112 L38 58 L76 50 L90 100 Z" fill="${c1}"/>` +
      `<path d="M64 30 Q98 44 92 96 L78 96 Q82 62 58 44 Z" fill="${c3}"/>` +
      `<path d="M58 34 L66 10 L78 36 Z" fill="${c1}"/>` +
      `<rect x="4" y="28" width="74" height="48" rx="23" fill="${c1}" transform="rotate(-12 41 52)"/>` +
      `<path d="M76 84 h42 v22 q-21 11 -42 0 z" fill="${c2}"/><path d="M76 84 h42 v7 h-42 z" fill="#f5c95a"/>` +
      `<g fill="${c2}" opacity=".35"><circle cx="128" cy="108" r="6"/><circle cx="118" cy="122" r="4.5"/><circle cx="58" cy="118" r="5"/></g>` +
      `<path d="M28 44 Q30 62 36 74" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      f(46, 50, 1, { horse: true });
  } },
  { name: 'mamushka', top: [80, 6], draw(h, f){
    const [c1, c2, c3] = pick([['#c8302a', '#f5c95a', '#2f8a57'], ['#2f8a57', '#f5c95a', '#c8302a'], ['#3f6fb0', '#f1a13a', '#c8436a']], h, 8), hair = pick(HAIRS, h, 11);
    return shadow(50) +
      `<path d="M80 10 C110 10 124 38 117 68 C142 96 146 152 126 186 Q80 200 34 186 C14 152 18 96 43 68 C36 38 50 10 80 10 Z" fill="${c1}"/>` +
      `<path d="M52 22 C40 40 42 60 46 70 C24 98 20 150 36 184 L46 187 C30 150 34 100 56 72 C50 54 50 36 60 20 Z" fill="#fff" opacity=".16"/>` +
      `<ellipse cx="80" cy="138" rx="35" ry="40" fill="#fbf1dc"/>` +
      `<g transform="translate(80 132)"><g fill="${c1}"><circle cx="0" cy="-12" r="8"/><circle cx="11.5" cy="-3.5" r="8"/><circle cx="7" cy="10" r="8"/><circle cx="-7" cy="10" r="8"/><circle cx="-11.5" cy="-3.5" r="8"/></g><circle r="6.5" fill="${c2}"/><path d="M-6 22 q-12 2 -14 14 q12 0 14 -14 z M6 22 q12 2 14 14 q-12 0 -14 -14 z" fill="${c3}"/></g>` +
      `<path d="M64 84 Q80 96 96 84 L92 98 Q80 104 68 98 Z" fill="${c2}"/>` +
      `<circle cx="80" cy="52" r="29" fill="#f7dcc0"/><path d="M52 46 Q60 24 80 30 Q100 24 108 46 Q102 22 80 23 Q58 22 52 46 Z" fill="${hair}"/>` +
      f(80, 54, 1);
  } },
  { name: 'T-rex de plástico', top: [78, 8], draw(h, f){
    const [c1, c2, c3] = pick([['#5cb544', '#a5dc8c', '#3f8c2f'], ['#4fa3d0', '#a9d8ee', '#32769b'], ['#e58a3a', '#f6c48e', '#b5621c']], h, 8);
    /* termo under the arm, and the mate on the floor: its arms are too short to reach it */
    return shadow(56, 82) +
      `<path d="M108 138 Q140 140 152 104 Q160 150 128 172 Q112 180 100 168 Z" fill="${c1}"/><path d="M134 158 Q148 144 152 112 Q158 150 130 170 Z" fill="${c3}" opacity=".5"/>` +
      `<path d="M40 22 l4 -15 l11 11 l7 -15 l10 12 l9 -13 l8 14 l11 -10 l3 16 z" fill="${c3}"/>` +
      `<path d="M44 92 Q78 78 112 92 Q124 130 112 170 Q78 186 46 170 Q34 130 44 92 Z" fill="${c1}"/><path d="M58 104 Q78 96 98 104 Q106 136 98 168 Q78 176 60 168 Q52 136 58 104 Z" fill="${c2}"/><path d="M57 120 h43 M55 136 h47 M57 152 h44" stroke="${c3}" stroke-width="2" opacity=".35"/>` +
      `<rect x="38" y="158" width="32" height="32" rx="12" fill="${c1}"/><rect x="88" y="158" width="32" height="32" rx="12" fill="${c1}"/><g fill="#fff"><path d="M40 190 l4 -8 l4 8 z M50 190 l4 -8 l4 8 z M60 190 l4 -8 l4 8 z M91 190 l4 -8 l4 8 z M101 190 l4 -8 l4 8 z M111 190 l4 -8 l4 8 z"/></g>` +
      `<g transform="rotate(16 34 122)"><rect x="26" y="98" width="17" height="46" rx="4" fill="#b9c2c6"/><rect x="26" y="98" width="17" height="10" rx="3" fill="#c8302a"/><rect x="26" y="136" width="17" height="8" rx="3" fill="#33200f"/></g>` +
      `<path d="M50 106 Q34 108 30 122 q8 2 12 -4 q4 6 12 0 z M106 106 Q122 108 126 122 q-8 2 -12 -4 q-4 6 -12 0 z" fill="${c3}"/>` +
      `<rect x="30" y="16" width="96" height="78" rx="32" fill="${c1}"/><path d="M40 72 Q78 96 116 72 Q112 92 78 94 Q44 92 40 72 Z" fill="${c2}"/><path d="M50 78 l5 8 l5 -5 l6 8 l6 -6 l6 7 l6 -7 l6 6 l6 -8 l5 5 l5 -8 Q78 92 50 78 Z" fill="#fff"/>` +
      `<g transform="translate(8 168) scale(.42)"><path d="M26 22 L38 2" stroke="#d9d9d9" stroke-width="5" stroke-linecap="round"/><path d="M8 26 C0 40 6 58 22 58 C38 58 44 40 36 26 Z" fill="#7b4f2a"/><ellipse cx="22" cy="25" rx="15" ry="5.5" fill="#d8d8d8"/></g>` +
      f(78, 48, 1.2);
  } },
  { name: 'gaucho de madera', top: [80, 10], draw(h, f){
    const [c1, c2] = pick([['#c8302a', '#fbf1dc'], ['#3f6fb0', '#fbf1dc'], ['#6f4c33', '#f5c95a']], h, 8), skin = pick(SKINS, h, 11), boina = pick(['#1d1b1a', '#7a1f18', '#1f3a5a'], h, 14);
    return shadow(48) +
      `<path d="M56 146 h48 l6 42 q-30 8 -60 0 z" fill="#3b2a1f"/><path d="M79 150 v40" stroke="#1d1b1a" stroke-width="2.5"/><rect x="48" y="184" width="64" height="10" rx="5" fill="#1d1b1a"/>` +
      `<path d="M58 76 L102 76 L136 150 L24 150 Z" fill="${c1}"/><g fill="${c2}"><path d="M48 98 h64 l4 9 h-72 z"/><path d="M36 124 h88 l4 9 h-96 z"/></g>` +
      `<path d="M26 150 v8 M36 150 v8 M46 150 v8 M56 150 v8 M66 150 v8 M76 150 v8 M86 150 v8 M96 150 v8 M106 150 v8 M116 150 v8 M126 150 v8 M134 150 v8" stroke="${c1}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M62 76 L80 98 L98 76 Q80 68 62 76 Z" fill="#f5c95a"/>` +
      `<circle cx="126" cy="128" r="9" fill="${skin}"/><path d="M118 108 c-9 2 -9 16 -2 20 c6 4 15 2 17 -5 c2 -8 -4 -16 -15 -15 z" fill="#7b4f2a"/><ellipse cx="124" cy="108" rx="8" ry="3" fill="#d8d8d8"/><path d="M126 107 l9 -19" stroke="#e1e1e1" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="80" cy="50" r="29" fill="${skin}"/>` +
      `<path d="M44 30 C46 8 114 6 118 28 C112 36 50 38 44 30 Z" fill="${boina}"/><rect x="77" y="6" width="6" height="8" rx="3" fill="${boina}"/>` +
      f(80, 50, 1, { bigote: true });
  } }
];
function carpincho(c1, c2, c3, scarf, f){
  return shadow(62, 84) +
    `<rect x="100" y="158" width="20" height="36" rx="9" fill="${c3}"/><rect x="126" y="156" width="20" height="38" rx="9" fill="${c1}"/>` +
    `<rect x="26" y="82" width="130" height="96" rx="42" fill="${c1}"/>` +
    `<rect x="36" y="154" width="20" height="40" rx="9" fill="${c3}"/><rect x="68" y="154" width="20" height="40" rx="9" fill="${c3}"/>` +
    (scarf ? `<path d="M22 124 Q54 142 92 124 L94 138 Q54 156 20 138 Z" fill="${scarf}"/><path d="M76 134 l12 30 l-16 -2 z" fill="${scarf}"/>` : '') +
    `<ellipse cx="20" cy="50" rx="10" ry="9" fill="${c3}"/><ellipse cx="88" cy="50" rx="10" ry="9" fill="${c3}"/>` +
    `<rect x="8" y="44" width="92" height="88" rx="34" fill="${c2}"/>` +
    (f ? f(54, 78, 1.05, { carp: true }) : face(54, 78, .95, false, { gap: 22, noMouth: true }) + carpNose());
}
const carpNose = () => `<rect x="36" y="88" width="36" height="20" rx="10" fill="#4a2e1c"/><ellipse cx="46" cy="96" rx="3.5" ry="2.6" fill="#1d1109"/><ellipse cx="62" cy="96" rx="3.5" ry="2.6" fill="#1d1109"/><path d="M54 108 v6 M46 118 q8 5 16 0" stroke="#4a2e1c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

function toyOf(p){ const h = hash('caja:' + keyOf(p)); return { h, t: TOYS[h % TOYS.length] }; }
function toySVG(p){
  const { h, t } = toyOf(p), sleep = p.status === 'inactive' || (CAL && CAL.phase === 'closed');
  const url = p.image_url && !badPhotos.has(p.image_url) ? p.image_url : null;
  const f = (cx, cy, k, o = {}) => {
    if (url) return photo(cx, cy, Math.max(24, 27 * k), url);
    if (o.carp) return face(cx, cy, k, sleep, { gap: 22, noMouth: true }) + carpNose();
    if (o.beak) return face(cx, cy - 2, k, sleep, { gap: 10, noMouth: true }) + `<path d="M${cx - 11} ${cy + 7} Q${cx} ${cy + 1} ${cx + 11} ${cy + 7} Q${cx} ${cy + 22} ${cx - 11} ${cy + 7} Z" fill="#e9a02c"/><path d="M${cx - 9} ${cy + 9} Q${cx} ${cy + 13} ${cx + 9} ${cy + 9}" stroke="#b9741c" stroke-width="1.8" fill="none"/>`;
    if (o.button) return (sleep ? face(cx, cy, k, true, { noMouth: true }) : `<circle cx="${cx - 11}" cy="${cy}" r="6" fill="#3b2416"/><circle cx="${cx + 11}" cy="${cy}" r="6" fill="#3b2416"/><path d="M${cx - 13} ${cy - 2} l4 4 m0 -4 l-4 4 M${cx + 9} ${cy - 2} l4 4 m0 -4 l-4 4" stroke="#fbf1dc" stroke-width="1.5"/><circle cx="${cx - 19}" cy="${cy + 10}" r="6" fill="#e9705f" opacity=".55"/><circle cx="${cx + 19}" cy="${cy + 10}" r="6" fill="#e9705f" opacity=".55"/>`) + `<path d="M${cx - 8} ${cy + 11} q8 8 16 0" stroke="#a8322a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="4 3.2"/>`;
    if (o.muzzle) return face(cx, cy - 3, k, sleep, { gap: 13, noMouth: true }) + `<ellipse cx="${cx}" cy="${cy + 15}" rx="16" ry="12.5" fill="${o.muzzle}"/><ellipse cx="${cx}" cy="${cy + 9}" rx="6.5" ry="4.8" fill="#3b2416"/><path d="M${cx} ${cy + 13} v5 M${cx - 6} ${cy + 19} q6 4 12 0" stroke="#3b2416" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    if (o.horse) return (sleep ? `<path d="M${cx - 2} ${cy - 4} q5 4 10 0" stroke="#2a1a12" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : `<ellipse cx="${cx + 4}" cy="${cy - 5}" rx="4.4" ry="5.4" fill="#2a1a12"/><circle cx="${cx + 5.4}" cy="${cy - 7}" r="1.5" fill="#fff"/>`) + `<circle cx="${cx + 14}" cy="${cy + 6}" r="6" fill="#e9705f" opacity=".5"/><ellipse cx="${cx - 26}" cy="${cy + 2}" rx="2.6" ry="3.4" fill="#2a1a12" opacity=".7"/><path d="M${cx - 30} ${cy + 14} q9 6 18 0" stroke="#5a2a14" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    if (o.bigote) return face(cx, cy, k, sleep, { noMouth: true }) + `<path d="M${cx} ${cy + 9} q-9 -6 -19 3 q10 6 19 0 q9 6 19 0 q-10 -9 -19 -3 z" fill="#3b2416"/>`;
    return face(cx, cy, k, sleep);
  };
  let s = t.draw(h, f);
  if (sleep) s += `<text x="${t.top[0] + 30}" y="${t.top[1] + 14}" font-size="22" font-style="italic" font-weight="800" fill="#33200f" font-family="Georgia,serif">z</text><text x="${t.top[0] + 44}" y="${t.top[1] - 2}" font-size="15" font-style="italic" font-weight="800" fill="#33200f" font-family="Georgia,serif">z</text>`;
  return `<svg viewBox="0 0 160 200" aria-hidden="true">${s}</svg>`;
}

/* ---------- small props ---------- */
const PAPERS = [['#2f8a57', '#256e45', '#f5c95a'], ['#c8302a', '#a82620', '#fbf1dc'], ['#f1e2c0', '#dccb9f', '#c8302a'], ['#3f6fb0', '#32598f', '#f5c95a'], ['#f5c95a', '#dcae3a', '#c8302a'], ['#69bdea', '#4fa3d0', '#fbf1dc']];
function giftSVG(h, small){
  const [a, b, r] = PAPERS[h % PAPERS.length];
  return `<svg viewBox="0 0 90 84" aria-hidden="true"><g class="boxb"><rect x="9" y="30" width="72" height="54" rx="3" fill="${a}"/><g fill="#fff" opacity=".22"><circle cx="22" cy="46" r="4"/><circle cx="66" cy="50" r="4"/><circle cx="26" cy="70" r="4"/><circle cx="62" cy="72" r="4"/></g><rect x="39" y="30" width="12" height="54" fill="${r}"/></g>` +
    `<g class="lid"><rect x="4" y="18" width="82" height="16" rx="3" fill="${b}"/><rect x="39" y="18" width="12" height="16" fill="${r}"/><path d="M45 18 C30 -2 12 6 22 16 C28 20 38 19 45 18 C52 19 62 20 68 16 C78 6 60 -2 45 18 Z" fill="${r}"/><circle cx="45" cy="17" r="5" fill="${r}"/><circle cx="45" cy="17" r="5" fill="#000" opacity=".14"/></g></svg>`;
}
const openBoxSVG = h => { const [a, b, r] = PAPERS[h % PAPERS.length]; return `<svg viewBox="0 0 90 80" aria-hidden="true"><path d="M8 26 L0 6 L30 14 Z M82 26 L90 6 L60 14 Z" fill="${b}"/><rect x="8" y="26" width="74" height="54" rx="3" fill="${a}"/><rect x="8" y="26" width="74" height="9" fill="#000" opacity=".18"/><rect x="39" y="26" width="12" height="54" fill="${r}"/></svg>`; };
const lidSVG = h => { const [, b, r] = PAPERS[h % PAPERS.length]; return `<svg viewBox="0 0 90 36" aria-hidden="true"><rect x="2" y="14" width="86" height="20" rx="3" fill="${b}"/><rect x="39" y="14" width="12" height="20" fill="${r}"/><path d="M45 14 C32 -4 14 4 24 12 C30 16 40 15 45 14 C50 15 60 16 66 12 C76 4 58 -4 45 14 Z" fill="${r}"/></svg>`; };
const BOW = `<svg viewBox="0 0 46 34" aria-hidden="true"><path d="M23 16 C10 -4 -4 4 4 16 C-4 28 10 34 23 18 C36 34 50 28 42 16 C50 4 36 -4 23 16 Z" fill="#c8302a"/><path d="M23 18 l-9 15 l8 -4 l1 5 z M23 18 l9 15 l-8 -4 l-1 5 z" fill="#a82620"/><circle cx="23" cy="17" r="6" fill="#e0483f"/></svg>`;
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 l3.1 6.6 l7.2 .9 l-5.3 5 l1.4 7.1 L12 17.6 L5.6 21.1 L7 14 L1.7 9 l7.2 -.9 Z" fill="#69bdea" stroke="#2f86b8" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const MATE = `<svg viewBox="0 0 44 60" aria-hidden="true"><path d="M26 22 L38 2" stroke="#d9d9d9" stroke-width="4" stroke-linecap="round"/><path d="M8 26 C0 40 6 58 22 58 C38 58 44 40 36 26 Z" fill="#7b4f2a"/><ellipse cx="22" cy="25" rx="15" ry="5.5" fill="#d8d8d8"/><ellipse cx="22" cy="24.5" rx="11" ry="3.5" fill="#6f8f3a"/><path d="M10 40 q12 6 24 0" stroke="#5c3a1e" stroke-width="2" fill="none"/></svg>`;

/* Reyes Magos: peg kings on foot, with Uruguayan gifts */
const ROYAL = [['#6a3d8f', '#f5c95a'], ['#c8302a', '#f5c95a'], ['#2a7f8f', '#f5c95a']];
const REGALOS = ['dulce de leche', 'yerba', 'bizcochos'];
function regalo(i){
  if (i === 0) return `<rect x="-11" y="-4" width="22" height="24" rx="5" fill="#9a5a26"/><rect x="-12" y="-10" width="24" height="8" rx="2" fill="#f5c95a"/><rect x="-9" y="3" width="18" height="10" fill="#fbf1dc"/>`;
  if (i === 1) return `<rect x="-11" y="-12" width="22" height="32" rx="2" fill="#2f8a57"/><rect x="-11" y="-2" width="22" height="11" fill="#f5c95a"/><path d="M-11 -12 l4 -5 h14 l4 5 z" fill="#256e45"/>`;
  return `<path d="M-13 -10 h26 l-3 30 h-20 z" fill="#f7f1e4"/><path d="M-12 -10 q6 -9 12 -2 q6 -9 12 2 z" fill="#d9963a"/><path d="M-6 2 q6 -6 12 0" stroke="#d9963a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}
function reySVG(i, p){
  const h = hash(p.person || i), skin = pick(SKINS, h, 8), [robe, trim] = ROYAL[i];
  const url = p.image_url && !badPhotos.has(p.image_url) ? p.image_url : null;
  return `<svg viewBox="0 -12 120 202" aria-hidden="true"><ellipse cx="60" cy="184" rx="46" ry="6" fill="#33200f" opacity=".22"/>` +
    `<path d="M34 80 Q60 66 86 80 L104 180 Q60 194 16 180 Z" fill="${robe}"/><path d="M34 80 L16 180 Q26 184 36 186 L48 78 Z" fill="#fff" opacity=".13"/><path d="M50 78 h20 l8 108 q-18 3 -36 0 z" fill="${trim}" opacity=".9"/><path d="M16 180 Q60 194 104 180 L102 169 Q60 182 18 169 Z" fill="#fbf1dc"/>` +
    `<path d="M28 88 Q60 66 92 88 Q88 102 60 102 Q32 102 28 88 Z" fill="#fbf1dc"/><g fill="#33200f"><circle cx="42" cy="91" r="2"/><circle cx="60" cy="95" r="2"/><circle cx="78" cy="91" r="2"/></g>` +
    `<circle cx="60" cy="48" r="32" fill="${skin}"/>` + (url ? photo(60, 48, 31, url) : face(60, 50, 1.1, false)) +
    `<path d="M30 30 L28 -4 L45 11 L60 -10 L75 11 L92 -4 L90 30 Q60 20 30 30 Z" fill="#f5c95a" stroke="#b9861c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="14" r="5" fill="#c8302a"/>` +
    `<g transform="translate(60 128) scale(1.55)">${regalo(i)}</g><circle cx="38" cy="134" r="9" fill="${skin}"/><circle cx="82" cy="134" r="9" fill="${skin}"/>` +
    `<g class="drum"><path d="M34 112 q26 -8 52 0 l-6 66 q-20 8 -40 0 z" fill="${['#c8302a', '#f5c95a', '#3f6fb0'][i]}"/><path d="M42 116 l4 62 M60 114 v68 M78 116 l-4 62" stroke="#0003" stroke-width="2"/><ellipse cx="60" cy="112" rx="26" ry="8" fill="#fbf1dc" stroke="#6b3a1c" stroke-width="2"/><path d="M34 88 l18 22 M88 88 l-18 22" stroke="#6b3a1c" stroke-width="5" stroke-linecap="round"/></g></svg>`;
}
/* the baby in the manger is last week's winner. Without a winner it is nobody, and it arrives on Dec 24 */
function ninoSVG(w){
  const skin = w ? pick(SKINS, hash(w.person), 8) : '#f0c9a2', url = w && w.image_url && !badPhotos.has(w.image_url) ? w.image_url : null;
  return `<circle cx="110" cy="88" r="31" fill="#fff0b8" opacity=".75"/><path d="M84 138 Q82 106 110 104 Q138 106 136 138 Z" fill="#fbf4e4"/><path d="M88 118 Q110 132 132 116 M86 130 Q110 142 134 128" stroke="#d9c8a0" stroke-width="2.5" fill="none"/>` +
    `<circle cx="110" cy="88" r="22" fill="${skin}"/>` + (url ? photo(110, 88, 22, url) : face(110, 90, .8, !w) + `<path d="M104 68 q6 -8 11 -1 q2 6 -5 6" stroke="#6b3a1c" stroke-width="3" fill="none" stroke-linecap="round"/>`);
}
const SND = { jo: '/img/arbolito/jo.mp3' };   // sleigh bells, and the laugh one second later. Both recordings are CC0 (public/img/arbolito/SOURCES.md)
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const phoneMQ = matchMedia('(max-width: 699px)');
const stage = $('#stage'), peopleEl = $('#people'), fx = $('#fx');
const NEW_MS = 3 * 60000;          // how long the "new" bow stays
const ARRIVAL_SOUND_GAP = 120000;  // arrival sound at most once per 2 minutes
const BACK_SOON_MS = 45 * 60000;   // phones drop off the Wi-Fi: back within this time means no bus, no bow
const POLL_MS = 5000;
const QUERY = new URLSearchParams(location.search);
const DATE_OVR = QUERY.get('date'), TIME_OVR = QUERY.get('time');   // preview: ?template=arbolito&date=2026-12-24&time=21:00
const TILES = JSON.parse(stage.dataset.tiles || '{}');
let MODE = '', SCALE = 1, LAST = null, PREV = null, CAL = null;

/* ================= data: from the API shape to what the scene needs ================= */
function toLocal(utc){
  if (!utc) return null;
  const s = String(utc).trim().replace(' ', 'T'), d = new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(s) ? s : s + 'Z');
  if (Number.isNaN(d.getTime())) return null;
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
const listOf = v => Object.values(v || []).filter(Boolean);   // Firebase drops empty arrays and can return objects
/* the API has one row per device; the scene has one toy per person */
function onePerPerson(list){
  const by = new Map();
  listOf(list).forEach(p => {
    const k = keyOf(p), had = by.get(k);
    if (!had) { by.set(k, { ...p }); return; }
    if (p.status === 'active') had.status = 'active';
    had.image_url = had.image_url || p.image_url; had.medal = had.medal || p.medal; had.days = Math.max(had.days || 0, p.days || 0);
  });
  return [...by.values()];
}
/* the API sorts by last ping, so the order changes all the time. Each toy keeps its place; new ones go last */
const seats = new Map(); let seatNo = 0;
function seated(people){
  const here = new Set(people.map(keyOf));
  [...seats.keys()].forEach(k => { if (!here.has(k)) seats.delete(k); });
  people.filter(p => !seats.has(keyOf(p))).sort((a, b) => String(a.person).localeCompare(String(b.person))).forEach(p => seats.set(keyOf(p), seatNo++));
  return people.sort((a, b) => seats.get(keyOf(a)) - seats.get(keyOf(b)));
}
function normalize(raw){
  const present = seated(onePerPerson(raw.mapped_present)), here = new Set(present.map(keyOf));
  return { ...raw, now: toLocal(raw.now || raw.last_updated) || toLocal(new Date().toISOString()), tiles: TILES,
    mapped_present: present, present_count: present.length,
    mapped_absent: onePerPerson(raw.mapped_absent).filter(p => !here.has(keyOf(p))), top_attendees: listOf(raw.top_attendees) };
}
function renderRecapMenu(data){
  const nav = $('#recapOptions');
  if (!nav) return;
  const people = new Map();
  [...(data.mapped_present || []), ...(data.mapped_absent || [])].forEach(person => {
    if (person.user_id) people.set(person.user_id, person.person || 'Office recap');
  });
  nav.replaceChildren();
  [...people.entries()].sort((a, b) => a[1].localeCompare(b[1])).forEach(([userId, name]) => {
    const link = document.createElement('a');
    link.href = `/recap/2026/${encodeURIComponent(userId)}`;
    link.textContent = name;
    nav.append(link);
  });
  nav.hidden = people.size === 0;
}

/* ================= calendar ================= */
function parseNow(s){ const m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? { y: +m[1], mo: +m[2], d: +m[3], hh: m[4] || '00', mm: m[5] || '00' } : null; }
const mk = (y, mo, d) => new Date(y, mo - 1, d);
function workdays(a, b){ let n = 0; for (const t = new Date(a); t <= b; t.setDate(t.getDate() + 1)) { const w = t.getDay(); if (w > 0 && w < 6) n++; } return n; }
function calendar(dt){
  const y = dt.getMonth() === 0 ? dt.getFullYear() - 1 : dt.getFullYear();
  const dec = d => mk(y, 12, d), jan6 = mk(y + 1, 1, 6);
  const phase = dt < dec(24) ? 'advent' : +dt === +dec(24) ? 'noche' : +dt === +dec(25) ? 'closed' : dt < jan6 ? 'after' : +dt === +jan6 ? 'reyes' : 'over';
  const advent = dt < dec(1) ? 0 : workdays(dec(1), dt < dec(23) ? dt : dec(23));
  const total = workdays(dec(1), jan6), done = dt < dec(1) ? 0 : workdays(dec(1), dt > jan6 ? jan6 : dt);
  const last = dec(31); while (last.getDay() === 0 || last.getDay() === 6) last.setDate(last.getDate() - 1);
  const back = new Date(dt); do back.setDate(back.getDate() + 1); while (back.getDay() === 0 || back.getDay() === 6);
  return { phase, advent, adventTotal: workdays(dec(1), dec(23)), progress: phase === 'reyes' || phase === 'over' ? 1 : Math.min(.93, done / total),
    toNoche: Math.round((dec(24) - dt) / 864e5), toReyes: Math.round((jan6 - dt) / 864e5), lastDay: +dt === +last, back };
}
function rangeLabel(a, b){
  const A = parseNow(a), B = parseNow(b); if (!A || !B) return '';
  const mon = d => mk(d.y, d.mo, d.d).toLocaleDateString('en-GB', { month: 'short' });
  return A.mo === B.mo ? `${A.d}–${B.d} ${mon(B)}` : `${A.d} ${mon(A)} – ${B.d} ${mon(B)}`;
}

/* ================= static art, built once ================= */
function buildRoom(){
  let s = `<defs><linearGradient id="wallShade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".5" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="floorShade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7a4a1c" stop-opacity=".2"/><stop offset=".12" stop-color="#7a4a1c" stop-opacity="0"/></linearGradient></defs>`;
  s += `<rect class="wallc" width="1920" height="386"/>`;
  for (let x = 0; x < 1920; x += 96) s += `<rect x="${x}" y="0" width="48" height="386" fill="#000" opacity=".045"/>`;
  s += `<rect width="1920" height="386" fill="url(#wallShade)"/>`;
  s += `<g class="wstars" fill="#f5c95a">` + [[516, 112, .9], [1108, 96, 1.1], [1140, 210, .7], [1545, 110, .7], [528, 352, .6], [870, 350, .7], [985, 336, .9], [1545, 240, .9]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z"/>`).join('') + `</g>`;
  s += `<rect y="402" width="1920" height="678" fill="#e3bf8d"/><rect y="402" width="1920" height="678" fill="url(#floorShade)"/>`;
  const ys = [402, 470, 552, 650, 764, 896, 1080];
  for (let i = 1; i < ys.length - 1; i++) s += `<rect x="0" y="${ys[i]}" width="1920" height="3" fill="#cfa671" opacity=".8"/>`;
  for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < 4; j++) { const x = ((i * 577 + j * 523 + 140) % 1900) + 10; s += `<rect x="${x}" y="${ys[i]}" width="3" height="${ys[i + 1] - ys[i]}" fill="#cfa671" opacity=".7"/>`; }
  s += `<rect y="382" width="1920" height="22" fill="#efe2c6"/><rect y="382" width="1920" height="4" fill="#fffaf0"/><rect y="401" width="1920" height="4" fill="#b89764"/>`;
  $('#room').innerHTML = s;
}
function tier(cx, topY, botY, half, n, fill){
  const w = 2 * half / n, tip = 26;
  let d = `M${cx} ${topY} Q${cx + half * .5} ${topY + (botY - topY) * .62} ${cx + half} ${botY}`;
  for (let i = 0; i < n; i++) d += ` q${-w * .18} ${-tip * .3} ${-w / 2} ${-tip} q${-w * .32} ${tip * .7} ${-w / 2} ${tip}`;
  d += ` Q${cx - half * .5} ${topY + (botY - topY) * .62} ${cx} ${topY} Z`;
  return `<path d="${d}" fill="${fill}"/>`;
}
const BAUBLES = [[330, 172], [118, 262], [226, 74], [436, 290], [56, 150], [262, 276], [160, 180], [384, 236], [30, 300], [120, 60], [208, 248], [296, 120], [76, 222], [336, 268], [176, 116], [14, 196], [250, 196]];
function buildTree(){
  const cx = 165;
  let s = `<rect x="150" y="270" width="30" height="90" fill="#6b3a1c"/>`;
  s += `<path d="M92 338 h146 l-14 112 q-59 12 -118 0 z" fill="#b8432c"/><path d="M92 338 h146 l-3 22 h-140 z" fill="#f5c95a"/><path d="M92 338 h30 l10 114 q-14 -1 -26 -2 z" fill="#fff" opacity=".12"/><ellipse cx="165" cy="452" rx="62" ry="8" fill="#5a3413" opacity=".25"/>`;
  s += `<text id="adv" x="165" y="408" text-anchor="middle" font-family="Marker Felt,Chalkboard SE,cursive" font-size="19" fill="#fbf1dc"></text>`;
  s += tier(cx, -200, 322, 350, 9, '#175a39') + tier(cx, -260, 208, 268, 7, '#1f6b45') + tier(cx, -300, 92, 180, 5, '#2a7f52');
  // the wire of lights
  const wire = [[-10, 250, 150, 318, 330, 262, 430, 250], [0, 136, 130, 200, 270, 150, 356, 138], [20, 30, 110, 82, 210, 44, 262, 30]];
  const cols = ['#ffe9a8', '#ffd36e', '#fff6d8'];
  wire.forEach((w, wi) => {
    s += `<path d="M${w[0]} ${w[1]} C${w[2]} ${w[3]} ${w[4]} ${w[5]} ${w[6]} ${w[7]}" stroke="#0f3d27" stroke-width="2.5" fill="none"/>`;
    const n = 7 - wi;
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = 1 - t;
      const x = u * u * u * w[0] + 3 * u * u * t * w[2] + 3 * u * t * t * w[4] + t * t * t * w[6], y = u * u * u * w[1] + 3 * u * u * t * w[3] + 3 * u * t * t * w[5] + t * t * t * w[7];
      s += `<g class="bulb ${['tw1', 'tw2', ''][(i + wi) % 3]}"><circle cx="${x.toFixed(0)}" cy="${(y + 7).toFixed(0)}" r="13" fill="${cols[(i + wi) % 3]}" opacity=".22"/><circle cx="${x.toFixed(0)}" cy="${(y + 7).toFixed(0)}" r="6" fill="${cols[(i + wi) % 3]}"/></g>`; }
  });
  const bc = ['#c8302a', '#f5c95a', '#69bdea', '#fbf1dc', '#c8302a', '#f5c95a'];
  BAUBLES.forEach(([x, y], i) => { const c = bc[i % bc.length], r = 15 + (i % 3) * 2;
    s += `<g class="bauble" data-i="${i}" style="display:none"><path d="M${x} ${y - r - 18} V${y - r}" stroke="#f5e7b8" stroke-width="2"/><rect x="${x - 4}" y="${y - r - 5}" width="8" height="7" rx="2" fill="#e2b93f"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .28}" fill="#fff" opacity=".5"/>` +
      (i % 4 === 2 ? `<path d="M${x - r} ${y} h${2 * r}" stroke="#fff" stroke-width="3" opacity=".8"/>` : i % 4 === 0 ? `<path d="M${x - r * .8} ${y + 2} q${r * .4} -8 ${r * .8} 0 t${r * .8} 0" stroke="#f5c95a" stroke-width="2.5" fill="none"/>` : '') + `</g>`; });
  $('#tree').innerHTML = s;
}
function buildGarland(){
  const W = 1540, posts = [[0, 30], [400, 4], [790, 6], [1170, 4], [1540, 8]], sag = 22, cols = ['#f5c95a', '#2f9a62', '#fbf1dc', '#69bdea'];
  let d = '', b = '', k = 0;
  for (let i = 0; i < posts.length - 1; i++) {
    const [x0, y0] = posts[i], [x1, y1] = posts[i + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
    d += `${i ? '' : `M${x0} ${y0}`} Q${mx} ${my} ${x1} ${y1}`;
    for (let j = 1; j <= 6; j++, k++) { const t = j / 7, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, c = cols[k % 4];
      b += `<g class="gb ${['g1', '', 'g2'][k % 3]}"><circle cx="${x.toFixed(0)}" cy="${(y + 15).toFixed(0)}" r="17" fill="${c}" opacity=".2"/><rect x="${(x - 4).toFixed(0)}" y="${(y - 1).toFixed(0)}" width="8" height="8" rx="2" fill="#3b2a1f"/><ellipse cx="${x.toFixed(0)}" cy="${(y + 16).toFixed(0)}" rx="8" ry="11" fill="${c}"/></g>`; }
  }
  $('#garland').innerHTML = `<svg viewBox="0 0 ${W} 80" width="${W}" height="80"><path d="${d}" stroke="#3b1712" stroke-width="3" fill="none"/>${b}</svg>`;
}
function buildScraps(){
  const cols = ['#2f8a57', '#c8302a', '#f5c95a', '#fbf1dc', '#69bdea', '#3f6fb0'];
  const pts = [[70, 520], [150, 600], [250, 540], [40, 660], [210, 660], [300, 610], [120, 470], [1010, 426], [700, 420], [1500, 414], [330, 480], [50, 800], [70, 930]];
  let s = '';
  pts.forEach(([x, y], i) => { const c = cols[i % cols.length], r = 16 + (i * 7) % 16, a = (i * 53) % 180;
    s += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-r} ${-r * .5} l${r * .5} ${-r * .3} l${r * .6} ${r * .25} l${r * .7} ${-r * .2} l${r * .2} ${r * .8} l${-r * .7} ${r * .35} l${-r * .5} ${-r * .2} l${-r * .6} ${r * .2} z" fill="${c}"/>${i % 3 === 0 ? `<circle r="3" fill="#fff" opacity=".5"/>` : ''}</g>`; });
  // leftovers: half a pan dulce and a fallen sidra cup
  s += `<g transform="translate(150 548)"><ellipse cx="0" cy="34" rx="70" ry="13" fill="#fbf1dc"/><ellipse cx="0" cy="31" rx="70" ry="13" fill="#fffaf0"/><path d="M-34 30 v-26 q-4 -34 30 -36 l18 4 l-6 60 z" fill="#c98a3c"/><path d="M-38 6 q-2 -40 34 -40 l20 4 q-30 4 -30 34 q-12 6 -24 2 z" fill="#8a5220"/><path d="M8 -28 l-6 60 q-14 2 -22 0 z" fill="#f3d58c"/><g fill="#c8302a"><circle cx="-4" cy="2" r="3.5"/><circle cx="-8" cy="20" r="3"/></g><g fill="#2f8a57"><circle cx="2" cy="-12" r="3"/><circle cx="-2" cy="14" r="3"/></g><g fill="#c98a3c"><circle cx="30" cy="30" r="3"/><circle cx="42" cy="34" r="2.5"/><circle cx="24" cy="37" r="2"/></g></g>`;
  s += `<g transform="translate(262 590) rotate(74)"><path d="M-9 -22 h18 l-4 26 h-10 z" fill="#ffffff" opacity=".7"/><rect x="-2" y="4" width="4" height="16" fill="#fff" opacity=".7"/><ellipse cx="0" cy="21" rx="10" ry="3" fill="#fff" opacity=".7"/></g>`;
  $('#scraps').innerHTML = s;
}
/* the night of Jan 5 the kids leave their shoes, with grass and water for the camels */
function buildShoes(){
  const shoe = (x, y, c, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-34 10 Q-36 -14 -18 -14 L0 -10 Q22 -6 34 2 Q38 10 32 12 Z" fill="${c}"/><path d="M-35 10 H34 V16 H-34 Z" fill="#e8d3a2"/><ellipse cx="-17" cy="-13" rx="14" ry="5" fill="#33200f" opacity=".55"/></g>`;
  $('#shoes').innerHTML = `<ellipse cx="160" cy="596" rx="150" ry="16" fill="#5a3413" opacity=".16"/>` + shoe(70, 560, '#c8302a', -4) + shoe(88, 586, '#c8302a', 3) + shoe(176, 556, '#3f6fb0', -3) + shoe(194, 584, '#3f6fb0', 4) +
    `<g transform="translate(262 590)" stroke="#2f8a57" stroke-width="5" stroke-linecap="round"><path d="M-22 4 L-30 -22 M-12 4 L-14 -30 M-2 4 L0 -34 M8 4 L14 -28 M16 4 L28 -20 M-18 4 L-6 -24 M12 4 L4 -24"/></g>` +
    `<g transform="translate(116 640)"><ellipse cx="0" cy="12" rx="52" ry="10" fill="#5a3413" opacity=".18"/><path d="M-46 -8 H46 L36 14 H-36 Z" fill="#b8432c"/><ellipse cx="0" cy="-8" rx="46" ry="11" fill="#d9674e"/><ellipse cx="0" cy="-7" rx="37" ry="7.5" fill="#69bdea"/></g>`;
}
function buildPages(){
  let s = '';
  for (let i = 0; i < 13; i++) s += `<div class="page" style="left:${(60 + i * 149) % 1880}px;animation-duration:${12 + (i * 5) % 9}s;animation-delay:-${(i * 3.7) % 18}s">${[31, 30, 29, 24, 17, 12, 8, 5, 3, 28, 22, 15, 1][i]}</div>`;
  $('#pages').innerHTML = s;
}

/* ================= people ================= */
const toyEls = new Map();   // key -> { el, sig, pos, leaving, p }
const mctx = document.createElement('canvas').getContext('2d');
const SANS = '"Avenir Next","Avenir","Segoe UI","Helvetica Neue",Roboto,Arial,sans-serif';
function textW(t, size, weight){ mctx.font = `${weight} ${size}px ${SANS}`; return mctx.measureText(t).width; }
function splitName(n){ const w = String(n || '').trim().split(/\s+/); return [w[0] || '', w.slice(1).join(' ')]; }
const PARTICLES = new Set(['da', 'de', 'del', 'la', 'las', 'los', 'dos', 'di', 'do', 'van', 'von', 'y']);
/* two given names stay together ("María Fernanda") when they fit; particles belong to the surname ("Da Silva") */
function nameParts(n, maxW, f1){
  const w = String(n || '').trim().split(/\s+/);
  if (w.length >= 3 && !PARTICLES.has(w[1].toLowerCase()) && !w[1].includes('-')) {
    const two = w[0] + ' ' + w[1];
    if (maxW ? textW(two, f1, 800) * .78 <= maxW : two.length <= 15) return [two, w.slice(2).join(' ')];
  }
  return [w[0] || '', w.slice(1).join(' ')];
}
function setName(el, a, b){ const B = el.querySelector('.nm b'), S = el.querySelector('.nm span'); if (B.textContent !== a) B.textContent = a; if (S.textContent !== b) S.textContent = b; return a; }
function shortName(n){ const w = String(n || '').trim().split(/\s+/); if (w.length < 2) return w[0] || ''; const full = w.slice(0, -1).join(' ') + ' ' + w[w.length - 1][0] + '.'; return full.length <= 13 ? full : w[0] + ' ' + w[w.length - 1][0] + '.'; }
function medalCount(m){ if (!m) return 0; const s = String(m), x = s.match(/(\d+)\s*[x×]/i); if (x) return +x[1]; return (s.match(/🏅/gu) || []).length || 1; }
function starsHTML(n){ return n ? `<div class="stars" title="${n} weekly wins">${n <= 4 ? STAR.repeat(n) : STAR + `<i>×${n}</i>`}</div>` : ''; }
function photoFailed(img){ badPhotos.add(img.getAttribute('href')); if (LAST) { toyEls.forEach(r => r.sig = ''); $('#reyes').dataset.sig = ''; $('#nino').dataset.sig = ''; render(LAST, { quiet: true }); } }
const toySig = p => [p.person, p.medal, p.image_url && !badPhotos.has(p.image_url) ? p.image_url : '', p.status, CAL && CAL.phase === 'closed'].join('|');
function fillToy(el, p){
  const { h, t } = toyOf(p), [a, b] = nameParts(p.person), x = t.top[0] / 1.6, y = t.top[1] / 2;
  el.innerHTML = `<div class="fig">${toySVG(p)}<span class="bow" style="left:calc(${x}% - 6px*var(--s,1));top:calc(${y}% - 24px*var(--s,1))">${BOW}</span>` +
    `<span class="xgift">${giftSVG(h >>> 4)}</span><span class="xbox">${openBoxSVG(h >>> 4)}</span><span class="xlid" style="left:calc(${x}% - 32px*var(--s,1));top:calc(${y}% - 14px*var(--s,1));transform:rotate(${(h % 2 ? 1 : -1) * 9}deg)">${lidSVG(h >>> 4)}</span></div>` +
    `<div class="nm"><b>${esc(a)}</b><span>${esc(b)}</span>${starsHTML(medalCount(p.medal))}</div>`;
  el.style.setProperty('--r', (((h >>> 20) % 7) - 3) * .8 + 'deg');
  el.classList.toggle('box1', (h >>> 5) % 3 === 0); el.classList.toggle('box2', (h >>> 5) % 3 === 1);
  el.title = `${p.person} · ${t.name}`;
}
function geometry(n){
  const rows = n <= 5 ? 1 : n <= 10 ? 2 : n <= 24 ? 3 : 4;
  return { rows, ...{ 1: { s: 1.42, f1: 50, f2: 34, feet: [790], cap: 300 }, 2: { s: 1.05, f1: 38, f2: 26, feet: [622, 944], cap: 250 }, 3: { s: .72, f1: 27, f2: 19.5, feet: [540, 754, 968], cap: 190 }, 4: { s: .5, f1: 21, f2: 15.5, feet: [498, 658, 818, 978], cap: 150 } }[rows] };
}
function layout(){
  const live = [...toyEls.values()].filter(r => !r.leaving);
  const n = live.length;
  if (MODE !== 'tv') {
    peopleEl.style.setProperty('--cols', n > 12 ? 3 : n === 1 ? 1 : 2);
    const s = n > 12 ? .62 : n === 1 ? 1.1 : .86;
    peopleEl.style.setProperty('--s', s); peopleEl.style.setProperty('--f1', (n > 12 ? 17 : 22) + 'px'); peopleEl.style.setProperty('--f2', (n > 12 ? 13.5 : 16) + 'px');
    live.forEach(r => { r.el.style.transform = ''; r.el.style.removeProperty('--f1'); r.el.style.removeProperty('--w'); setName(r.el, ...nameParts(r.p.person)); });
    return;
  }
  const g = geometry(n);
  peopleEl.classList.toggle('dense', g.rows > 2); peopleEl.style.setProperty('--s', g.s); peopleEl.style.setProperty('--f1', g.f1 + 'px'); peopleEl.style.setProperty('--f2', g.f2 + 'px');
  const per = []; let left = n; for (let r = 0; r < g.rows; r++) { const c = Math.ceil(left / (g.rows - r)); per.push(c); left -= c; }
  const range = r => g.rows === 1 ? [330, 1510] : r === 0 ? [316, 1546] : [30, 1206];
  const slot = Math.min(g.cap, ...per.map((c, r) => (range(r)[1] - range(r)[0]) / Math.max(1, c)));
  let i = 0;
  per.forEach((c, r) => {
    const [x0, x1] = range(r), start = x0 + ((x1 - x0) - slot * c) / 2;
    for (let j = 0; j < c; j++, i++) {
      const rec = live[i], h = toyOf(rec.p).h, jit = (((h >>> 24) % 5) - 2) * 4 * g.s;
      const x = start + j * slot, feet = g.feet[r] + jit;
      rec.pos = { x: x + slot / 2, y: feet, s: g.s };
      rec.el.style.setProperty('--w', slot + 'px');
      rec.el.style.transform = `translate(${x.toFixed(1)}px,${(feet - 200 * g.s).toFixed(1)}px)`;
      const w = textW(setName(rec.el, ...nameParts(rec.p.person, slot - 10, g.f1)), g.f1, 800);
      if (w > slot - 10) rec.el.style.setProperty('--f1', Math.max(g.f1 * .6, g.f1 * (slot - 10) / w).toFixed(1) + 'px'); else rec.el.style.removeProperty('--f1');
    }
  });
}
function spot(k){
  const rec = toyEls.get(k); if (!rec) return null;
  if (MODE === 'tv' && rec.pos) return rec.pos;
  const r = rec.el.querySelector('.fig').getBoundingClientRect(), sr = stage.getBoundingClientRect();
  return { x: (r.left - sr.left) / SCALE + r.width / SCALE / 2, y: (r.bottom - sr.top) / SCALE, s: r.width / SCALE / 160 };
}
function renderPeople(data, opts){
  const list = data.mapped_present || [], keys = new Set(list.map(keyOf)), animate = !!PREV && !opts.reset;
  const arrivals = [];
  toyEls.forEach((rec, k) => { if (!keys.has(k) && !rec.leaving) { leftAt.set(k, Date.now()); depart(k, rec, animate); } });
  list.forEach(p => {
    const k = keyOf(p), sig = toySig(p); let rec = toyEls.get(k);
    if (rec && rec.leaving) { rec.el.remove(); toyEls.delete(k); rec = null; }
    if (!rec) {
      const el = document.createElement('div'); el.className = 'toy noanim'; el.dataset.k = k;
      fillToy(el, p); rec = { el, sig, p }; toyEls.set(k, rec);
      if (animate) { el.classList.add('pending'); arrivals.push(k); }
    } else { if (rec.sig !== sig) { fillToy(rec.el, p); rec.sig = sig; } rec.p = p; }
  });
  // keep map + DOM in data order
  const ordered = list.map(p => [keyOf(p), toyEls.get(keyOf(p))]), leaving = [...toyEls].filter(([, r]) => r.leaving);
  toyEls.clear(); ordered.concat(leaving).forEach(([k, r]) => toyEls.set(k, r));
  let prevEl = null;
  ordered.forEach(([, r]) => { if (r.el.parentNode !== peopleEl || r.el.previousElementSibling !== prevEl) peopleEl.insertBefore(r.el, prevEl ? prevEl.nextSibling : peopleEl.firstChild); prevEl = r.el; });
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => toyEls.forEach(r => r.el.classList.remove('noanim'))));
  if (arrivals.length) { arrivals.forEach(k => arrQueue.push({ k, back: Date.now() - (leftAt.get(k) || 0) < BACK_SOON_MS })); pumpArrivals(); }
}

/* ================= arrivals and departures ================= */
const leftAt = new Map();   // key -> time of the last departure
const arrQueue = []; let arrBusy = false, lastArrSound = -1e9;
function markNew(el){ el.classList.add('new'); clearTimeout(el._newT); el._newT = setTimeout(() => el.classList.remove('new'), NEW_MS); }
function popIn(k, bow){
  const rec = toyEls.get(k); if (!rec) return;
  rec.el.classList.remove('pending'); if (bow) markNew(rec.el);
  if (!reduceMQ.matches) rec.el.querySelector('.fig').animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' });
}
function pumpArrivals(){
  if (arrBusy || !arrQueue.length) return;
  const batch = arrQueue.splice(0).filter(b => toyEls.has(b.k) && !toyEls.get(b.k).leaving);
  const still = reduceMQ.matches || document.hidden, show = batch.filter(b => !b.back && !still).map(b => b.k);
  batch.filter(b => b.back || still).forEach(b => popIn(b.k, !b.back));
  if (!show.length) return;
  arrBusy = true;
  const withSound = performance.now() - lastArrSound > ARRIVAL_SOUND_GAP;
  if (withSound) lastArrSound = performance.now();
  let over = false; const done = () => { if (over) return; over = true; clearTimeout(guard); arrBusy = false; show.forEach(k => { const r = toyEls.get(k); if (r) r.el.classList.remove('pending'); }); pumpArrivals(); };
  const guard = setTimeout(done, 15000);   // never leave a person invisible if an animation is lost
  if (MODE === 'tv') busPass(show, withSound, done); else dropGifts(show, withSound, done);
}
/* Papá Noel drives the 24 from left to right and never stops: fast in, slow under the title while he throws
   one gift per person, then away. It covers the numbers only for the moment in which it leaves */
function busPass(keys, withSound, done){
  const bus = $('#bus'), xs = [-560, 330, 700, 1960], handX = 474, handY = 288 + 36;
  const gap = Math.min(240, 2400 / keys.length), IN = 1300, HOLD = 900 + gap * keys.length, OUT = 1300, T = IN + HOLD + OUT, a = IN / T, b = (IN + HOLD) / T;
  // the speed is the same on both sides of each join, so the bus does not jerk
  const v = (xs[2] - xs[1]) / HOLD, s1 = v * IN / (xs[1] - xs[0]), s2 = v * OUT / (xs[3] - xs[2]);
  const ease = [`cubic-bezier(.3,.5,.6,${(1 - .4 * s1).toFixed(3)})`, 'linear', `cubic-bezier(.4,${(.4 * s2).toFixed(3)},.75,.6)`];
  const path = f => xs.map((x, i) => ({ transform: f(x), offset: [0, a, b, 1][i], easing: ease[i] || 'linear' }));
  let left = keys.length + 1; const part = () => { if (--left <= 0) done(); };
  bus.style.visibility = 'visible';
  const anims = [bus.animate(path(x => `translateX(${x}px)`), { duration: T, fill: 'both' })];
  bus.querySelectorAll('.wheel').forEach(w => anims.push(w.animate(path(x => `rotate(${((x - xs[0]) / (Math.PI * 51) * 360).toFixed(0)}deg)`), { duration: T })));
  anims.push(bus.querySelector('svg').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 300, iterations: Math.ceil(T / 300) }));
  anims.push($('#jo').animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(.5)', offset: a * .75 }, { opacity: 1, transform: 'scale(1.06)', offset: a }, { opacity: 1, transform: 'scale(1)', offset: b - .03 }, { opacity: 0, transform: 'scale(1)', offset: b + .03 }, { opacity: 0 }], { duration: T, fill: 'both' }));
  if (withSound) { horn(); voice('jo'); }
  keys.forEach((k, i) => setTimeout(() => {
    $('#arm').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-38deg)', offset: .3 }, { transform: 'rotate(14deg)', offset: .6 }, { transform: 'rotate(0deg)' }], { duration: Math.max(200, Math.min(420, gap * 1.6)) });
    throwGift(k, { x: xs[1] + v * (150 + i * gap) + handX, y: handY }, withSound && i === 0, part);
  }, IN + 150 + i * gap));
  anims[0].finished.then(() => { anims.forEach(x => x.cancel()); bus.style.visibility = 'hidden'; part(); }).catch(() => {});
}
function dropGifts(keys, withSound, done){
  let left = keys.length;
  keys.forEach((k, i) => setTimeout(() => { const sp = spot(k); if (!sp) { if (--left <= 0) done(); return; } throwGift(k, { x: sp.x + 120, y: sp.y - 420 }, withSound && i === 0, () => { if (--left <= 0) done(); }); }, i * 250));
  if (withSound) voice('jo');
}
function throwGift(k, from, withSound, landed){
  const rec = toyEls.get(k), sp = spot(k);
  if (!rec || rec.leaving || !sp) return landed();
  const h = toyOf(rec.p).h, W = Math.max(64, 122 * sp.s), H = W * 84 / 90;
  const g = document.createElement('div'); g.className = 'gift'; g.style.width = W + 'px'; g.style.height = H + 'px'; g.innerHTML = giftSVG(h >>> 4); fx.appendChild(g);
  const N = 14, apex = 190, kf = [];
  for (let i = 0; i <= N; i++) { const t = i / N, x = from.x + (sp.x - from.x) * t, y = from.y + (sp.y - from.y) * t - 4 * apex * t * (1 - t);
    kf.push({ transform: `translate(${(x - W / 2).toFixed(1)}px,${(y - H).toFixed(1)}px) rotate(${(-300 * (1 - t)).toFixed(0)}deg) scale(${(.45 + .55 * t).toFixed(2)})` }); }
  const end = kf[N].transform;
  const svg = g.firstElementChild; svg.style.transformOrigin = '50% 100%';
  g.animate(kf, { duration: 880, easing: 'cubic-bezier(.3,0,.75,1)', fill: 'forwards' }).finished.then(() => {
    g.style.transform = end;
    svg.animate([{ transform: 'scale(1.22,.7)' }, { transform: 'scale(.9,1.12)', offset: .5 }, { transform: 'scale(1.04,.96)', offset: .8 }, { transform: 'scale(1)' }], { duration: 380 });
    if (withSound) thud();
    setTimeout(() => {
      // the lid flies off, the toy jumps out
      const lid = g.querySelector('.lid'), fig = rec.el.querySelector('.fig');
      lid.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${W * .7}px,${-H * 1.9}px) rotate(120deg)`, opacity: 1, offset: .55 }, { transform: `translate(${W * 1.25}px,${-H * .4}px) rotate(210deg)`, opacity: 0 }], { duration: 800, fill: 'forwards', easing: 'cubic-bezier(.2,.7,.5,1)' });
      confetti(sp.x, sp.y - H, sp.s);
      if (withSound) boing();
      rec.el.classList.remove('pending');
      fig.animate([{ transform: 'translateY(4%) scale(.12)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'translateY(-26%) scale(1.1,1.16)', offset: .5 }, { transform: 'translateY(0) scale(1.08,.9)', offset: .76 }, { transform: 'translateY(-5%) scale(.98,1.03)', offset: .88 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.8,.4,1)' });
      rec.el.querySelector('.nm').animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], { duration: 900 });
      g.querySelector('.boxb').animate([{ transform: 'scaleY(1)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .5 }, { transform: 'scaleY(.1)', opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => g.remove());
      g.querySelector('.boxb').style.transformOrigin = '50% 100%'; g.querySelector('.boxb').style.transformBox = 'fill-box';
      setTimeout(() => { markNew(rec.el); landed(); }, 700);
    }, 430);
  });
}
function confetti(x, y, s){
  const cols = ['#c8302a', '#f5c95a', '#2f8a57', '#69bdea', '#fbf1dc'];
  for (let i = 0; i < 10; i++) {
    const b = document.createElement('div'); b.className = 'bit'; b.style.background = cols[i % 5]; fx.appendChild(b);
    const a = -Math.PI * (.12 + .76 * (i + Math.random() * .6) / 10), d = (90 + Math.random() * 80) * Math.max(.7, s), dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    b.animate([{ transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy}px) rotate(${200 + i * 40}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${x + dx * 1.25}px,${y + dy * .2 + 40}px) rotate(${420 + i * 40}deg)`, opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(.2,.7,.5,1)' }).finished.then(() => b.remove());
  }
}
/* leaving: the toy quietly goes back into its box, and the box joins the pile */
function depart(k, rec, animate){
  rec.leaving = true;
  const el = rec.el, kill = () => { el.remove(); if (toyEls.get(k) === rec) toyEls.delete(k); };
  if (!animate || reduceMQ.matches) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).finished.then(kill); return; }
  const sp = spot(k), h = toyOf(rec.p).h, W = Math.max(64, 110 * sp.s), H = W * 84 / 90;
  const g = document.createElement('div'); g.className = 'gift'; g.style.width = W + 'px'; g.style.height = H + 'px'; g.innerHTML = giftSVG(h >>> 4); fx.appendChild(g);
  const at = `translate(${sp.x - W / 2}px,${sp.y - H}px)`; g.style.transform = at;
  const lid = g.querySelector('.lid'), box = g.querySelector('.boxb'); box.style.transformOrigin = '50% 100%'; box.style.transformBox = 'fill-box';
  box.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 450, easing: 'ease-out' });
  lid.animate([{ transform: `translateY(${-H * 2.6}px) rotate(-14deg)`, opacity: 0 }, { transform: `translateY(${-H * 2.6}px) rotate(-14deg)`, opacity: 1, offset: .45 }, { transform: 'translateY(0) rotate(0)', opacity: 1 }], { duration: 1150, easing: 'cubic-bezier(.5,0,.6,1)' });
  el.querySelector('.fig').animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-6%) scale(1)', offset: .2 }, { transform: 'translateY(2%) scale(.34)', opacity: 1, offset: .75 }, { transform: 'translateY(2%) scale(.3)', opacity: 0 }], { duration: 900, fill: 'forwards', easing: 'ease-in-out' });
  el.querySelector('.nm').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' });
  setTimeout(() => {
    let to = at + ' scale(.3)', dur = 500;
    const pile = $('#boxes');
    if (MODE === 'tv' && pile) { const r = pile.getBoundingClientRect(), sr = stage.getBoundingClientRect(); to = `translate(${(r.left - sr.left) / SCALE + 30}px,${(r.top - sr.top) / SCALE - 20}px) scale(.45)`; dur = 800; }
    g.animate([{ transform: at, opacity: 1 }, { transform: at.replace(')', '') + `) translateY(-40px)`, opacity: 1, offset: .25 }, { transform: to, opacity: 1, offset: .9 }, { transform: to, opacity: 0 }], { duration: dur, easing: 'ease-in-out' }).finished.then(() => g.remove());
    kill(); layout();
  }, 1350);
}

/* ================= sound (fails quietly when the browser blocks it) ================= */
let actx = null; const voices = {};
function ac(){ try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume().catch(() => {}); return actx.state === 'running' ? actx : null; } catch (e) { return null; } }
function tone(f0, f1, dur, type, vol, when){
  const c = ac(); if (!c) return; const t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .15, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .03);
}
function noise(dur, vol, when, freq){
  const c = ac(); if (!c) return; const t = c.currentTime + (when || 0), n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq || 1800; f.Q.value = .8; g.gain.value = vol || .2;
  s.connect(f).connect(g).connect(c.destination); s.start(t);
}
const thud = () => tone(160, 60, .16, 'sine', .25);
const boing = () => { tone(260, 780, .22, 'triangle', .16); noise(.12, .14, 0, 2600); };
const horn = () => { [392, 494].forEach(f => { tone(f, f, .16, 'sawtooth', .05, 0); tone(f, f, .16, 'sawtooth', .05, .22); }); };
const corkPop = () => { noise(.09, .5, 0, 900); tone(520, 140, .12, 'sine', .25); };
const claps = n => { for (let i = 0; i < n; i++) noise(.07, .12 + Math.random() * .1, i * .13 + Math.random() * .04, 1400 + Math.random() * 900); };
function fwSound(){ for (let i = 0; i < 6; i++) { noise(.5, .16, i * .55 + Math.random() * .2, 300 + Math.random() * 300); noise(.25, .07, i * .55 + .1, 3200); } }
function drumming(sec){
  // chico (high, steady), repique (talks), piano (low)
  const step = .22; for (let i = 0; i < sec / step; i++) { const b = i % 8;
    if (b % 2 === 1) tone(420, 300, .07, 'triangle', .1, i * step);
    if ([0, 3, 6].includes(b)) tone(110, 62, .22, 'sine', .3, i * step);
    if ([2, 5, 7].includes(b) && i > 8) tone(250, 170, .1, 'triangle', .16, i * step + (b === 7 ? .11 : 0));
    if (b === 4) noise(.04, .12, i * step, 2400); }
}
function voice(name){ try { const a = voices[name] = voices[name] || new Audio(SND[name]); a.currentTime = 0; const p = a.play(); if (p) p.catch(() => {}); } catch (e) {} }

/* ================= records ================= */
function retrigger(cls, ms){ stage.classList.remove(cls); void stage.offsetWidth; stage.classList.add(cls); clearTimeout(retrigger[cls]); retrigger[cls] = setTimeout(() => stage.classList.remove(cls), ms); }
function fireworks(sound){ retrigger('fireworks', 7000); if (sound) fwSound(); }
function recordPop(el, value){
  const flip = () => { el.textContent = value; el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); };
  if (MODE !== 'tv' || reduceMQ.matches) { el.textContent = value; return; }
  const cork = $('#cork'), r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  const ex = (r.left - sr.left) / SCALE + r.width / SCALE / 2 - 7, ey = (r.top - sr.top) / SCALE + r.height / SCALE / 2 - 8, sx = 1474, sy = 256, kf = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; kf.push({ transform: `translate(${(ex - sx) * t}px,${(ey - sy) * t - 4 * 90 * t * (1 - t)}px) rotate(${t * 540}deg)`, opacity: 1 }); }
  corkPop();
  $('#bottle').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)', offset: .2 }, { transform: 'rotate(6deg)', offset: .5 }, { transform: 'rotate(0)' }], { duration: 500 });
  cork.animate(kf, { duration: 520, easing: 'linear' }).finished.then(() => {
    flip();
    cork.animate([{ transform: `translate(${ex - sx}px,${ey - sy}px)`, opacity: 1 }, { transform: `translate(${ex - sx - 50}px,${ey - sy - 30}px) rotate(200deg)`, opacity: 1, offset: .3 }, { transform: `translate(${ex - sx - 90}px,${ey - sy + 150}px) rotate(500deg)`, opacity: 0 }], { duration: 800, easing: 'ease-in' });
  });
}

/* ================= periodic gags ================= */
let gagBusy = false, lastGag = '', sayT = null, gagTimer = null;
function say(html, ms){ const el = $('#say'); el.innerHTML = html; el.classList.add('on'); stage.classList.add('saying'); clearTimeout(sayT); sayT = setTimeout(() => { el.classList.remove('on'); stage.classList.remove('saying'); }, ms); }
function availableGags(){
  if (!LAST || CAL.phase === 'closed') return [];
  const pc = LAST.present_count || 0, g = ['termica'];
  if (MODE === 'tv' && (LAST.top_attendees || []).length) g.push('gato');   // the cat knocks the Reyes over
  if (pc >= 5) g.push('asador');
  if (pc >= 8 && toyEls.size >= 3) g.push('mate');
  if (pc >= 10 && (LAST.top_attendees || []).length) g.push('candombe');
  return g;
}
function gag(name, fromKey){
  if (gagBusy || arrBusy || document.hidden) return;
  if (!fromKey && !toyEls.size) return;   // nobody here: no voices in an empty office
  const pool = availableGags(); if (!pool.length) return;
  if (!name) { if (CAL.phase === 'noche' && fromKey && lastGag !== 'navidad') name = 'navidad'; else { const p = pool.filter(x => x !== lastGag); name = (p.length ? p : pool)[Math.floor(Math.random() * (p.length || pool.length))]; } }
  lastGag = name; gagBusy = true;
  const still = reduceMQ.matches, end = ms => setTimeout(() => { gagBusy = false; }, ms);
  const who = t => `<small>— ${t}</small>`;
  if (name === 'gato') {
    if (still) { say('¡Michi! ¡Salí del pesebre!' + who('la abuela, from the kitchen'), 3000); return end(3200); }
    stage.classList.add('cat');
    setTimeout(() => stage.classList.add('catpaw'), 900);
    setTimeout(() => { stage.classList.add('catswipe'); thud(); say('¡Michi! ¡Salí del pesebre!' + who('la abuela, from the kitchen'), 3200); }, 1150);
    setTimeout(() => stage.classList.remove('catpaw'), 1700);
    setTimeout(() => stage.classList.remove('cat'), 2700);
    setTimeout(() => stage.classList.remove('catswipe'), 5200);
    end(5800);
  } else if (name === 'termica') {
    tone(900, 200, .05, 'square', .1);
    if (still) { say('¡Saltó la térmica! ¿Quién prendió el aire?' + who('la abuela'), 3000); return end(3200); }
    stage.classList.add('dark'); say('¡Saltó la térmica!' + who('la abuela, from the kitchen'), 1500);
    setTimeout(() => say('¿Quién prendió el aire?' + who('la abuela, from the kitchen'), 1900), 1550);
    setTimeout(() => stage.classList.remove('dark'), 3200); setTimeout(() => stage.classList.add('dark'), 3290); setTimeout(() => stage.classList.remove('dark'), 3420);
    end(3800);
  } else if (name === 'asador') {
    say('¡Un aplauso para el asador!' + who('el abuelo, from the patio'), 3600);
    setTimeout(() => claps(16), 1500);
    if (!still) { stage.classList.add('wobble'); setTimeout(() => stage.classList.remove('wobble'), 3200); }
    end(4200);
  } else if (name === 'mate') {
    const live = [...toyEls.entries()].filter(([, r]) => !r.leaving && !r.el.classList.contains('pending')).map(([k]) => k);
    const chain = []; while (chain.length < Math.min(5, live.length)) { const k = live[Math.floor(Math.random() * live.length)]; if (!chain.includes(k)) chain.push(k); }
    const m = $('#mate'); m.innerHTML = MATE;
    const at = k => { const sp = spot(k); const sc = Math.max(.6, sp.s); return { x: sp.x + 44 * sp.s, y: sp.y - 118 * sp.s, sc }; };
    const tf = p => `translate(${p.x - 22}px,${p.y - 30}px) scale(${p.sc})`;
    if (still) { const p = at(chain[0]); m.style.transform = tf(p); m.style.opacity = 1; say('¡Largá el mate, que no es micrófono!' + who('la abuela'), 3000); setTimeout(() => { m.style.opacity = 0; }, 3000); return end(3200); }
    let p = at(chain[0]); m.style.transform = tf(p); m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); m.style.opacity = 1;
    let t = 700;
    for (let i = 1; i < chain.length; i++) { const a = p, b = at(chain[i]); p = b;
      setTimeout(() => { const kf = []; for (let j = 0; j <= 8; j++) { const u = j / 8; kf.push({ transform: `translate(${a.x + (b.x - a.x) * u - 22}px,${a.y + (b.y - a.y) * u - 4 * 90 * u * (1 - u) - 30}px) scale(${a.sc + (b.sc - a.sc) * u}) rotate(${Math.sin(u * Math.PI) * 14}deg)` }); }
        m.animate(kf, { duration: 620, easing: 'ease-in-out' }); m.style.transform = tf(b); tone(500, 700, .06, 'sine', .05); }, t);
      t += 1000; }
    setTimeout(() => { say('¡Largá el mate, que no es micrófono!' + who('la abuela, from the kitchen'), 2800); m.animate([{ transform: tf(p) }, { transform: tf(p) + ' rotate(-10deg)' }, { transform: tf(p) + ' rotate(8deg)' }, { transform: tf(p) }], { duration: 500, iterations: 4, delay: 300 }); }, t + 500);
    setTimeout(() => { m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }); m.style.opacity = 0; }, t + 3400);
    end(t + 3900);
  } else if (name === 'candombe') {
    const sec = still ? 3 : 8; stage.classList.add('candombe'); drumming(sec);
    setTimeout(() => stage.classList.remove('candombe'), sec * 1000); end(sec * 1000 + 300);
  } else if (name === 'navidad') {
    stage.classList.add('navidad'); fireworks(true);
    if (!still) { stage.classList.add('wobble'); setTimeout(() => stage.classList.remove('wobble'), 3200); }
    setTimeout(() => stage.classList.remove('navidad'), 7000); end(7400);
  } else gagBusy = false;
}
function scheduleGag(){ clearTimeout(gagTimer); gagTimer = setTimeout(() => { gag(); scheduleGag(); }, (3 + Math.random() * 7) * 60000); }

/* ================= render ================= */
function effectiveNow(data){
  const n = parseNow(data.now), o = parseNow(DATE_OVR), t = String(TIME_OVR || '').match(/^(\d{1,2}):(\d{2})$/);
  if (o) { n.y = o.y; n.mo = o.mo; n.d = o.d; }
  if (t) { n.hh = t[1].padStart(2, '0'); n.mm = t[2]; }
  return n;
}
/* Montevideo in December: the sun sets at about 20:00 */
const skyAt = m => m >= 360 && m < 1155 ? 'day' : (m >= 1155 && m < 1245) || (m >= 300 && m < 360) ? 'dusk' : 'night';
const TITLES = { noche: ['Hoy es', 'Nochebuena'], after: ['Después', 'del brindis'], reyes: ['Llegaron', 'los Reyes'] };
function render(data, opts = {}){
  renderRecapMenu(data);
  const n = effectiveNow(data), dt = mk(n.y, n.mo, n.d), cal = CAL = calendar(dt), pc = data.present_count || 0, tiles = data.tiles || {};
  const reset = opts.reset || !PREV || PREV.date !== +dt;
  // clock + date
  $('#clock').textContent = `${n.hh}:${n.mm}`;
  $('#date').textContent = dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  // calendar state
  ['advent', 'noche', 'closed', 'after', 'reyes', 'over'].forEach(p => stage.classList.toggle(p, cal.phase === p));
  const sky = skyAt(+n.hh * 60 + +n.mm); ['day', 'dusk', 'night'].forEach(s => stage.classList.toggle(s, s === sky));
  stage.classList.toggle('shoed', cal.phase === 'reyes' || (cal.phase === 'after' && cal.toReyes === 1));
  const [t1, t2] = cal.lastDay ? ['Último día', 'del año'] : TITLES[cal.phase] || ['Bajo el', 'arbolito'];
  $('#title').innerHTML = `${t1} <em>${t2}</em>`;
  stage.classList.toggle('lastday', cal.lastDay && !reduceMQ.matches);
  stage.classList.toggle('parrilla', pc >= 5 && cal.phase !== 'closed');
  stage.classList.toggle('empty', !(data.mapped_present || []).length && cal.phase !== 'closed');
  const days = (k, w) => `<b>${k} day${k === 1 ? '' : 's'}</b> to ${w}`;
  $('#subtitle').innerHTML = "Who's in the office today · " + '<span>' + ({
    advent: cal.toNoche === 1 ? '<b>mañana</b> es Nochebuena' : days(cal.toNoche, 'Nochebuena'),
    noche: '<b>brindis</b> at 12:00',
    closed: 'Feliz Navidad',
    after: days(cal.toReyes, 'Reyes'),
    reyes: 'last day of the theme',
    over: 'The theme is over. ¡Hasta diciembre!' }[cal.phase]) + '</span>';
  $('#closedText').innerHTML = `25 December is a holiday<br>(officially, “Día de la Familia”).<br>The toys are sleeping off the pan dulce.<br>Back on ${cal.back.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric' })}.`;
  // advent: one more decoration on the tree each workday
  const shown = cal.phase === 'advent' ? cal.advent : cal.adventTotal;
  document.querySelectorAll('#tree .bauble').forEach(b => { const on = +b.dataset.i < shown, was = b.style.display !== 'none'; b.style.display = on ? '' : 'none'; b.classList.toggle('fresh', on && !was && !reset && !reduceMQ.matches); });
  $('#adv').textContent = cal.phase === 'advent' ? `adorno ${cal.advent} de ${cal.adventTotal}` : '';
  // numbers
  const recDay = Math.max(data.daily_record || 0, pc), recAll = Math.max(data.all_time_record || 0, pc);
  const popDay = !reset && recDay > PREV.recDay, popAll = !reset && recAll > PREV.recAll;
  $('#count').style.display = tiles.show_in_office_tile === false ? 'none' : '';
  $('#count').innerHTML = `<b>${pc}</b> in the office now`;
  const st = [];
  if (tiles.show_registered_users_tile !== false) st.push(`<span>of <b>${data.total_people}</b> registered</span>`);
  if (tiles.show_today_record_tile !== false) st.push(`<span>today's record <b id="recDay">${popDay ? PREV.recDay : recDay}</b></span>`);
  if (tiles.show_all_time_record_tile !== false) st.push(`<span>all-time <b id="recAll">${recAll}</b></span>`);
  $('#stats').innerHTML = st.join(' · ');
  const next = pc < 5 ? [5, 'se prende la parrilla'] : pc < 8 ? [8, 'ronda de mate'] : pc < 10 ? [10, 'candombe'] : pc <= recDay ? [recDay + 1, 'salta el corcho'] : null;
  $('#hint').textContent = cal.phase === 'closed' ? '' : (MODE === 'phone' && pc >= 5 ? `Somos ${pc}: ${(pc * .5).toLocaleString('es-UY')} kg de asado · ` : '') + (next ? `next unlock at ${next[0]}: ${next[1]}` : 'everything unlocked today');
  $('#sign').textContent = `Somos ${pc}: ${(pc * .5).toLocaleString('es-UY')} kg de asado`;
  if (popDay) { const el = $('#recDay'); if (el) recordPop(el, recDay); }
  if (popAll) fireworks(true);
  // people
  renderPeople(data, { ...opts, reset });
  renderSide(data, reset);
  renderPesebre(data, cal);
  if (MODE === 'phone') $('#pesebre').style.zoom = Math.min(1, (document.documentElement.clientWidth - 24) / 572);
  // Nochebuena: the "midnight" toast happens at noon
  const mins = +n.hh * 60 + +n.mm;
  if (!reset && cal.phase === 'noche' && PREV.mins < 720 && mins >= 720) gag('navidad', true);
  PREV = { date: +dt, recDay, recAll, mins };
  LAST = data;
}
function renderSide(data, reset){
  const w = data.last_week_winner, win = $('#winner');
  const ws = w ? [w.person, w.days, w.week_start, w.week_end].join('|') : '';
  if (win.dataset.sig !== ws) { win.dataset.sig = ws; win.style.display = w ? '' : 'none';
    win.innerHTML = w ? `${STAR}<div><small>Last week's star · ${esc(rangeLabel(w.week_start, w.week_end))}</small><b>${esc(w.person)}</b><small>${w.days} days in the office</small></div>` : ''; }
  const gone = (data.mapped_absent || []).slice(0, 8), el = $('#gone'), sig = gone.map(keyOf).join('|');
  if (el.dataset.sig === sig) return;
  const old = new Set((el.dataset.sig || '').split('|')); el.dataset.sig = sig;
  el.style.display = gone.length ? '' : 'none';
  el.innerHTML = gone.length ? `<h3>Los de afuera son de palo</h3><small>back in their boxes · went home earlier</small><div id="boxes">` + gone.map(p => { const [a, b, r] = PAPERS[(hash('caja:' + keyOf(p)) >>> 4) % PAPERS.length], fresh = !reset && !old.has(keyOf(p));
    return `<div class="gbox" style="--bx:${a};--bl:${b};--br:${r};${fresh ? 'animation-delay:1.9s;animation-fill-mode:backwards' : 'animation:none'}"><i>${esc(shortName(p.person))}</i></div>`; }).join('') + '</div>' : '';
}
function renderPesebre(data, cal){
  const top = (data.top_attendees || []).slice(0, 3), el = $('#reyes');
  $('#weekRange').textContent = top.length ? `top 3 this week · ${rangeLabel(data.current_week_start, data.current_week_end)}` : 'still on their way';
  const sig = top.map(p => [p.person, p.days, p.medal, p.image_url && !badPhotos.has(p.image_url) ? p.image_url : ''].join('~')).join('|');
  if (el.dataset.sig !== sig) { el.dataset.sig = sig;
    el.innerHTML = top.map((p, i) => { const [a, b] = splitName(p.person); return `<div class="rey">${reySVG(i, p)}<div class="lab"><b>${esc(a)}<br>${esc(b)}</b><span>${p.days} day${p.days === 1 ? '' : 's'}</span><i>${REGALOS[i]}</i></div></div>`; }).join(''); }
  const off = (1 - cal.progress) * 62;
  el.querySelectorAll('.rey').forEach((r, i) => { r.style.left = (222 + i * 94 + off) + 'px'; });
  const w = data.last_week_winner, nino = $('#nino'), shown = w || ['noche', 'closed', 'after', 'reyes', 'over'].includes(cal.phase);
  const ns = w ? [w.person, w.days, w.image_url && !badPhotos.has(w.image_url) ? w.image_url : ''].join('~') : shown ? 'nobody' : 'empty';
  if (nino.dataset.sig !== ns) { nino.dataset.sig = ns; nino.innerHTML = shown ? ninoSVG(w) : '';
    const [a, b] = splitName(w && w.person); $('#ninoLab').innerHTML = w ? `<b>${esc(a)}<br>${esc(b)}</b><span>last week's star</span><i>el Niño</i>` : ''; }
}

/* ================= mode, scaling, review controls ================= */
function applyMode(){
  const phone = phoneMQ.matches, next = phone ? 'phone' : 'tv';
  document.body.classList.toggle('tv', !phone); document.body.classList.toggle('phone', phone);
  if (!phone) {
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    SCALE = Math.min(vw / 1920, vh / 1080);
    stage.style.transform = `translate(${(vw - 1920 * SCALE) / 2}px,${(vh - 1080 * SCALE) / 2}px) scale(${SCALE})`;
    $('#pesebre').style.zoom = '';
  } else { SCALE = 1; stage.style.transform = ''; }
  if (next !== MODE) { MODE = next; if (LAST) { toyEls.forEach(r => r.el.classList.add('noanim')); render(LAST, { reset: true }); } }
}
/* a: replay an arrival with someone who is already here */
function replayArrival(){
  const live = [...toyEls].filter(([, r]) => !r.leaving && !r.el.classList.contains('pending')).map(([k]) => k);
  if (arrBusy || gagBusy || !live.length) return;
  const k = live[Math.floor(Math.random() * live.length)];
  if (!reduceMQ.matches) toyEls.get(k).el.classList.add('pending');
  lastArrSound = -1e9; arrQueue.push({ k, back: false }); pumpArrivals();
}
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.body.classList.contains('modal-open')) return;
  if (e.target && e.target.matches && e.target.matches('input, textarea, select, [contenteditable="true"]')) return;
  const k = e.key.toLowerCase();
  if (k === 'f') gag(null, true); else if (k === 'a') replayArrival();
});
/* a photo that does not load becomes the toy's drawn face */
document.addEventListener('error', e => { if (e.target && e.target.localName === 'image') photoFailed(e.target); }, true);

/* ================= registration and data ================= */
function setupRegistration(){
  const modal = $('#registrationModal'), btn = $('#openRegistrationBtn'); if (!modal || !btn) return;
  const toggle = open => { modal.classList.toggle('is-open', open); modal.setAttribute('aria-hidden', String(!open)); document.body.classList.toggle('modal-open', open); };
  btn.addEventListener('click', () => { toggle(true); if (typeof loadDeviceInfo === 'function') loadDeviceInfo(); });
  $('#closeRegistrationBtn').addEventListener('click', () => toggle(false));
  modal.querySelector('[data-close-modal]').addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
}
const updateDashboard = raw => { if (raw) render(normalize(raw)); };
async function poll(){
  try { const r = await fetch('/api/dashboard'); if (r.ok) updateDashboard(await r.json()); }
  catch (e) { console.warn('[arbolito] refresh failed:', e); }
}
addEventListener('resize', applyMode);
phoneMQ.addEventListener && phoneMQ.addEventListener('change', applyMode);

buildRoom(); buildTree(); buildGarland(); buildScraps(); buildShoes(); buildPages();
$('#note .gifts').innerHTML = `<svg viewBox="0 0 360 150"><g transform="translate(20 46) scale(1.2)">${giftSVG(0).replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(128 10) scale(1.6)">${giftSVG(1).replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(262 62) scale(1)">${giftSVG(4).replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
applyMode(); setupRegistration();
scheduleGag();
window.arbolitoDashboard = { updateDashboard, gag };
if (!window.FIREBASE_MODE) { poll(); setInterval(poll, POLL_MS); }
})();
