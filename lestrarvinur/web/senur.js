// Senur fyrir Dúndurstrákinn: teiknaðar í kóða (SVG 1600x900), engar myndir úr bókinni.
// Hlutur með data-s="2" birtist þegar 3. setning blaðsíðunnar er lesin (talið frá 0);
// data-s="2-4" sést bara á meðan setningar 2 til 4 eru lesnar.
(() => {
const LIT = { magenta: '#e23d7b', gulur: '#ffc83d', gráblár: '#1d2160', teal: '#1f9e91', kraft: '#c08a52',
  slate: '#3d4d63', húð1: '#f6c9a0', húð2: '#c98b5b', húð3: '#8a5a3b' };
const D = { E: LIT.magenta, T: LIT.teal, H: LIT.kraft, Þ: LIT.slate };

// ---------- smáhlutir ----------
const skuggi = (x, y, rx = 70) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx / 6}" fill="#000" opacity=".13"/>`;
const bref = (x, y, r = 0, s = 1, a = '') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" ${a}>
  <rect x="-46" y="-18" width="92" height="36" rx="7" fill="${LIT.magenta}"/>
  <path d="M-46 -12 l-8 -4 v32 l8 -4 M46 -12 l8 -4 v32 l-8 -4" fill="#b92c63"/>
  <path d="M-30 0 l5 -11 l5 11 l-10 -7 h10 z" fill="${LIT.gulur}"/>
  <text x="8" y="6" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">DÚNDUR</text></g>`;
const bunt = (x, y, s = 1, a = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${a}>
  ${[0, 1, 2, 3].map(i => bref(0, -i * 7, 0, 1)).join('')}
  <rect x="-8" y="-40" width="16" height="44" rx="4" fill="${LIT.teal}" stroke="#14766c" stroke-width="3"/></g>`;
const poki = (x, y, s = 1, a = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${a}>
  <path d="M-50 0 L-56 -120 H56 L50 0 Z" fill="${LIT.kraft}"/><path d="M-56 -120 l12 -16 h88 l12 16 z" fill="#a8743f"/>
  ${bref(0, -138, -8, .8)}<text x="0" y="-45" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">100</text></g>`;
const ruslapoki = (x, y, s = 1, a = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${a}>
  <path d="M-70 0 C-90 -60 -80 -140 -30 -160 L-12 -185 h24 L30 -160 C80 -140 90 -60 70 0 Z" fill="${LIT.slate}"/>
  <path d="M-12 -185 l-16 -18 M12 -185 l16 -18" stroke="${LIT.slate}" stroke-width="10" stroke-linecap="round"/>
  <path d="M-40 -130 q-10 50 0 110" stroke="#fff" stroke-opacity=".18" stroke-width="10" fill="none" stroke-linecap="round"/>
  <text x="0" y="-60" font-size="38" font-weight="700" fill="#fff" text-anchor="middle">1000</text></g>`;
const stjornur = (n, seed = 3, h = 900) => { let r = seed, o = ''; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) o += `<circle cx="${rnd() * 1600}" cy="${rnd() * h}" r="${1 + rnd() * 3}" fill="#fff" opacity="${.3 + rnd() * .7}" class="${i % 5 ? '' : 'blik'}"/>`;
  return o; };
const texti = (x, y, t, s = 40, c = '#1b1d33', a = 'middle', w = 700) =>
  `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="${a}">${t}</text>`;

// ---------- persónur ----------
// fætur í (x,y). o: {skyrta, buxur, hud, har, stíll, svipur, hendur, hond, spegla, s}
function barn(x, y, o = {}) {
  const s = o.s || 1, f = o.spegla ? -1 : 1, hud = o.hud || LIT.húð1, sk = o.skyrta || LIT.teal;
  const hendur = { niður: `<path d="M-52 -200 q-30 50 -20 95 M52 -200 q30 50 20 95"/>`,
    upp: `<path d="M-52 -200 q-50 -40 -55 -105 M52 -200 q50 -40 55 -105"/>`,
    halda: `<path d="M-52 -200 q-30 50 -20 95 M52 -200 q40 20 62 -10"/>`,
    veifa: `<path d="M-52 -200 q-30 50 -20 95 M52 -200 q40 -30 50 -95"/>` }[o.hendur || 'niður'];
  const hondXY = { halda: [118, -215], veifa: [105, -300], upp: [110, -305] }[o.hendur] || [-72, -100];
  const harid = { broddar: `<path d="M-72 -320 q0 -70 72 -72 q72 2 72 72 l-14 -18 l-12 24 l-16 -30 l-14 26 l-16 -30 l-16 28 l-14 -28 l-14 26 l-14 -22 z" fill="${o.har || '#6b3e1f'}"/>`,
    fléttur: `<path d="M-74 -305 q0 -88 74 -88 q74 0 74 88 q-60 -40 -148 0z" fill="${o.har || '#c2481f'}"/><circle cx="-86" cy="-270" r="22" fill="${o.har || '#c2481f'}"/><circle cx="86" cy="-270" r="22" fill="${o.har || '#c2481f'}"/>`,
    krullur: [-60, -36, -12, 12, 36, 60].map(cx => `<circle cx="${cx}" cy="${-360 + Math.abs(cx) / 3}" r="26" fill="${o.har || '#2a1b12'}"/>`).join(''),
    snúður: `<path d="M-74 -300 q0 -92 74 -92 q74 0 74 92 q-74 -46 -148 0z" fill="${o.har || '#3b2416'}"/><circle cx="0" cy="-398" r="30" fill="${o.har || '#3b2416'}"/>`,
    stutt: `<path d="M-72 -310 q0 -84 72 -84 q72 0 72 84 q-72 -30 -144 0z" fill="${o.har || '#7a5a3a'}"/>`,
    hjálmur: `<circle cx="0" cy="-300" r="96" fill="#fff" opacity=".35" stroke="#fff" stroke-width="8"/>` }[o.stíll || 'broddar'];
  const munnur = { glaður: `<path d="M-22 -270 q22 22 44 0" stroke="#5a2a1a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    hissa: `<ellipse cx="0" cy="-266" rx="11" ry="15" fill="#5a2a1a"/>`,
    leiður: `<path d="M-20 -262 q20 -16 40 0" stroke="#5a2a1a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    tyggja: `<path d="M-18 -268 h36" stroke="#5a2a1a" stroke-width="7" stroke-linecap="round"/>` }[o.svipur || 'glaður'];
  const roði = o.roði ? `<circle cx="-42" cy="-280" r="14" fill="#ff6f91" opacity=".5"/><circle cx="42" cy="-280" r="14" fill="#ff6f91" opacity=".5"/>` : '';
  const gleraugu = o.gleraugu ? `<g stroke="#2a2a2a" stroke-width="5" fill="none"><circle cx="-26" cy="-306" r="17"/><circle cx="26" cy="-306" r="17"/><path d="M-9 -306 h18"/></g>` : '';
  return `<g transform="translate(${x} ${y}) scale(${f * s} ${s})" ${o.a || ''}>${skuggi(0, 0, 80)}
    <rect x="-38" y="-112" width="30" height="112" rx="14" fill="${o.buxur || '#34407a'}"/><rect x="8" y="-112" width="30" height="112" rx="14" fill="${o.buxur || '#34407a'}"/>
    <rect x="-44" y="-14" width="40" height="18" rx="9" fill="#222"/><rect x="4" y="-14" width="40" height="18" rx="9" fill="#222"/>
    <g stroke="${sk}" stroke-width="28" stroke-linecap="round" fill="none">${hendur}</g>
    <rect x="-58" y="-235" width="116" height="140" rx="44" fill="${sk}"/>
    <path d="M-40 -232 q40 26 80 0" stroke="#fff" stroke-opacity=".35" stroke-width="7" fill="none"/>
    <circle cx="0" cy="-300" r="72" fill="${hud}"/>${harid}
    <circle cx="-26" cy="-306" r="8" fill="#2a1b12"/><circle cx="26" cy="-306" r="8" fill="#2a1b12"/>${gleraugu}${roði}${munnur}
    ${o.hond ? `<g transform="translate(${hondXY[0]} ${hondXY[1]}) scale(${f} 1)">${o.hond}</g>` : ''}</g>`;
}
const fullordin = (x, y, o = {}) => barn(x, y, { s: 1.25, ...o });
const NOI = { skyrta: LIT.teal, stíll: 'broddar' };
const FREYJA = { skyrta: LIT.gulur, stíll: 'fléttur', buxur: '#7d3c98', hud: LIT.húð1 };
const FLOKI = { skyrta: '#3f7fd8', stíll: 'krullur', gleraugu: true, hud: LIT.húð3, buxur: '#2f3b52' };
const MAMMA = { skyrta: '#8e5cc7', stíll: 'snúður', buxur: '#3a3a5a' };
const PABBI = { skyrta: '#4b8b3b', stíll: 'stutt', buxur: '#2d3142', hud: LIT.húð2 };

// ---------- bakgrunnar ----------
const inni = (veggur = '#fff3d1', golf = '#e9c48f') => `<rect width="1600" height="900" fill="${veggur}"/><rect y="700" width="1600" height="200" fill="${golf}"/>
  <rect y="690" width="1600" height="14" fill="#000" opacity=".06"/>`;
const geimur = () => `<rect width="1600" height="900" fill="${LIT.gráblár}"/>${stjornur(90)}
  <circle cx="1350" cy="180" r="90" fill="#ff9fc1"/><path d="M1250 200 q100 -50 200 -20" stroke="#ffd6e5" stroke-width="10" fill="none" opacity=".6"/>`;
const gluggi = (x, y) => `<g transform="translate(${x} ${y})"><rect width="260" height="200" rx="10" fill="#9ad7f5" stroke="#fff" stroke-width="14"/><path d="M130 0 v200 M0 100 h260" stroke="#fff" stroke-width="10"/><circle cx="200" cy="55" r="26" fill="#fff6b0"/></g>`;
const bord = (x, y, w = 600) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="8" fill="#a5683a"/><rect x="${x + 30}" y="${y + 26}" width="20" height="${700 - y - 26}" fill="#8a5530"/><rect x="${x + w - 50}" y="${y + 26}" width="20" height="${700 - y - 26}" fill="#8a5530"/>`;
const taska = (x, y, s = 1, full = 0) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${full ? [-50, -10, 30, -30, 10, 50].slice(0, full).map((dx, i) => bref(dx, -175 - (i % 3) * 18, dx / 2 - 10, .9)).join('') : ''}
  <rect x="-90" y="-170" width="180" height="170" rx="30" fill="#2f6fd6"/><rect x="-60" y="-110" width="120" height="70" rx="14" fill="#2558ad"/>
  <path d="M-50 -170 q50 -60 100 0" stroke="#2558ad" stroke-width="14" fill="none"/></g>`;
const hruga = (x, y, n, br = 220, seed = 5) => { let r = seed, o = ''; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) o += bref(x + (rnd() - .5) * br, y - rnd() * br * .35 * (1 - Math.abs(rnd() - .5)), (rnd() - .5) * 80, .8);
  return o; };

// ---------- talnahús: lykilmyndin ----------
// dalkar: [{h:'Hundrað', k:'H', n:4}], gildi raðast í hvern dálk; s = í hvaða setningu hlutirnir birtast
function talnahus(x, y, w, h, dalkar, o = {}) {
  const bw = w / dalkar.length, teikna = { Þ: ruslapoki, H: poki, T: bunt, E: (x, y, s) => bref(x, y, 0, s) };
  const stærð = { Þ: .62, H: .7, T: .85, E: .9 };
  return `<g transform="translate(${x} ${y})" class="talnahus">
   <path d="M-20 0 L${w / 2} -110 L${w + 20} 0 Z" fill="#fff" stroke="#1b1d33" stroke-width="6" stroke-linejoin="round"/>
   <rect width="${w}" height="${h}" rx="6" fill="#fff" stroke="#1b1d33" stroke-width="6"/>
   ${dalkar.map((d, i) => {
     const cx = i * bw + bw / 2, n = d.n, cols = n > 4 ? 3 : 2, sk = Math.min(1, 4 / Math.max(cols, 1)) * stærð[d.k];
     const hlutir = Array.from({ length: n }, (_, j) => {
       const rx = (j % cols - (Math.min(n, cols) - 1) / 2) * (bw / (cols + .4)), ry = h - 130 - Math.floor(j / cols) * (d.k === 'E' ? 40 : 70) * (n > 6 ? .85 : 1);
       return `<g class="detta" style="--d:${j * 90}ms" ${d.s != null ? `data-s="${d.s}"` : ''}>${teikna[d.k](cx + rx, ry, sk)}</g>`;
     }).join('');
     return `<rect x="${i * bw}" y="0" width="${bw}" height="70" fill="${D[d.k]}" ${i ? '' : 'rx="6"'}/>
      ${i ? `<path d="M${i * bw} 0 V${h}" stroke="#1b1d33" stroke-width="4"/>` : ''}
      ${texti(cx, 47, d.h, Math.min(34, bw / 5.2), '#fff')}
      ${hlutir}
      <g ${d.ts != null ? `data-s="${d.ts}"` : ''} class="tala">${texti(cx, h - 30, d.t ?? n, 76, D[d.k])}</g>`;
   }).join('')}</g>`;
}

// ---------- senur ----------
const S = {
  forsida: () => `${geimur()}${hruga(800, 860, 70, 900, 9)}
    ${barn(800, 760, { ...NOI, hendur: 'upp', hond: bref(0, 0, -20, 1.1), a: 'class="hoppa"' })}
    <g class="svif">${bref(330, 300, -18, 1.6)}${bref(1270, 420, 22, 1.4)}</g>`,
  nesti: () => `${inni()}${gluggi(1180, 130)}${bord(380, 560, 840)}
    <g transform="translate(560 545)"><path d="M-70 0 h140 l-20 -40 h-100z" fill="#f3d27a"/><path d="M-60 -40 h120" stroke="#7bc96f" stroke-width="12"/><path d="M-62 -48 h124 l-18 -30 h-88z" fill="#f3d27a"/></g>
    <g transform="translate(760 520)"><circle r="40" fill="#e8453c"/><path d="M0 -40 q4 -18 16 -24" stroke="#5a3a1a" stroke-width="7" fill="none"/><path d="M6 -46 q24 -16 36 2 q-20 8 -36 -2" fill="#5bb04f"/></g>
    <g class="hoppa">${bref(960, 530, -6, 1.5)}</g>
    ${taska(1300, 700, .9)}${barn(260, 760, { ...NOI, hendur: 'halda', hond: bref(0, 0, -20, .9) })}`,
  vinir: () => `${inni('#e6f3ff', '#c8d6e5')}${bord(280, 600, 1040)}
    ${barn(420, 760, { ...FREYJA, hendur: 'halda', hond: bref(0, 0, -15, .9) })}
    ${barn(1180, 760, { ...FLOKI, hendur: 'halda', hond: bref(0, 0, -15, .9), spegla: true })}
    ${barn(800, 780, { ...NOI, svipur: 'tyggja', hendur: 'halda', hond: bref(0, 0, -20, .9), s: 1.1 })}
    <g data-s="5" class="poppa">${texti(800, 140, 'Mmmm!', 90, LIT.magenta)}</g>
    <g data-s="6" class="poppa"><rect x="560" y="170" width="480" height="80" rx="40" fill="${LIT.gráblár}"/>${texti(800, 224, 'Marsbúa-mokka', 44, '#fff')}</g>`,
  sjonvarp: () => `${inni('#ffe7ef', '#d9b38c')}
    <rect x="520" y="120" width="760" height="470" rx="30" fill="#2b2b3b"/><rect x="550" y="150" width="700" height="410" rx="14" fill="${LIT.gráblár}"/>
    <svg x="550" y="150" width="700" height="410" viewBox="0 0 1600 900">${stjornur(40, 7)}<g class="svif">${barn(800, 760, { skyrta: '#f2f2f2', stíll: 'hjálmur', buxur: '#ddd', hendur: 'veifa', hond: bref(0, 0, -20, 1.2), s: 1.35 })}</g></svg>
    <rect x="880" y="590" width="40" height="70" fill="#2b2b3b"/>
    <path d="M140 700 q0 -160 170 -160 h220 q170 0 170 160z" fill="#5c6bc0"/>
    ${barn(360, 720, { ...NOI, s: .8, spegla: true })}
    <g data-s="2" class="poppa"><rect x="560" y="40" width="680" height="70" rx="35" fill="#fff"/>${texti(900, 88, '„… ekki af þessum heimi!“', 38)}</g>`,
  umbudir: () => `${inni('#fff3d1')}
    <g transform="translate(800 400)" class="vagga"><rect x="-430" y="-170" width="860" height="340" rx="40" fill="${LIT.magenta}"/>
      <path d="M-430 -140 l-50 -20 v320 l50 -20 M430 -140 l50 -20 v320 l-50 -20" fill="#b92c63"/>
      <path d="M-330 -30 l30 -66 l30 66 l-62 -42 h64 z" fill="${LIT.gulur}"/>${texti(60, -40, 'DÚNDUR', 96, '#fff')}
      ${texti(60, 30, 'Dvöl í geimfarabúðum!', 44, '#ffe3ee', 'middle', 400)}
      <g data-s="5" class="poppa">${texti(0, 125, 'Þið þurfið aðeins 10 000 umbúðir til að sigra!', 30, '#fff', 'middle', 700)}</g></g>
    <g data-s="6" class="risa">${texti(800, 820, '10 000', 150, LIT.gráblár)}</g>
    ${barn(1440, 800, { ...NOI, svipur: 'hissa', s: .7, spegla: true })}`,
  draumur: () => `${geimur()}<g class="svif">${barn(800, 720, { ...NOI, stíll: 'hjálmur', skyrta: '#f2f2f2', buxur: '#ddd', hendur: 'upp', hond: bref(0, 0, 0, 1.2), har: '#6b3e1f' })}</g>
    <g class="snua" style="transform-origin:300px 300px">${bref(300, 300, 0, 1.4)}</g><g class="snua2" style="transform-origin:1250px 600px">${bref(1250, 600, 0, 1.2)}</g>`,
  morgunmatur: () => `${inni('#e9f7ef', '#d6b48c')}${gluggi(1200, 120)}${bord(300, 560, 700)}
    <g transform="translate(560 540)" class="hoppa">${bref(0, 0, 0, 1.6)}</g>
    <g data-s="2" class="detta" style="--d:0ms">${taska(1150, 700, 1, 1)}</g>
    <g data-s="3" class="poppa">${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${180 + i * 110} 160)"><rect x="-46" y="-36" width="92" height="72" rx="10" fill="#fff" stroke="${LIT.gráblár}" stroke-width="4"/>${texti(0, -8, ['mán', 'þri', 'mið', 'fim', 'fös'][i], 22, LIT.gráblár)}${bref(0, 18, 0, .45)}</g>`).join('')}</g>
    ${barn(1000, 760, { ...NOI, spegla: true })}`,
  tiu: () => `${inni('#eef0ff', '#c9cfe6')}${bord(200, 520, 1200)}
    ${Array.from({ length: 10 }, (_, i) => `<g class="detta" style="--d:${i * 160}ms">${bref(300 + (i % 5) * 250, 330 + Math.floor(i / 5) * 110, (i % 3 - 1) * 6, 1.3)}${texti(300 + (i % 5) * 250, i < 5 ? 285 : 505, i + 1, 30, LIT.gráblár)}</g>`).join('')}
    ${barn(360, 840, { ...NOI, svipur: 'leiður', s: .7 })}${barn(1250, 840, { ...FLOKI, s: .7, spegla: true })}
    <g data-s="3" class="poppa">${texti(800, 160, 'Hellingur!', 70, LIT.magenta)}</g>`,
  stelpa: () => `${inni('#e8f6ff', '#c7d7e8')}${[200, 520, 840].map(x => `<rect x="${x}" y="190" width="180" height="510" rx="10" fill="#9fb9d9"/><circle cx="${x + 150}" cy="450" r="9" fill="#5b7aa5"/>`).join('')}
    ${barn(330, 760, { ...FLOKI, s: .85, hendur: 'halda', hond: bref(0, 0, 10, .8), a: 'data-s="0"' })}
    ${barn(600, 760, { ...FREYJA, s: .85, hendur: 'halda', hond: bref(0, 0, 10, .8), a: 'data-s="1"' })}
    ${barn(1350, 760, { skyrta: '#2bb673', stíll: 'snúður', har: '#e0b030', s: 1.05, spegla: true, hendur: 'halda', hond: `<g class="hoppa">${hruga(0, 0, 6, 120, 3)}</g>`, a: 'data-s="2"' })}
    ${barn(980, 760, { ...NOI, roði: true })}
    <g data-s="6-7" class="poppa"><rect x="830" y="170" width="440" height="90" rx="45" fill="#fff" stroke="${LIT.gráblár}" stroke-width="4"/>${texti(1050, 230, 'Flýgur fiskisagan!', 40)}</g>`,
  bunt: () => `${inni('#fff3d1')}${taska(250, 640, 1.1, 6)}${hruga(250, 470, 10, 200, 4)}
    <g data-s="3">${talnahus(560, 270, 700, 520, [{ h: 'Tugur', k: 'T', n: 3, s: 4 }, { h: 'Eining', k: 'E', n: 4, s: 4 }], {})}</g>
    <g data-s="4" class="poppa"><rect x="1330" y="330" width="40" height="110" rx="10" fill="${LIT.teal}" stroke="#14766c" stroke-width="5"/>${texti(1350, 490, 'klemma', 30, '#14766c')}</g>`,
  samkoma: () => `${inni('#f4ecff', '#b98d64')}<rect x="420" y="120" width="760" height="360" rx="16" fill="#7c5cbf"/><path d="M420 120 q90 140 0 360 M1180 120 q-90 140 0 360" fill="#5b3f9b"/>
    <rect x="740" y="330" width="120" height="150" rx="10" fill="#6b4226"/>
    ${fullordin(800, 420, { skyrta: '#455a64', stíll: 'stutt', har: '#9e9e9e', s: .8, hendur: 'veifa' })}
    ${[260, 520, 1080, 1340].map((x, i) => barn(x, 860, { skyrta: ['#ef8354', '#5c9ead', '#e0b030', '#8bc34a'][i], stíll: ['fléttur', 'krullur', 'stutt', 'snúður'][i], s: .7, spegla: i > 1 })).join('')}
    ${barn(800, 880, { ...NOI, s: .75, hendur: 'halda', hond: `<rect x="-30" y="-40" width="60" height="80" rx="4" fill="#fff" stroke="#999" stroke-width="3"/>`, a: 'data-s="3"' })}
    <g data-s="3" class="poppa"><circle cx="930" cy="560" r="34" fill="${LIT.gulur}"/><rect x="918" y="592" width="24" height="18" rx="4" fill="#999"/></g>`,
  tilkynning: () => `${inni('#f4ecff', '#b98d64')}<rect x="420" y="120" width="760" height="360" rx="16" fill="#7c5cbf"/>
    <rect x="740" y="330" width="120" height="150" rx="10" fill="#6b4226"/>${fullordin(800, 420, { skyrta: '#455a64', stíll: 'stutt', har: '#9e9e9e', s: .8, hendur: 'veifa' })}
    <g class="svif">${bref(560, 230, -10, 1.2)}${bref(1040, 230, 10, 1.2)}</g>
    ${[200, 430, 1170, 1400].map((x, i) => barn(x, 860, { skyrta: ['#ef8354', '#5c9ead', '#e0b030', '#8bc34a'][i], stíll: ['fléttur', 'krullur', 'stutt', 'snúður'][i], s: .7, spegla: i > 1, svipur: 'glaður' })).join('')}
    ${barn(800, 880, { ...NOI, s: .75, roði: true, svipur: 'leiður', a: 'data-s="4"' })}
    <g data-s="4" class="poppa"><rect x="250" y="470" width="400" height="70" rx="35" fill="#fff"/>${texti(450, 518, '„Dúndurstrákurinn“', 34, LIT.magenta)}</g>`,
  taska: () => `${inni('#e8f6ff', '#c7d7e8')}${bord(250, 560, 600)}
    <g class="hoppa">${taska(560, 560, 1.4, 6)}${hruga(560, 340, 14, 260, 6)}</g>
    <g data-s="2" class="poppa">${[0, 1, 2].map(i => `<g transform="translate(${1050 + i * 160} 300)"><rect x="-70" y="-60" width="140" height="120" rx="14" fill="#fff" stroke="${LIT.gráblár}" stroke-width="5"/>${taska(0, 40, .4, 6)}${texti(0, -24, ['Í dag', 'Á morgun', 'Hinn'][i], 24, LIT.gráblár)}</g>`).join('')}</g>
    ${barn(1250, 780, { ...NOI, spegla: true, hendur: 'upp', s: .9 })}`,
  telja: () => `${inni('#fff3d1')}${bord(200, 540, 1200)}
    ${[0, 1, 2, 3, 4, 5, 6].map(i => bunt(330 + i * 60, 520, .8)).join('')}${hruga(1050, 520, 8, 260, 2)}
    ${barn(330, 820, { ...FLOKI, svipur: 'leiður', s: .75 })}${barn(1270, 820, { ...FREYJA, svipur: 'leiður', s: .75, spegla: true })}
    ${barn(800, 860, { ...NOI, hendur: 'upp', s: .8, a: 'data-s="3"' })}
    <g data-s="5" class="poppa">${poki(800, 360, 1.1)}${texti(800, 140, '10 búnt í hvern poka', 44, LIT.gráblár)}</g>`,
  'talnahus-425': () => `${inni('#fff3d1')}
    ${talnahus(170, 180, 1260, 640, [{ h: 'Hundrað', k: 'H', n: 4, s: 0, ts: 3 }, { h: 'Tugur', k: 'T', n: 2, s: 2, ts: 3 }, { h: 'Eining', k: 'E', n: 5, s: 2, ts: 3 }])}`,
  baer: () => `<rect width="1600" height="900" fill="#9ad7f5"/><circle cx="1400" cy="130" r="70" fill="#fff6b0"/><rect y="760" width="1600" height="140" fill="#9aa5b1"/>
    ${[['Matvörubúð', '#e57373', 0], ['Kaffihús', '#ffb74d', 1], ['Bókabúð', '#64b5f6', 2], ['Líkamsrækt', '#81c784', 2]].map(([n, c, s], i) => `<g transform="translate(${40 + i * 390} 0)" data-s="${s}" class="poppa">
      <rect x="0" y="300" width="350" height="460" fill="${c}"/><rect x="-10" y="280" width="370" height="40" rx="6" fill="#fff"/>${texti(175, 310, n, 28)}
      <rect x="40" y="380" width="120" height="200" rx="6" fill="#fff" opacity=".7"/><rect x="200" y="380" width="110" height="380" fill="#5d4037"/>
      <g transform="translate(100 470) rotate(-4)"><rect x="-50" y="-70" width="100" height="140" fill="#fff" stroke="${LIT.magenta}" stroke-width="4"/>${bref(0, -30, 0, .7)}${texti(0, 40, 'Safnaðu!', 20, LIT.magenta)}</g>
      <rect x="60" y="680" width="90" height="80" rx="6" fill="#c08a52"/></g>`).join('')}
    ${barn(800, 860, { ...NOI, s: .55, hendur: 'veifa' })}`,
  simi: () => `${inni('#e6f7ea', '#b0bec5')}<rect x="200" y="470" width="1000" height="230" rx="10" fill="#607d8b"/>
    ${hruga(700, 470, 60, 900, 11)}${fullordin(1360, 760, { skyrta: '#81c784', stíll: 'snúður', har: '#222', hud: LIT.húð2, spegla: true, s: .95, hendur: 'veifa', hond: `<rect x="-14" y="-40" width="28" height="70" rx="8" fill="#333"/>` })}
    <g data-s="2" class="poppa"><rect x="880" y="90" width="520" height="100" rx="50" fill="#fff" stroke="${LIT.gráblár}" stroke-width="4"/>${texti(1140, 155, 'Geturðu sótt þær?', 42)}</g>`,
  herbergi: () => `${inni('#efe6ff', '#c9b79c')}<rect x="760" y="430" width="560" height="200" rx="20" fill="#5c6bc0"/><rect x="740" y="380" width="80" height="250" rx="16" fill="#3f51b5"/>
    ${hruga(560, 720, 80, 1100, 21)}<rect x="80" y="160" width="230" height="540" fill="#fff"/><rect x="96" y="176" width="198" height="524" fill="#d7ccc8"/>
    ${fullordin(240, 760, { ...MAMMA, s: .85, a: 'data-s="2"', svipur: 'hissa' })}
    <g data-s="5" class="hoppa"><g transform="translate(1440 560)"><circle r="36" fill="${LIT.húð1}"/><path d="M-20 -30 l8 -24 l12 22 l12 -22 l8 24" fill="#6b3e1f"/></g>${texti(1440, 470, '„Já, mamma!“', 34)}</g>`,
  'talnahus-6354': () => `<rect width="1600" height="900" fill="#cfd8dc"/><rect y="760" width="1600" height="140" fill="#90a4ae"/>
    ${talnahus(80, 150, 1440, 680, [{ h: 'Þúsund', k: 'Þ', n: 6, s: 1, ts: 4 }, { h: 'Hundrað', k: 'H', n: 3, s: 3, ts: 4 }, { h: 'Tugur', k: 'T', n: 5, s: 3, ts: 4 }, { h: 'Eining', k: 'E', n: 4, s: 3, ts: 4 }])}`,
  bladakona: () => `${inni('#fff3d1', '#c49a6c')}<rect x="560" y="140" width="300" height="560" rx="8" fill="#8d6e63"/><circle cx="820" cy="430" r="14" fill="${LIT.gulur}"/>
    ${barn(450, 760, { ...NOI, s: .9 })}${fullordin(1080, 760, { skyrta: '#ef5350', stíll: 'stutt', har: '#ffcc80', spegla: true, s: .95, hendur: 'halda', hond: `<rect x="-30" y="-40" width="60" height="80" rx="4" fill="#fff" stroke="#999" stroke-width="3"/>` })}
    <g data-s="3" class="poppa"><g transform="translate(1300 360) rotate(4)"><rect x="-160" y="-210" width="320" height="420" fill="#fafafa" stroke="#999" stroke-width="3"/>${texti(0, -150, 'Morgunpésinn', 36, '#222')}<rect x="-130" y="-120" width="260" height="190" fill="#e0e0e0"/>${barn(0, 70, { ...NOI, s: .45, hendur: 'veifa' })}<path d="M-130 110 h260 M-130 140 h200 M-130 170 h240" stroke="#bbb" stroke-width="10"/></g></g>`,
  post: () => `${inni('#e8f6ff', '#c7d7e8')}<g transform="translate(400 380) rotate(-4)"><rect x="-200" y="-260" width="400" height="520" fill="#fafafa" stroke="#999" stroke-width="3"/>${texti(0, -195, 'Morgunpésinn', 44, '#222')}<rect x="-165" y="-160" width="330" height="240" fill="#e0e0e0"/>${barn(0, 70, { ...NOI, s: .55, hendur: 'veifa' })}${texti(0, 140, 'Dúndurstrákurinn', 34, LIT.magenta)}</g>
    ${Array.from({ length: 18 }, (_, i) => `<g class="detta" style="--d:${(i % 6) * 120}ms" data-s="${i < 6 ? 2 : 3}"><g transform="translate(${880 + (i % 6) * 110} ${260 + Math.floor(i / 6) * 150}) rotate(${(i % 3 - 1) * 8})"><rect x="-48" y="-32" width="96" height="64" rx="4" fill="#fff" stroke="#90a4ae" stroke-width="3"/><path d="M-48 -32 L0 6 L48 -32" fill="none" stroke="#90a4ae" stroke-width="3"/></g></g>`).slice(0, 12).join('')}
    <g data-s="2" class="poppa">${texti(1210, 170, '6', 60, LIT.gráblár)}</g><g data-s="3" class="poppa">${texti(1340, 170, '→ 12', 60, LIT.magenta)}</g>`,
  postbill: () => `<rect width="1600" height="900" fill="#9ad7f5"/><rect y="700" width="1600" height="200" fill="#9aa5b1"/><path d="M0 800 h1600" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/>
    <g class="keyra"><g transform="translate(560 720)">${hruga(170, -330, 30, 380, 8)}<rect x="0" y="-330" width="420" height="270" rx="20" fill="#ffd54f"/><rect x="420" y="-240" width="200" height="180" rx="20" fill="#ffca28"/><rect x="460" y="-220" width="120" height="80" rx="10" fill="#9ad7f5"/>
      ${texti(210, -180, 'PÓSTUR', 56, '#c62828')}<circle cx="110" cy="-50" r="52" fill="#333"/><circle cx="510" cy="-50" r="52" fill="#333"/><circle cx="110" cy="-50" r="20" fill="#bbb"/><circle cx="510" cy="-50" r="20" fill="#bbb"/></g></g>
    ${barn(1380, 760, { ...NOI, hendur: 'upp', spegla: true, s: .85 })}`,
  bilskur: () => `<rect width="1600" height="900" fill="#cfd8dc"/><rect y="740" width="1600" height="160" fill="#90a4ae"/>
    <rect x="560" y="140" width="880" height="600" fill="#607d8b"/><g data-s="4">${hruga(1000, 740, 120, 860, 13)}<path d="M640 740 q0 -90 80 -110 h280 q80 0 120 110z" fill="#e53935" opacity=".35"/></g>
    <rect x="560" y="140" width="880" height="600" fill="#b0bec5" class="hurd" data-s="0-3"/>
    ${fullordin(330, 800, { ...PABBI, hendur: 'halda', hond: `<g class="hoppa"><circle r="16" fill="none" stroke="${LIT.gulur}" stroke-width="7"/><rect x="10" y="-5" width="36" height="10" fill="${LIT.gulur}"/></g>`, svipur: 'hissa' })}
    <g data-s="5" class="poppa">${texti(1000, 100, 'Hvar er bíllinn?', 60, LIT.gráblár)}</g>`,
  'talnahus-9999': () => `<rect width="1600" height="900" fill="#cfd8dc"/>
    ${talnahus(60, 150, 1480, 700, [{ h: 'Þúsund', k: 'Þ', n: 9, s: 2, ts: 2 }, { h: 'Hundrað', k: 'H', n: 9, s: 2, ts: 2 }, { h: 'Tugur', k: 'T', n: 9, s: 2, ts: 2 }, { h: 'Eining', k: 'E', n: 9, s: 2, ts: 2 }])}
`,
  'talnahus-10000': () => `<rect width="1600" height="900" fill="${LIT.gráblár}"/>${stjornur(50, 4)}
    <g data-s="0-1">${barn(800, 780, { ...NOI, hendur: 'halda', hond: bref(0, 0, -10, 1), s: 1.1 })}</g>
    <g data-s="2-3">${Array.from({ length: 10 }, (_, i) => `<g class="detta" style="--d:${i * 100}ms">${bref(380 + i * 92, 420, 0, .85)}</g>`).join('')}${texti(800, 300, '10 laus bréf = 1 búnt', 60, '#fff')}</g>
    <g data-s="4-5">${Array.from({ length: 10 }, (_, i) => `<g class="detta" style="--d:${i * 100}ms">${bunt(330 + i * 104, 470, .9)}</g>`).join('')}${texti(800, 300, '10 búnt = 1 bréfpoki', 60, '#fff')}</g>
    <g data-s="6">${Array.from({ length: 10 }, (_, i) => `<g class="detta" style="--d:${i * 100}ms">${poki(260 + i * 120, 560, .85)}</g>`).join('')}${texti(800, 300, '10 bréfpokar = 1 ruslapoki', 60, '#fff')}</g>
    <g data-s="7-7">${Array.from({ length: 10 }, (_, i) => `<g class="detta" style="--d:${i * 120}ms">${ruslapoki(230 + i * 127, 700, .7)}</g>`).join('')}</g>
    <g data-s="8" class="risa">${Array.from({ length: 10 }, (_, i) => ruslapoki(230 + i * 127, 860, .55)).join('')}${texti(800, 420, '10 000', 220, LIT.gulur)}</g>`,
  postkort: () => `${geimur()}<g transform="translate(800 470) rotate(-3)"><rect x="-480" y="-280" width="960" height="560" rx="12" fill="#fffdf6"/>
    <path d="M60 -230 v460" stroke="#ccc" stroke-width="4"/><rect x="300" y="-240" width="130" height="150" fill="${LIT.magenta}"/><path d="M335 -150 l30 -66 l30 66 l-62 -42 h64z" fill="${LIT.gulur}"/>
    ${[100, 170, 240].map(y => `<path d="M120 ${y - 80} h320" stroke="#ccc" stroke-width="4"/>`).join('')}
    <g data-s="3" class="poppa">${texti(-420, -150, 'Elsku mamma', 46, LIT.gráblár, 'start', 400)}${texti(-420, -90, 'og pabbi,', 46, LIT.gráblár, 'start', 400)}${texti(-420, 0, 'ég skemmti mér', 46, LIT.gráblár, 'start', 400)}${texti(-420, 70, 'DÚNDUR vel …', 56, LIT.magenta, 'start')}</g></g>
    <g data-s="0" class="poppa"><g transform="translate(1340 760)">${barn(0, 0, { ...NOI, skyrta: '#3949ab', s: .6, hendur: 'veifa' })}</g></g>`,
  geimflaug: () => `${geimur()}<g data-s="0"><g class="flaug"><g transform="translate(560 700)"><path d="M0 -360 q70 90 70 260 v120 h-140 v-120 q0 -170 70 -260z" fill="#eceff1"/><circle cy="-180" r="34" fill="#4fc3f7" stroke="#90a4ae" stroke-width="8"/>
      <path d="M-70 -60 l-60 80 h60z M70 -60 l60 80 h-60z" fill="${LIT.magenta}"/><path d="M-50 20 q50 120 100 0z" fill="${LIT.gulur}" class="eldur"/></g></g></g>
    <g data-s="1" class="poppa"><g transform="translate(1150 560)"><rect x="-260" y="-200" width="520" height="320" rx="24" fill="#37474f"/><rect x="-230" y="-170" width="460" height="170" rx="10" fill="#4fc3f7"/><path d="M-200 -40 l120 -80 l100 60 l170 -90" stroke="#fff" stroke-width="10" fill="none"/>
      ${[-180, -100, -20, 60, 140].map((x, i) => `<circle cx="${x}" cy="60" r="18" fill="${[LIT.magenta, LIT.gulur, LIT.teal, '#fff', LIT.magenta][i]}"/>`).join('')}</g>${barn(1150, 860, { ...NOI, skyrta: '#3949ab', s: .55, hendur: 'upp' })}</g>`,
  thyngdarleysi: () => `${geimur()}<g class="svif"><g transform="translate(800 470) rotate(-12)"><rect x="-220" y="-60" width="440" height="170" rx="40" fill="#cfd8dc"/><rect x="-220" y="-300" width="120" height="300" rx="40" fill="#b0bec5"/></g>
    ${barn(800, 640, { ...NOI, stíll: 'hjálmur', skyrta: '#f2f2f2', buxur: '#ddd', hendur: 'upp', s: 1.05 })}</g>
    <g class="snua" style="transform-origin:1250px 250px">${bref(1250, 250, 0, 1.3)}</g>`,
  endir: () => `<rect width="1600" height="900" fill="#9ad7f5"/><rect y="650" width="1600" height="250" fill="#7cc56f"/>
    ${[0, 1, 2].map(i => `<g transform="translate(${380 + i * 240} 760)"><rect x="-100" y="-120" width="200" height="140" fill="${LIT.kraft}"/>${bref(0, -60, -6, .9)}${bref(-20, -120, 8, .8)}</g>`).join('')}
    ${barn(1050, 800, { ...FREYJA, s: .75, hendur: 'halda', hond: bref(0, 0, 0, .7) })}${barn(1250, 820, { ...FLOKI, s: .75, hendur: 'halda', hond: bref(0, 0, 0, .7), spegla: true })}
    ${barn(1430, 800, { ...NOI, s: .8, hendur: 'veifa', spegla: true })}
    <g data-s="4" class="poppa"><g transform="translate(450 250) rotate(-6)"><path d="M-40 160 q0 -200 40 -220 q40 20 40 220z" fill="#4fc3f7"/><rect x="-46" y="-20" width="92" height="40" rx="10" fill="${LIT.magenta}"/>${texti(0, 8, 'DÚNDUR', 18, '#fff')}<rect x="-24" y="-90" width="48" height="30" rx="6" fill="${LIT.gulur}"/></g>${texti(780, 230, 'Ný keppni?', 64, LIT.gráblár)}</g>`,
};

// Sætisgildi (bls. 32): keðjan bréf -> búnt -> poki -> ruslapoki, svo talnahús fyrir 437 og 2156
S.saetisgildi = () => `<rect width="1600" height="900" fill="#fff"/>
  <g data-s="0-6"><g data-s="0">${Array.from({ length: 10 }, (_, i) => bref(150 + (i % 2) * 100, 220 + Math.floor(i / 2) * 50, 0, .9)).join('')}</g>
    <g data-s="1" class="poppa">${texti(470, 380, '→', 90, LIT.gráblár)}${bunt(640, 380, 1.3)}${texti(640, 490, '10 bréf', 38, LIT.teal)}</g>
    <g data-s="3" class="poppa">${texti(820, 380, '→', 90, LIT.gráblár)}${poki(1000, 450, 1.1)}${texti(1000, 520, '100 bréf', 38, LIT.kraft)}</g>
    <g data-s="5" class="poppa">${texti(1180, 380, '→', 90, LIT.gráblár)}${ruslapoki(1380, 460, 1.1)}${texti(1380, 530, '1000 bréf', 38, LIT.slate)}</g></g>
  <g data-s="7-7">${talnahus(260, 170, 1080, 660, [{ h: 'Hundrað', k: 'H', n: 4, s: 7, ts: 7 }, { h: 'Tugur', k: 'T', n: 3, s: 7, ts: 7 }, { h: 'Eining', k: 'E', n: 7, s: 7, ts: 7 }])}</g>
  <g data-s="8">${talnahus(80, 170, 1440, 660, [{ h: 'Þúsund', k: 'Þ', n: 2, s: 8, ts: 8 }, { h: 'Hundrað', k: 'H', n: 1, s: 8, ts: 8 }, { h: 'Tugur', k: 'T', n: 5, s: 8, ts: 8 }, { h: 'Eining', k: 'E', n: 6, s: 8, ts: 8 }])}</g>`;

window.SENUR = {
  teikna(nafn) {
    const f = S[nafn] || S.forsida;
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true" font-family="Andika, sans-serif">${f()}</svg>`;
  },
  skref(svg, n) {
    for (const el of svg.querySelectorAll('[data-s]')) {
      const [a, b] = el.dataset.s.split('-').map(Number);
      el.classList.toggle('falid', !(n >= a && (isNaN(b) || n <= b)));
    }
  },
};
})();
