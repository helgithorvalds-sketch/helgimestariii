{
const BOK = 'bok/';
const $ = id => document.getElementById(id);
const geyma = { lesa(k, v) { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } },
  skrifa(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* engin geymsla */ } } };
const hreinsaHtml = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let bok, setningar = [];
const radd = new Audio(), ordRodd = new Audio();
radd.preload = 'auto';
let lysingLykkja = 0;
const blod = {}; // pakkað hljóð: { setningar: blob-slóð, ord: blob-slóð }

// Spilar bút [fra, til] úr skrá (eða heila skrá ef til = Infinity). Kallar á hvertSkref(t) með tíma innan bútsins.
function spilaBut(hljodfaeri, slod, fra, til, hradi, hvertSkref) {
  return new Promise(leysa => {
    cancelAnimationFrame(lysingLykkja);
    hljodfaeri.onpause = hljodfaeri.onended = null;
    hljodfaeri.pause();
    let lokid = false;
    const klara = nidurstada => {
      if (lokid) return; lokid = true;
      cancelAnimationFrame(lysingLykkja);
      hljodfaeri.onpause = hljodfaeri.onended = null;
      leysa(nidurstada);
    };
    const lykkja = () => {
      if (lokid) return;
      const t = hljodfaeri.currentTime - fra;
      if (hljodfaeri.currentTime >= til) { hljodfaeri.pause(); return klara('buid'); }
      hvertSkref?.(t);
      lysingLykkja = requestAnimationFrame(lykkja);
    };
    const byrja = () => {
      hljodfaeri.currentTime = fra;
      hljodfaeri.playbackRate = hradi;
      hljodfaeri.preservesPitch = true;
      hljodfaeri.onended = () => klara('buid');
      hljodfaeri.onpause = () => klara('stoppad');
      hljodfaeri.play().then(() => { lysingLykkja = requestAnimationFrame(lykkja); }).catch(() => klara('stoppad'));
    };
    if (hljodfaeri.dataset.slod === slod && hljodfaeri.readyState >= 1) byrja();
    else { hljodfaeri.dataset.slod = slod; hljodfaeri.src = slod; hljodfaeri.addEventListener('loadedmetadata', byrja, { once: true }); }
  });
}

// Spilar setningu og lýsir upp orðin um leið og þau eru lesin.
async function spilaSetningu(s, ordEl, hradi) {
  const [slod, fra, til] = s.bil ? [blod.setningar, s.bil[0], s.bil[1]] : [BOK + s.hljod, 0, Infinity];
  const nidurstada = await spilaBut(radd, slod, fra, til, hradi,
    t => s.ord.forEach((o, i) => ordEl[i]?.classList.toggle('nu', t >= o.fra - .03 && t < o.til + .05)));
  ordEl.forEach(e => e.classList.remove('nu'));
  return nidurstada;
}

// Sækir pakkað hljóð í heilu lagi svo hægt sé að hoppa nákvæmlega á milli búta.
async function saekjaBlod() {
  if (!bok.hljodblod) return;
  const syna = $('hledur');
  await Promise.all(Object.entries(bok.hljodblod).map(async ([k, skra]) => {
    const svar = await fetch(BOK + skra);
    blod[k] = URL.createObjectURL(await svar.blob());
  }));
  if (syna) syna.hidden = true;
}

function setningHtml(s, klasi) {
  return s.ord.map((o, i) => `<${klasi === 'ord' ? 'button type="button"' : 'span'} class="${klasi === 'ord' ? 'ord' : 'w'}" data-i="${i}">${hreinsaHtml(o.t)}</${klasi === 'ord' ? 'button' : 'span'}>`).join(' ');
}

// ---------------- SAGA ----------------
const saga = { bls: 0, setn: 0, spilar: false, bid: 0, nuSvid: -1 };
const sogusvid = $('sogusvid'), sogutexti = $('sogutexti');

function teiknaSoguBls() {
  const b = bok.bls[saga.bls];
  if (saga.nuSvid !== saga.bls) { sogusvid.innerHTML = SENUR.teikna(b.sena); saga.nuSvid = saga.bls; }
  const allar = b.kaflar.flat(), s = allar[saga.setn];
  SENUR.skref(sogusvid.querySelector('svg'), saga.setn);
  const kafli = b.kaflar.find(k => k.includes(s));
  sogutexti.innerHTML = kafli.map(x => `<p class="${x === s ? 'nu' : ''}">${setningHtml(x, 'w')}</p>`).join('');
  $('sBls').textContent = `bls. ${b.nr}`;
  $('sSpila').textContent = saga.spilar ? 'Hlé' : 'Spila';
}
const bida = ms => new Promise(r => { clearTimeout(saga.bid); saga.bid = setTimeout(r, ms); });

async function sagaLykkja() {
  const keyrsla = saga.keyrsla = (saga.keyrsla || 0) + 1;
  while (saga.spilar && keyrsla === saga.keyrsla) {
    teiknaSoguBls();
    const b = bok.bls[saga.bls], allar = b.kaflar.flat(), s = allar[saga.setn];
    const ordEl = [...sogutexti.querySelector('p.nu').querySelectorAll('.w')];
    if (saga.setn === 0) await bida(900);
    if (!saga.spilar || keyrsla !== saga.keyrsla) return;
    if (upptaka) console.log('LV-SETNING', JSON.stringify({ hljod: s.hljod, t: performance.timeOrigin + performance.now(), hradi: .85 }));
    const nidurstada = await spilaSetningu(s, ordEl, $('sHaegt').checked ? .85 : 1);
    if (nidurstada !== 'buid' || keyrsla !== saga.keyrsla) return;
    if (saga.setn < allar.length - 1) { saga.setn++; await bida(1000); }
    else if (saga.bls < bok.bls.length - 1) { await bida(2200); saga.bls++; saga.setn = 0; }
    else { saga.spilar = false; teiknaSoguBls(); if (upptaka) { await bida(3000); console.log('LV-ENDIR', performance.timeOrigin + performance.now()); } return; }
  }
}
function sagaSpila(a) { saga.spilar = a; clearTimeout(saga.bid); if (!a) { saga.keyrsla++; radd.pause(); } teiknaSoguBls(); if (a) sagaLykkja(); }
function sagaFara(bls) {
  saga.bls = Math.max(0, Math.min(bok.bls.length - 1, bls)); saga.setn = 0;
  const spilar = saga.spilar; saga.keyrsla++; radd.pause(); clearTimeout(saga.bid);
  teiknaSoguBls(); if (spilar) { saga.spilar = true; sagaLykkja(); }
}
$('sSpila').onclick = () => sagaSpila(!saga.spilar);
$('sFyrri').onclick = () => sagaFara(saga.bls - 1);
$('sNaesta').onclick = () => sagaFara(saga.bls + 1);

// ---------------- ÆFING ----------------
const aef = { i: geyma.lesa('lv-stada', 0), svid: -1 };
let ordinMin = geyma.lesa('lv-ordin', {});
const aSvid = $('aefingarsvid'), setningEl = $('setning');

function teiknaAefingu() {
  aef.i = Math.max(0, Math.min(setningar.length - 1, aef.i));
  const { s, bi, innan } = setningar[aef.i], b = bok.bls[bi];
  if (aef.svid !== bi) { aSvid.innerHTML = SENUR.teikna(b.sena); aef.svid = bi; }
  SENUR.skref(aSvid.querySelector('svg'), innan);
  setningEl.innerHTML = setningHtml(s, 'ord');
  const fyrri = setningar[aef.i - 1];
  $('fyrriSetning').textContent = fyrri && fyrri.bi === bi ? fyrri.s.texti : '';
  const fjoldi = b.kaflar.flat().length;
  $('framvinda').innerHTML = Array.from({ length: fjoldi }, (_, k) => `<i class="${k < innan ? 'buid' : k === innan ? 'nu' : ''}"></i>`).join('');
  $('aBls').textContent = `bls. ${b.nr}`;
  $('aFyrri').disabled = aef.i === 0;
  $('aNaesta').disabled = aef.i === setningar.length - 1;
  geyma.skrifa('lv-stada', aef.i);
}
async function hlusta() {
  const hn = $('aHlusta');
  if (!radd.paused) { radd.pause(); return; }
  hn.classList.add('spilar');
  await spilaSetningu(setningar[aef.i].s, [...setningEl.querySelectorAll('.ord')], $('aHaegt').checked ? .75 : 1);
  hn.classList.remove('spilar');
}
function segjaOrd(segja, el) {
  const k = segja.toLowerCase(), hradi = $('aHaegt').checked ? .8 : 1;
  if (bok.ordbil?.[k]) spilaBut(ordRodd, blod.ord, bok.ordbil[k][0], bok.ordbil[k][1], hradi);
  else if (bok.ordhljod?.[k]) spilaBut(ordRodd, BOK + bok.ordhljod[k], 0, Infinity, hradi);
  else return;
  radd.pause();
  if (el) { el.classList.remove('heyrt'); void el.offsetWidth; el.classList.add('heyrt'); }
}
setningEl.addEventListener('click', e => {
  const el = e.target.closest('.ord'); if (!el) return;
  const o = setningar[aef.i].s.ord[+el.dataset.i];
  if (!o.segja) return;
  segjaOrd(o.segja, el);
  const k = o.segja.toLowerCase();
  ordinMin[k] = { ord: o.segja, n: (ordinMin[k]?.n || 0) + 1 };
  geyma.skrifa('lv-ordin', ordinMin); teiknaOrdin();
  $('visbending').hidden = true;
});
function teiknaOrdin() {
  const listi = Object.values(ordinMin).sort((a, b) => b.n - a.n);
  $('ordFjoldi').textContent = listi.length;
  $('ordalisti').innerHTML = listi.length
    ? listi.map(o => `<button class="hnappur" type="button" data-ord="${hreinsaHtml(o.ord)}">${hreinsaHtml(o.ord)} <small>×${o.n}</small></button>`).join('')
    : '<p class="skyring">Enn engin orð. Þegar þú smellir á orð í sögunni safnast það hingað.</p>';
}
$('ordalisti').addEventListener('click', e => { const b = e.target.closest('[data-ord]'); if (b) segjaOrd(b.dataset.ord, b); });
$('ordinMinHnappur').onclick = () => { const p = $('ordinMin'); p.hidden = !p.hidden; $('ordinMinHnappur').setAttribute('aria-expanded', !p.hidden); if (!p.hidden) p.scrollIntoView({ behavior: 'smooth' }); };
$('hreinsaOrd').onclick = () => { ordinMin = {}; geyma.skrifa('lv-ordin', ordinMin); teiknaOrdin(); };
$('aHlusta').onclick = hlusta;
$('aFyrri').onclick = () => { radd.pause(); aef.i--; teiknaAefingu(); };
$('aNaesta').onclick = () => { radd.pause(); aef.i++; teiknaAefingu(); };
document.addEventListener('keydown', e => {
  if (location.hash !== '#aefing' || e.target.closest('input')) return;
  if (e.key === 'ArrowRight') $('aNaesta').click();
  else if (e.key === 'ArrowLeft') $('aFyrri').click();
  else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); hlusta(); }
});

// ---------------- leiðir ----------------
// #upptaka: sagan spilast sjálfkrafa án stjórnborðs, til að taka hana upp sem myndband
const upptaka = location.hash === '#upptaka';
function syna() {
  if (!bok) return;
  if (upptaka) {
    document.body.classList.add('upptaka');
    for (const s of document.querySelectorAll('.skjar')) s.hidden = s.id !== 'saga';
    $('sHaegt').checked = true; setTimeout(() => sagaSpila(true), 1500); return;
  }
  const h = location.hash.slice(1) || 'upphaf';
  for (const s of document.querySelectorAll('.skjar')) s.hidden = s.id !== (['saga', 'aefing'].includes(h) ? h : 'upphaf');
  radd.pause(); saga.spilar = false; saga.keyrsla = (saga.keyrsla || 0) + 1; clearTimeout(saga.bid);
  if (h === 'saga') teiknaSoguBls();
  else if (h === 'aefing') { teiknaAefingu(); teiknaOrdin(); }
}
window.addEventListener('hashchange', syna);

fetch(BOK + 'bok.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(async d => {
  $('forsidumynd').innerHTML = SENUR.teikna('forsida');
  bok = d;
  await saekjaBlod();
  bok.bls.forEach((b, bi) => b.kaflar.flat().forEach((s, innan) => setningar.push({ s, bi, innan })));
  $('titill').textContent = bok.titill;
  $('undirtitill').textContent = bok.undirtitill;
  $('hofundar').textContent = bok.hofundar;
  for (const a of document.querySelectorAll('.val a')) a.removeAttribute('aria-disabled');
  syna();
}).catch(() => {
  const v = $('villa'); v.hidden = false;
  v.textContent = 'Bókin fannst ekki. Keyrðu tools/smida_bok.py og settu möppuna bok/ við hliðina á index.html.';
});
}
