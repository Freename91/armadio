import { COLORI, MODELLI, NOMI_SLOT, TESSUTI, TAGLI, predefiniti, creaOutfit, controllaTendenze, richiestaTendenze, giorniDa } from './engine.js';
import { TENDENZE } from './tendenze.js'; import { esempi } from './esempi.js'; import * as db from './db.js';
import { AVATAR, PELLE, CAPELLI, TAGLI_CAPELLI, corpo, testa, adatta } from './avatar.js'; import * as R from './ritaglio.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const oggi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const maiu = s => s[0].toUpperCase() + s.slice(1), nome = c => `${maiu(c.modello)} ${c.colore}`;
const S = { vista: 'vestimi', capi: [], outfit: [], avatar: AVATAR, persona: null, gusti: [], tendenze: TENDENZE, occ: 'ufficio', testo: '', addosso: {}, blocchi: new Set(), perche: '', coda: [], visti: [], filtro: 'tutti' };
const ORDINE = ['sotto', 'scarpe', 'top', 'vestito', 'sopra', 'borsa'], Z = { sotto: 2, scarpe: 3, top: 4, vestito: 4, sopra: 6, borsa: 7 };
const url = new Map(), src = c => { if (!url.has(c.id)) url.set(c.id, URL.createObjectURL(c.img)); return url.get(c.id); }, scorda = id => { if (url.has(id)) { URL.revokeObjectURL(url.get(id)); url.delete(id); } };
let tAvv; const avvisa = t => { const a = $('#avviso'); a.textContent = t; a.classList.add('su'); clearTimeout(tAvv); tAvv = setTimeout(() => a.classList.remove('su'), 3600); };
const prova = f => async (...a) => { try { await f(...a); } catch (e) { console.error(e); avvisa(e?.name === 'QuotaExceededError' ? 'Spazio finito sul telefono.' : e?.message || 'Qualcosa non ha funzionato.'); } };
const capo = id => S.capi.find(c => c.id === id);

const riq = b => `left:${b.x / 3}%;top:${b.y / 6.4}%;width:${b.w / 3}%;height:${b.h / 6.4}%`, posto = c => riq(adatta(c.pos, S.persona?.punti));
const imgCapo = (c, k = '', fuori = false) => `<img ${k} data-id="${esc(c.id)}" alt="" draggable="false" src="${src(c)}" style="${posto(c)};z-index:${c.modello === 'stivali alti' && fuori ? 3 : c.tipo === 'scarpe' ? 1 : Z[c.tipo]}">`;
const strato = k => `<div class="strato persona"><img alt="" draggable="false" src="${src({ id: 'persona-' + k, img: S.persona[k] })}" style="${riq(S.persona.box)}"></div>`;
const figura = (capi, k) => `<div class="figura">${S.persona ? strato('corpo') : corpo(S.avatar)}<div class="strato" style="transform:scaleX(${S.persona ? 1 : S.avatar.corpo})">${capi.map(c => imgCapo(c, k, capi.some(x => ['jeans', 'pantalone', 'leggings'].includes(x.modello)))).join('')}</div>${S.persona ? strato('testa') : testa(S.avatar)}</div>`;
const indossati = () => ORDINE.map(s => capo(S.addosso[s])).filter(Boolean);

const VISTE = {
  vestimi() {
    const w = indossati(), abito = !!S.addosso.vestito, c = s => S.capi.filter(x => x.tipo === s).length;
    const alt = [['sopra', 25], [abito ? 'vestito' : 'top', 38], ...(abito ? [] : [['sotto', 62]]), ['scarpe', 91]];
    return `<div class="chips" role="group" aria-label="Occasione">${['ufficio', 'uscita', 'serata'].map(o => `<button data-occ="${o}" aria-pressed="${S.occ === o && !S.testo}">${maiu(o)}</button>`).join('')}</div>
<form id="chiedi" class="riga"><input class="lungo" type="text" id="testo" aria-label="Dove vai e cosa ti va di mettere" placeholder="Cocktail bar, vorrei una gonna, beige" value="${esc(S.testo)}" enterkeyhint="go" autocomplete="off"></form>
<div class="palco">${figura(w)}${alt.filter(([s]) => c(s) > (S.addosso[s] ? 1 : 0)).map(([s, y]) => `<button class="freccia s" style="top:${y}%" data-gira="${s}" data-d="-1" aria-label="${NOMI_SLOT[s]}: precedente">‹</button><button class="freccia d" style="top:${y}%" data-gira="${s}" data-d="1" aria-label="${NOMI_SLOT[s]}: successivo">›</button>`).join('')}</div>
${S.capi.length ? `<div class="riga"><button class="pieno lungo" data-a="vestimi">${S.coda.length ? 'Un altro' : 'Vestimi tu'}</button><button class="linea" data-a="salva" ${w.length ? '' : 'disabled'}>Salva</button><button class="linea" data-a="messo" ${w.length ? '' : 'disabled'}>Lo metto oggi</button></div>` : `<p class="perche">L'armadio è vuoto. Aggiungi le foto dei tuoi vestiti, anche addosso a te.</p><div class="riga"><button class="pieno lungo" data-a="foto">Aggiungi foto</button><button class="linea" data-a="esempi">Prova con capi finti</button></div>`}
${S.perche ? `<p class="perche">${esc(S.perche)}</p>` : ''}
${w.length ? `<ul class="pezzi">${w.map(x => `<li><span>${esc(nome(x))}<small>${NOMI_SLOT[x.tipo]}</small></span><button data-blocca="${esc(x.id)}" aria-pressed="${S.blocchi.has(x.id)}">${S.blocchi.has(x.id) ? 'Bloccato' : 'Blocca'}</button><button data-via="${x.tipo}">Togli</button></li>`).join('')}</ul>` : ''}`;
  },
  armadio() {
    const l = S.capi.filter(c => S.filtro === 'tutti' || c.tipo === S.filtro), es = S.capi.some(c => c.esempio);
    return `<h1>Armadio</h1><div class="riga"><button class="pieno lungo" data-a="foto">Aggiungi foto</button>${es ? '<button class="linea" data-a="viaesempi">Togli i capi finti</button>' : ''}</div>
<p class="tenue" style="margin-top:12px">Per un buon ritaglio: di fronte, figura intera, braccia un po' staccate, sfondo semplice. Vanno bene anche i capi stesi. Le foto restano in questo telefono.</p>
<div class="scelte" role="group" aria-label="Filtra">${['tutti', ...Object.keys(MODELLI)].map(s => `<button data-filtro="${s}" aria-pressed="${S.filtro === s}">${s === 'tutti' ? 'Tutti' : NOMI_SLOT[s]} ${s === 'tutti' ? S.capi.length : S.capi.filter(c => c.tipo === s).length}</button>`).join('')}</div>
<div class="griglia">${l.map(c => { const g = giorniDa(c.usi, oggi()); return `<button class="capo" data-capo="${esc(c.id)}"><div><img alt="" src="${src(c)}"></div>${esc(nome(c))}<br><span class="tenue">${g === null ? 'Mai messo' : g === 0 ? 'Messo oggi' : g === 1 ? 'Ieri' : `${g} giorni fa`}</span></button>`; }).join('')}</div>${l.length ? '' : '<p>Qui non c\'è ancora niente.</p>'}`;
  },
  salvati() {
    return `<h1>Outfit salvati</h1>${S.outfit.length ? '' : '<p>Quando un outfit ti piace, tocca Salva e lo ritrovi qui.</p>'}${[...S.outfit].sort((a, b) => b.creato - a.creato).map(o => { const c = o.capi.map(capo).filter(Boolean); return `<div class="salvato"><div class="mini">${figura(c)}</div><div><h2>${esc(o.nome)}</h2><p>${c.map(x => esc(nome(x))).join(', ')}${c.length < o.capi.length ? '. Un capo non è più nell\'armadio.' : ''}</p><div class="riga"><button class="pieno" data-indossa="${esc(o.id)}">Indossa</button><button class="rosso" data-elimina="${esc(o.id)}">Elimina</button></div></div></div>`; }).join('')}`;
  },
  tendenze() {
    const T = S.tendenze;
    return `<h1>${esc(T.nome)}</h1><p>Sono le idee che uso per vestirti con i capi del tuo armadio.</p><div class="gusti" style="pointer-events:none">${T.colori.map(c => `<button tabindex="-1"><i style="background:rgb(${COLORI[c]})"></i>${esc(c)}</button>`).join('')}</div>
${T.ricette.map(r => `<h2>${esc(r.nome)}</h2><p>${esc(r.perche)} <span class="tenue">${r.occasioni.map(maiu).join(', ')}</span></p>`).join('')}
<h2>Insegnami tendenze nuove</h2><p>L'app non va su internet da sola. Copia la richiesta, incollala in Claude (puoi allegare le tue inspo) e riporta qui la risposta.</p>
<label>Cosa ti piace in questo periodo<input type="text" id="extra" placeholder="Beige, marrone, stile parigino"></label><p></p><button class="chiaro" data-a="copiarichiesta">Copia la richiesta</button><p></p><label>Risposta di Claude<textarea id="risposta"></textarea></label><p></p><div class="riga"><button class="pieno" data-a="impara">Impara</button>${T.nome !== TENDENZE.nome ? '<button data-a="ripristina">Torna a quelle di partenza</button>' : ''}</div>`;
  },
  io() {
    const a = S.avatar, t = (l, k) => `<div class="toni">${l.map((c, i) => `<button class="tono" style="background:${c}" data-av="${k}" data-val="${i}" aria-pressed="${a[k] === i}" aria-label="Tono ${i + 1}"></button>`).join('')}</div>`;
    return `<h1>${S.persona ? 'Tu' : 'Il tuo avatar'}</h1><div class="palco" style="background:var(--burro);border-radius:18px;height:40vh;min-height:280px;padding:8px">${figura(indossati())}</div>
<div class="riga" style="margin-top:12px"><button class="pieno lungo" data-a="fotomia">${S.persona ? 'Cambia la mia foto' : 'Usa una mia foto'}</button>${S.persona ? '<button class="linea" data-a="disegno">Torna al disegno</button>' : ''}</div>
<p class="tenue" style="margin-top:10px">In piedi, di fronte, dalla testa ai piedi, con vestiti aderenti: quelli larghi spunterebbero da sotto. La foto resta in questo telefono.</p>
${S.persona ? '' : `<h2>Carnagione</h2>${t(PELLE, 'pelle')}<h2>Capelli</h2>${t(CAPELLI, 'capelli')}<div class="gusti" style="margin-top:12px">${Object.entries(TAGLI_CAPELLI).map(([k, v]) => `<button data-av="taglio" data-val="${k}" aria-pressed="${a.taglio === k}">${v}</button>`).join('')}</div>
<h2><label for="corpo" style="font:inherit">Corporatura</label></h2><input type="range" id="corpo" min=".85" max="1.35" step=".01" value="${a.corpo}">`}
<h2>Colori che ami</h2><p class="tenue">Li userò più spesso quando ti vesto.</p><div class="gusti">${Object.entries(COLORI).map(([n, c]) => `<button data-gusto="${n}" aria-pressed="${S.gusti.includes(n)}"><i style="background:rgb(${c})"></i>${n}</button>`).join('')}</div>
<h2>Copia di sicurezza</h2><p>Tutto è salvato solo in questo telefono. Se elimini l'app perdi l'armadio: salva una copia ogni tanto.</p><div class="riga"><button class="pieno" data-a="esporta">Salva una copia</button><button class="linea" data-a="importa">Ripristina</button></div>`;
  }
};
function mostra(su) { document.body.className = 'v-' + S.vista; $('meta[name=theme-color]').content = S.vista === 'vestimi' ? '#f2d987' : '#fffdf7'; $('#vista').innerHTML = VISTE[S.vista](); $$('nav button').forEach(b => b.dataset.v === S.vista ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (su) scrollTo(0, 0); }

function indossa(capi) { S.addosso = {}; for (const c of capi) S.addosso[c.tipo] = c.id; }
function metti(c) { S.addosso[c.tipo] = c.id; if (c.tipo === 'vestito') { delete S.addosso.top; delete S.addosso.sotto; } if (c.tipo === 'top' || c.tipo === 'sotto') delete S.addosso.vestito; S.perche = ''; pulisciBlocchi(); }
const pulisciBlocchi = () => { const v = Object.values(S.addosso); for (const b of S.blocchi) if (!v.includes(b)) S.blocchi.delete(b); };
function vesti() {
  S.testo = $('#testo')?.value.trim() ?? S.testo;
  if (!S.coda.length) {
    const r = creaOutfit(S.capi, { testo: S.testo, occasione: S.occ, bloccati: [...S.blocchi], gusti: S.gusti, tendenze: S.tendenze, oggi: oggi(), quanti: 6, escludi: S.visti });
    S.occ = r.occasione; S.note = r.note.join(' '); S.coda = r.proposte;
    if (!r.proposte.length) { S.perche = S.note; return mostra(); }
  }
  const p = S.coda.shift(); S.visti.push(p.chiave); if (S.visti.length > 60) S.visti.shift(); indossa(p.capi); S.perche = [S.note, p.perche].filter(Boolean).join(' '); mostra();
}
const nuova = () => { S.coda = []; S.visti = []; };
const attesa = (t = '') => { $('#foglio').hidden = false; $('#foglio').innerHTML = `<div><h1>${t}</h1><p>La prima volta serve qualche secondo in più.</p></div>`; };
function chiudi() { $('#foglio').hidden = true; $('#foglio').innerHTML = ''; document.body.style.overflow = ''; }

// ---- aggiunta di un capo da foto
let fila = [], totale = 0;
async function prossima() {
  const f = fila.shift(); if (!f) { chiudi(); S.vista = 'armadio'; return mostra(true); }
  document.body.style.overflow = 'hidden'; attesa('Guardo la foto'); let foto, p = null;
  try { foto = await R.apriFoto(f); } catch { avvisa('Questa foto non si apre.'); return prossima(); }
  try { p = await R.trovaPosa(foto); } catch (e) { console.error(e); avvisa('Riconoscimento non disponibile: uso il ritaglio semplice.'); }
  await editor(foto, p, `Foto ${totale - fila.length} di ${totale}`);
}
async function editor(foto, p, titolo, tipo0 = 'top') {
  const E = { tipo: tipo0, z: R.zona(tipo0, p, foto.height), toll: 38, m: null, gomma: 'via', giro: 0 };
  $('#foglio').innerHTML = `<div><p class="tenue">${titolo}</p><h1>Quale capo prendo?</h1><div class="scelte" id="tipi">${Object.keys(MODELLI).map(s => `<button data-t="${s}">${NOMI_SLOT[s]}</button>`).join('')}</div>
<div class="taglio"><canvas></canvas><div class="maniglia" data-m="0" role="slider" tabindex="0" aria-label="Limite in alto"></div><div class="maniglia" data-m="1" role="slider" tabindex="0" aria-label="Limite in basso"></div></div>
<p class="tenue" id="stato">Sposta le linee rosse per i limiti. Passa il dito per correggere.</p><div class="scelte" id="gomme"><button data-g="via" aria-pressed="true">Cancella</button><button data-g="torna" aria-pressed="false">Recupera</button><button data-g="rifai">Ricomincia</button></div>
${p ? '' : '<label>Quanto sfondo togliere<input type="range" id="toll" min="10" max="90" value="38"></label>'}
<div class="riga"><button class="pieno lungo" id="avanti">Avanti</button><button id="salta">Salta foto</button></div></div>`;
  const cv = $('.taglio canvas'), g = cv.getContext('2d'); cv.width = foto.width; cv.height = foto.height;
  const linee = () => $$('.maniglia').forEach((m, i) => { m.style.top = E.z[i] / foto.height * 100 + '%'; m.setAttribute('aria-valuenow', Math.round(E.z[i] / foto.height * 100)); });
  const disegna = () => { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); if (E.m) { g.drawImage(E.m, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(foto, 0, 0); g.globalCompositeOperation = 'destination-over'; } g.globalAlpha = .28; g.drawImage(foto, 0, 0); g.globalAlpha = 1; linee(); };
  const taglia = prova(async () => { const n = ++E.giro; $('#avanti').disabled = true; $('#stato').textContent = 'Ritaglio in corso.'; await new Promise(r => setTimeout(r, 30)); const m = await R.maschera(foto, E.tipo, p, E.z, E.toll); if (n !== E.giro || !cv.isConnected) return; E.m = m; $('#avanti').disabled = false; $('#stato').textContent = 'Sposta le linee rosse per i limiti. Passa il dito per correggere.'; disegna(); });
  const segna = () => $$('#tipi button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === E.tipo));
  $('#tipi').onclick = e => { const t = e.target.dataset.t; if (!t) return; E.tipo = t; E.z = R.zona(t, p, foto.height); segna(); disegna(); taglia(); };
  $('#gomme').onclick = e => { const k = e.target.dataset.g; if (!k) return; if (k === 'rifai') { E.z = R.zona(E.tipo, p, foto.height); return taglia(); } E.gomma = k; $$('#gomme [aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === k)); };
  if ($('#toll')) $('#toll').onchange = e => { E.toll = +e.target.value; taglia(); };
  const yDa = e => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(foto.height, (e.clientY - r.top) / r.height * foto.height)); };
  const sposta = (i, y) => { E.z[i] = i ? Math.max(E.z[0] + 20, y) : Math.min(E.z[1] - 20, y); linee(); };
  $$('.maniglia').forEach((m, i) => { m.onpointerdown = e => { m.setPointerCapture(e.pointerId); m.onpointermove = v => sposta(i, yDa(v)); }; m.onpointerup = m.onpointercancel = () => { if (m.onpointermove) { m.onpointermove = null; taglia(); } }; m.onkeydown = e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); sposta(i, E.z[i] + d * foto.height / 100); taglia(); } }; });
  const passa = e => { if (!E.m) return; const r = cv.getBoundingClientRect(), k = foto.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, q = E.m.getContext('2d'); q.globalCompositeOperation = E.gomma === 'via' ? 'destination-out' : 'source-over'; q.lineCap = 'round'; q.lineWidth = 22 * k; q.strokeStyle = '#000'; q.beginPath(); q.moveTo(...(E.u ?? [x, y])); q.lineTo(x + .1, y); q.stroke(); q.globalCompositeOperation = 'source-over'; E.u = [x, y]; disegna(); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); E.u = null; passa(e); cv.onpointermove = passa; }; cv.onpointerup = cv.onpointercancel = () => { cv.onpointermove = null; };
  $('#salta').onclick = prova(prossima);
  $('#avanti').onclick = prova(async () => { const r = E.m && await R.estrai(foto, E.m, E.tipo, p); if (!r) return avvisa('Non vedo nessun capo in questa zona. Sposta le linee o recupera con il dito.'); const modello = MODELLI[E.tipo][0]; scheda({ id: nid(), tipo: E.tipo, modello, colore: r.colore, tessuto: 'cotone', taglio: 'regolare', ...predefiniti(modello, 'cotone'), usi: [], img: r.img, pos: r.pos }, { nuovo: true, altro: () => editor(foto, p, titolo, { top: 'sotto', sotto: 'scarpe', vestito: 'scarpe', sopra: 'top' }[E.tipo] ?? 'top') }); });
  segna(); disegna(); await taglia();
}

// ---- scheda di un capo: dettagli e posizione sull'avatar
function scheda(orig, { nuovo, altro } = {}) {
  const c = { ...orig, pos: { ...orig.pos } }, op = (l, v) => l.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join(''), num = (l, v) => l.map((x, i) => { const n = l.length === 3 && l[0] === 'Casual' ? i + 1 : i; return `<option value="${n}" ${n === v ? 'selected' : ''}>${x}</option>`; }).join('');
  document.body.style.overflow = 'hidden'; const F = $('#foglio'); F.hidden = false; F.scrollTop = 0;
  F.innerHTML = `<div><h1>${nuovo ? 'Come ti sta' : esc(nome(c))}</h1><div class="prova">${figura([c], 'class="sel"')}</div><p class="tenue" style="margin-top:8px">Trascina il capo per spostarlo, usa due dita o i cursori per la misura.</p>
<div class="due"><label>Larghezza<input type="range" id="lw" min="20" max="320" value="${c.pos.w}"></label><label>Altezza<input type="range" id="lh" min="15" max="640" value="${c.pos.h}"></label>
<label>Capo<select id="modello">${op(MODELLI[c.tipo], c.modello)}</select></label><label>Colore<select id="colore">${op(Object.keys(COLORI), c.colore)}</select></label><label>Tessuto<select id="tessuto">${op(TESSUTI, c.tessuto)}</select></label><label>Taglio<select id="taglio">${op(TAGLI, c.taglio)}</select></label>
<label>Stile<select id="eleganza">${num(['Casual', 'Curato', 'Elegante'], c.eleganza)}</select></label><label>Calore<select id="caldo">${num(['Leggero', 'Medio', 'Pesante'], c.caldo)}</select></label></div><p></p>
<div class="riga">${nuovo ? '<button class="pieno lungo" id="ok">Salva capo</button><button class="chiaro" id="okaltro">Salva e prendi un altro capo da qui</button><button id="indietro">Rifai il ritaglio</button>' : '<button class="pieno lungo" id="ok">Salva</button><button class="chiaro" id="addosso">Metti addosso</button><button id="annulla">Chiudi</button><button class="rosso" id="elimina">Elimina capo</button>'}</div></div>`;
  const im = $('.sel', F), pos = () => { const b = adatta(c.pos, S.persona?.punti); im.style.left = b.x / 3 + '%'; im.style.top = b.y / 6.4 + '%'; im.style.width = b.w / 3 + '%'; im.style.height = b.h / 6.4 + '%'; };
  const scala = (w, h) => { w = Math.max(20, Math.min(320, w)); h = Math.max(15, Math.min(640, h)); c.pos.x += (c.pos.w - w) / 2; c.pos.y += (c.pos.h - h) / 2; c.pos.w = w; c.pos.h = h; pos(); };
  $('#lw').oninput = e => scala(+e.target.value, c.pos.h); $('#lh').oninput = e => scala(c.pos.w, +e.target.value);
  const dita = new Map(), area = $('.prova', F), dist = () => { const [a, b] = [...dita.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  area.onpointerdown = e => { area.setPointerCapture(e.pointerId); dita.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  area.onpointermove = e => { const d = dita.get(e.pointerId); if (!d) return; const k = 300 / $('.figura', area).clientWidth; if (dita.size === 1) { const q = adatta(c.pos, S.persona?.punti); c.pos.x += (e.clientX - d.x) * k / (S.persona ? q.w / c.pos.w : S.avatar.corpo); c.pos.y += (e.clientY - d.y) * k * c.pos.h / q.h; c.pos.x = Math.max(20 - c.pos.w, Math.min(280, c.pos.x)); c.pos.y = Math.max(20 - c.pos.h, Math.min(620, c.pos.y)); d.x = e.clientX; d.y = e.clientY; pos(); } else if (dita.size === 2) { const a = dist(); d.x = e.clientX; d.y = e.clientY; const r = dist() / Math.max(1, a); scala(c.pos.w * r, c.pos.h * r); $('#lw').value = c.pos.w; $('#lh').value = c.pos.h; } };
  area.onpointerup = area.onpointercancel = e => dita.delete(e.pointerId);
  const auto = () => { const p = predefiniti($('#modello').value, $('#tessuto').value); $('#eleganza').value = p.eleganza; $('#caldo').value = p.caldo; }; $('#modello').onchange = $('#tessuto').onchange = auto;
  const salva = async () => { for (const k of ['modello', 'colore', 'tessuto', 'taglio']) c[k] = $('#' + k).value; c.eleganza = +$('#eleganza').value; c.caldo = +$('#caldo').value; await db.metti('capi', c); const i = S.capi.findIndex(x => x.id === c.id); i < 0 ? S.capi.push(c) : S.capi[i] = c; nuova(); navigator.storage?.persist?.().catch(() => { }); };
  $('#ok').onclick = prova(async () => { await salva(); if (nuovo) await prossima(); else { chiudi(); mostra(); } });
  if (nuovo) { $('#okaltro').onclick = prova(async () => { await salva(); await altro(); }); $('#indietro').onclick = prova(altro); return; }
  $('#annulla').onclick = chiudi; $('#addosso').onclick = prova(async () => { await salva(); metti(c); chiudi(); S.vista = 'vestimi'; mostra(true); });
  $('#elimina').onclick = prova(async e => { if (!e.target.dataset.si) { e.target.dataset.si = 1; e.target.textContent = 'Tocca ancora per eliminare'; return; } await db.togli('capi', c.id); S.capi = S.capi.filter(x => x.id !== c.id); for (const k in S.addosso) if (S.addosso[k] === c.id) delete S.addosso[k]; pulisciBlocchi(); scorda(c.id); nuova(); chiudi(); mostra(); });
}

// ---- copia di sicurezza
const inTesto = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
function inBlob(d) { const m = /^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,(.+)$/s.exec(d); if (!m) throw new Error('Il file contiene immagini non valide.'); return new Blob([Uint8Array.from(atob(m[2]), x => x.charCodeAt(0))], { type: m[1] }); }
async function esporta() {
  const capi = await Promise.all(S.capi.map(async c => ({ ...c, img: await inTesto(c.img) })));
  const f = new File([JSON.stringify({ armadio: 1, capi, outfit: S.outfit, avatar: S.avatar, persona: S.persona && { ...S.persona, corpo: await inTesto(S.persona.corpo), testa: await inTesto(S.persona.testa) }, gusti: S.gusti, tendenze: S.tendenze })], `armadio-${oggi()}.json`, { type: 'application/json' });
  $('#foglio').hidden = false; $('#foglio').innerHTML = `<div><h1>La copia è pronta</h1><p>Contiene ${S.capi.length} capi e ${S.outfit.length} outfit. Scegli tu dove tenerla.</p><div class="riga"><button class="pieno" id="dai">Salva il file</button><button id="basta">Chiudi</button></div></div>`;
  $('#basta').onclick = chiudi; $('#dai').onclick = prova(async () => { if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') throw e; return; } } else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } chiudi(); });
}
async function ripristina(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { throw new Error('Questo file non è una copia di Armadio.'); } if (d.armadio !== 1 || !Array.isArray(d.capi)) throw new Error('Questo file non è una copia di Armadio.');
  const n = (v, a) => Number.isFinite(v) ? v : a;
  const capi = d.capi.filter(c => MODELLI[c.tipo]?.includes(c.modello) && c.colore in COLORI).map(c => ({ id: String(c.id), tipo: c.tipo, modello: c.modello, colore: c.colore, tessuto: TESSUTI.includes(c.tessuto) ? c.tessuto : 'altro', taglio: TAGLI.includes(c.taglio) ? c.taglio : 'regolare', eleganza: n(c.eleganza, 2), caldo: n(c.caldo, 1), esempio: !!c.esempio, usi: (c.usi ?? []).filter(u => /^\d{4}-\d\d-\d\d$/.test(u)), img: inBlob(c.img), pos: { x: n(c.pos?.x, 100), y: n(c.pos?.y, 130), w: n(c.pos?.w, 100), h: n(c.pos?.h, 150) } }));
  const outfit = (d.outfit ?? []).filter(o => Array.isArray(o.capi)).map(o => ({ id: String(o.id), nome: String(o.nome), capi: o.capi.map(String), creato: n(o.creato, 0) }));
  await db.mettiTutti('capi', capi); await db.mettiTutti('outfit', outfit);
  if (d.avatar) await db.scrivi('avatar', leggiAvatar(d.avatar)); if (Array.isArray(d.gusti)) await db.scrivi('gusti', d.gusti.filter(x => x in COLORI)); if (d.tendenze) await db.scrivi('tendenze', controllaTendenze(JSON.stringify(d.tendenze)));
  const P = d.persona, num = (o, ks) => { const x = Object.fromEntries(ks.map(k => [k, +o?.[k]])); if (!Object.values(x).every(Number.isFinite)) throw new Error('La tua foto nella copia non è valida.'); return x; };
  if (P) { await db.scrivi('persona', { corpo: inBlob(P.corpo), testa: inBlob(P.testa), box: num(P.box, ['x', 'y', 'w', 'h']), punti: num(P.punti, ['cx', 'sp', 'fi', 'ca', 'largo']) }); scordaMe(); }
  capi.forEach(c => scorda(c.id)); await carica(); nuova(); mostra(true); avvisa(`Ripristinati ${capi.length} capi.`);
}
const leggiAvatar = a => ({ pelle: PELLE[a?.pelle] ? a.pelle : 1, capelli: CAPELLI[a?.capelli] ? a.capelli : 1, taglio: a?.taglio in TAGLI_CAPELLI ? a.taglio : 'lunghi', corpo: Math.max(.85, Math.min(1.35, +a?.corpo || 1)) });

const scordaMe = () => { scorda('persona-corpo'); scorda('persona-testa'); };
async function usaFoto(f) {
  attesa('Ti ritaglio dalla foto'); await new Promise(r => setTimeout(r, 30));
  try { let foto; try { foto = await R.apriFoto(f, 1400); } catch { throw new Error('Questa foto non si apre.'); } const p = await R.creaPersona(foto); await db.scrivi('persona', p); scordaMe(); S.persona = p; } finally { chiudi(); }
  mostra(true); avvisa('Fatto. Ora i vestiti li metto addosso a te.');
}
const AZIONI = {
  foto: () => $('#foto').click(), fotomia: () => $('#fotomia').click(),
  async disegno() { await db.scrivi('persona', null); S.persona = null; scordaMe(); mostra(); }, importa: () => $('#copia').click(), esporta, vestimi: vesti,
  async esempi() { const l = esempi(); await db.mettiTutti('capi', l); S.capi.push(...l); nuova(); vesti(); },
  async viaesempi() { for (const c of S.capi.filter(c => c.esempio)) { await db.togli('capi', c.id); scorda(c.id); } S.capi = S.capi.filter(c => !c.esempio); S.addosso = {}; S.perche = ''; S.blocchi.clear(); nuova(); mostra(); },
  async salva() { const capi = indossati().map(c => c.id), k = [...capi].sort().join(); if (S.outfit.some(o => [...o.capi].sort().join() === k)) return avvisa('Questo outfit è già salvato.'); const o = { id: nid(), nome: S.testo.slice(0, 60) || maiu(S.occ), capi, creato: Date.now() }; await db.metti('outfit', o); S.outfit.push(o); avvisa('Outfit salvato.'); },
  async messo() { const d = oggi(); for (const c of indossati()) if (!c.usi.includes(d)) { c.usi = [...c.usi, d].slice(-60); await db.metti('capi', c); } nuova(); avvisa('Segnato. Per qualche giorno ti proporrò altro.'); },
  async copiarichiesta() { await navigator.clipboard.writeText(richiestaTendenze($('#extra').value.trim())); avvisa('Copiata. Incollala in Claude.'); },
  async impara() { const t = controllaTendenze($('#risposta').value); await db.scrivi('tendenze', t); S.tendenze = t; nuova(); mostra(true); avvisa(`Imparate ${t.ricette.length} idee nuove.`); },
  async ripristina() { await db.scrivi('tendenze', TENDENZE); S.tendenze = TENDENZE; nuova(); mostra(true); }
};
document.addEventListener('click', prova(async e => {
  const b = e.target.closest('button'); if (!b || b.closest('#foglio')) return; const d = b.dataset;
  if (d.v) { S.vista = d.v; mostra(true); }
  else if (d.a) await AZIONI[d.a]();
  else if (d.occ) { S.occ = d.occ; S.testo = ''; $('#testo').value = ''; nuova(); if (S.capi.length) vesti(); else mostra(); }
  else if (d.gira) { const l = S.capi.filter(c => c.tipo === d.gira), i = l.findIndex(c => c.id === S.addosso[d.gira]); metti(l[i < 0 ? (d.d > 0 ? 0 : l.length - 1) : (i + +d.d + l.length) % l.length]); mostra(); $(`[data-gira="${d.gira}"][data-d="${d.d}"]`)?.focus({ preventScroll: true }); }
  else if (d.blocca) { S.blocchi.has(d.blocca) ? S.blocchi.delete(d.blocca) : S.blocchi.add(d.blocca); nuova(); mostra(); }
  else if (d.via) { S.blocchi.delete(S.addosso[d.via]); delete S.addosso[d.via]; S.perche = ''; nuova(); mostra(); }
  else if (d.filtro) { S.filtro = d.filtro; mostra(); } else if (d.capo) scheda(capo(d.capo));
  else if (d.indossa) { indossa(S.outfit.find(o => o.id === d.indossa).capi.map(capo).filter(Boolean)); S.perche = ''; pulisciBlocchi(); S.vista = 'vestimi'; mostra(true); }
  else if (d.elimina) { await db.togli('outfit', d.elimina); S.outfit = S.outfit.filter(o => o.id !== d.elimina); mostra(); }
  else if (d.av) { S.avatar = { ...S.avatar, [d.av]: d.av === 'taglio' ? d.val : +d.val }; await db.scrivi('avatar', S.avatar); mostra(); }
  else if (d.gusto) { S.gusti = S.gusti.includes(d.gusto) ? S.gusti.filter(x => x !== d.gusto) : [...S.gusti, d.gusto]; await db.scrivi('gusti', S.gusti); nuova(); mostra(); }
}));
document.addEventListener('submit', prova(e => { e.preventDefault(); if (e.target.id === 'chiedi') { $('#testo').blur(); nuova(); if (S.capi.length) vesti(); else avvisa('Prima aggiungi qualche capo.'); } }));
document.addEventListener('input', e => { if (e.target.id === 'testo') { S.testo = e.target.value; nuova(); } });
document.addEventListener('change', prova(async e => {
  if (e.target.id === 'corpo') { S.avatar = { ...S.avatar, corpo: +e.target.value }; await db.scrivi('avatar', S.avatar); mostra(); }
  if (e.target.id === 'foto') { fila = [...e.target.files]; totale = fila.length; e.target.value = ''; if (totale) await prossima(); }
  if (e.target.id === 'fotomia') { const f = e.target.files[0]; e.target.value = ''; if (f) await usaFoto(f); }
  if (e.target.id === 'copia') { const f = e.target.files[0]; e.target.value = ''; if (f) await ripristina(f); }
}));
async function carica() { S.capi = await db.tutti('capi'); S.outfit = await db.tutti('outfit'); S.avatar = leggiAvatar(await db.leggi('avatar') ?? AVATAR); S.persona = await db.leggi('persona') ?? null; S.gusti = await db.leggi('gusti') ?? []; S.tendenze = await db.leggi('tendenze') ?? TENDENZE; }
carica().then(() => mostra(), e => { console.error(e); mostra(); avvisa('Non riesco a leggere i dati salvati.'); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.error(e));
