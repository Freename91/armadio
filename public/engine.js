// Il cervello: funzioni pure, niente DOM, niente rete.
export const COLORI = {
  nero: [28, 27, 29], bianco: [247, 247, 245], panna: [240, 230, 208], grigio: [135, 137, 140], argento: [192, 194, 198],
  beige: [212, 190, 158], cammello: [186, 138, 86], marrone: [116, 76, 48], cioccolato: [66, 41, 30],
  'blu navy': [28, 37, 66], blu: [58, 86, 136], azzurro: [156, 190, 220],
  'verde bottiglia': [20, 66, 50], oliva: [104, 104, 62], verde: [72, 142, 88],
  'giallo burro': [246, 226, 146], giallo: [238, 198, 40], ocra: [196, 140, 38], oro: [204, 168, 92], arancio: [224, 112, 44],
  rosso: [192, 34, 40], bordeaux: [98, 22, 38], rosa: [240, 184, 198], fucsia: [208, 44, 124], melanzana: [74, 36, 72], lilla: [186, 162, 210]
};
export const MODELLI = {
  top: ['t-shirt', 'camicia', 'maglia', 'dolcevita', 'canotta', 'corsetto', 'body', 'cardigan'],
  sotto: ['jeans', 'pantalone', 'gonna mini', 'gonna midi', 'gonna lunga', 'shorts', 'leggings'],
  vestito: ['vestito corto', 'vestito midi', 'vestito lungo', 'tuta intera'],
  sopra: ['blazer', 'cappotto', 'trench', 'giacca di pelle', 'giacca di jeans', 'piumino', 'cardigan pesante'],
  scarpe: ['sneakers', 'mocassini', 'ballerine', 'stivaletti', 'stivali alti', 'décolleté', 'sandali'],
  borsa: ['borsa', 'pochette', 'zaino']
};
export const NOMI_SLOT = { sopra: 'Giacca', top: 'Sopra', sotto: 'Sotto', vestito: 'Vestito', scarpe: 'Scarpe', borsa: 'Borsa' };
export const TESSUTI = ['cotone', 'lana', 'denim', 'pelle', 'velluto', 'raso', 'pizzo', 'paillettes', 'lino', 'tecnico', 'altro'];
export const TAGLI = ['aderente', 'regolare', 'over'];

// eleganza 1 = casual, 2 = curato, 3 = elegante; caldo 0 = leggero, 1 = medio, 2 = pesante
const ELEG = { 't-shirt': 1, camicia: 2, maglia: 2, dolcevita: 2, canotta: 1, corsetto: 3, body: 2, cardigan: 2, jeans: 1, pantalone: 2, 'gonna mini': 2, 'gonna midi': 2, 'gonna lunga': 3, shorts: 1, leggings: 1, 'vestito corto': 2, 'vestito midi': 2, 'vestito lungo': 3, 'tuta intera': 2, blazer: 2, cappotto: 2, trench: 2, 'giacca di pelle': 2, 'giacca di jeans': 1, piumino: 1, 'cardigan pesante': 1, sneakers: 1, mocassini: 2, ballerine: 2, stivaletti: 2, 'stivali alti': 2, décolleté: 3, sandali: 3, borsa: 2, pochette: 3, zaino: 1 };
const CALDO = { maglia: 2, dolcevita: 2, cardigan: 1, camicia: 1, cappotto: 2, piumino: 2, 'cardigan pesante': 2, blazer: 1, trench: 1, 'giacca di pelle': 1, 'giacca di jeans': 1, jeans: 1, pantalone: 1, 'gonna lunga': 1, 'gonna midi': 1, leggings: 1, 'stivali alti': 2, stivaletti: 2, mocassini: 1, sneakers: 1, décolleté: 1, ballerine: 1 };
export function predefiniti(modello, tessuto) {
  let e = ELEG[modello] ?? 2, c = CALDO[modello] ?? 0;
  if (['raso', 'pizzo', 'velluto', 'paillettes'].includes(tessuto)) e = 3;
  if (tessuto === 'lana' || tessuto === 'velluto') c = Math.max(c, 1);
  if (tessuto === 'lino') c = 0;
  return { eleganza: e, caldo: c };
}

function lab([r, g, b]) {
  const f = v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)], h = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = h((.4124 * R + .3576 * G + .1805 * B) / .95047), y = h(.2126 * R + .7152 * G + .0722 * B), z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const LAB = Object.entries(COLORI).map(([n, c]) => [n, lab(c)]);
export function nomeColore(rgb) {
  const l = lab(rgb); let best = 'nero', d = Infinity;
  for (const [n, m] of LAB) { const q = .6 * (l[0] - m[0]) ** 2 + (l[1] - m[1]) ** 2 + (l[2] - m[2]) ** 2; if (q < d) { d = q; best = n; } }
  return best;
}
// px = RGBA; torna il colore più presente tra i pixel visibili
export function coloreDominante(px) {
  const voti = {}; const passo = Math.max(4, Math.floor(px.length / 4 / 6000) * 4);
  for (let i = 0; i < px.length; i += passo) if (px[i + 3] > 200) { const n = nomeColore([px[i], px[i + 1], px[i + 2]]); voti[n] = (voti[n] || 0) + 1; }
  return Object.entries(voti).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'nero';
}

const NEUTRI = new Set(['nero', 'bianco', 'panna', 'grigio', 'argento', 'beige', 'cammello', 'marrone', 'cioccolato', 'blu navy', 'oro']);
const TERRA = new Set(['panna', 'beige', 'cammello', 'marrone', 'cioccolato', 'ocra', 'giallo burro', 'oliva', 'bordeaux']);
const FAMIGLIE = [['panna', 'beige', 'cammello', 'marrone', 'cioccolato'], ['blu navy', 'blu', 'azzurro'], ['verde bottiglia', 'oliva', 'verde'], ['bordeaux', 'rosso', 'rosa', 'fucsia'], ['melanzana', 'lilla'], ['bianco', 'grigio', 'argento', 'nero'], ['giallo burro', 'giallo', 'ocra', 'oro']];
const BUONE = ['melanzana|grigio', 'giallo burro|cioccolato', 'rosa|grigio', 'rosa|bordeaux', 'rosa|cioccolato', 'verde bottiglia|cammello', 'verde bottiglia|rosa', 'azzurro|cioccolato', 'bordeaux|blu', 'bordeaux|grigio', 'bordeaux|cammello', 'ocra|blu navy', 'melanzana|cammello', 'azzurro|cammello', 'rosso|rosa', 'verde bottiglia|nero', 'bordeaux|nero', 'lilla|grigio', 'melanzana|bordeaux', 'giallo burro|grigio', 'blu|panna', 'blu|cammello', 'verde bottiglia|bordeaux'];
const DURE = ['nero|blu navy', 'cioccolato|nero', 'rosso|fucsia', 'verde|rosso', 'arancio|fucsia', 'verde|fucsia', 'arancio|rosso', 'giallo|fucsia', 'giallo|verde', 'marrone|grigio'];
const coppia = (l, a, b) => l.includes(a + '|' + b) || l.includes(b + '|' + a);
const famiglia = c => FAMIGLIE.findIndex(f => f.includes(c));
export function armonia(a, b) {
  if (coppia(DURE, a, b)) return NEUTRI.has(a) && NEUTRI.has(b) ? .45 : .1;
  if (coppia(BUONE, a, b)) return 1;
  if (a === b) return NEUTRI.has(a) ? .85 : .7;
  if (famiglia(a) === famiglia(b)) return .9;
  if (TERRA.has(a) && TERRA.has(b)) return .9;
  if (NEUTRI.has(a) || NEUTRI.has(b)) return .75;
  return .3;
}

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
const LUOGHI = [
  [/colloquio|riunione|meeting/, 'ufficio', 2.4, 'un incontro di lavoro'], [/ufficio|lavoro|lavora|smart ?working/, 'ufficio', 2, "l'ufficio"],
  [/matrimonio|cerimonia|battesimo|laurea/, 'serata', 3, 'una cerimonia'], [/teatro|opera|gala/, 'serata', 2.8, 'il teatro'],
  [/cocktail|lounge|rooftop|speakeasy|hotel/, 'serata', 2.6, 'un cocktail bar'], [/ristorante|cena elegante|stellato/, 'serata', 2.6, 'un bel ristorante'],
  [/discoteca|ballare|club|festa|party/, 'uscita', 2.4, 'una serata a ballare'], [/serata|elegante|galante|appuntamento/, 'serata', 2.7, 'una serata elegante'],
  [/pub|birreria|birra|pizzeria|pizza|trattoria|concerto|stadio/, 'uscita', 1.3, 'un locale informale'], [/aperitivo|enoteca|vineria|cena|locale/, 'uscita', 2, 'un aperitivo o una cena'],
  [/brunch|colazione|cinema|shopping|giro|passeggiata|museo|mostra/, 'uscita', 1.6, 'un giro di giorno'], [/uscire|uscita|esco|amic[hi]/, 'uscita', 1.8, "un'uscita"]
];
const EL_OCC = { ufficio: 2, uscita: 1.9, serata: 2.8 };
const PAROLE_CAPI = [
  [/gonn[ae] mini|minigonn[ae]/, 'sotto', ['gonna mini']], [/gonn[ae] midi/, 'sotto', ['gonna midi']], [/gonn[ae] lung[ae]/, 'sotto', ['gonna lunga']], [/gonn[ae]/, 'sotto', ['gonna mini', 'gonna midi', 'gonna lunga']],
  [/jeans/, 'sotto', ['jeans']], [/pantalon[ei]/, 'sotto', ['pantalone']], [/leggings/, 'sotto', ['leggings']], [/vestit[oi](?! (bene|elegante|casual))|\babit[oi]\b|tubino/, 'vestito', null],
  [/blazer/, 'sopra', ['blazer']], [/cappott[oi]/, 'sopra', ['cappotto']], [/trench/, 'sopra', ['trench']], [/giacc[ah]e? (di|in) pelle|chiodo/, 'sopra', ['giacca di pelle']], [/piumin[oi]/, 'sopra', ['piumino']],
  [/dolcevita|lupetto/, 'top', ['dolcevita']], [/camici[ae]/, 'top', ['camicia']], [/magli(one|oni|a|e)\b/, 'top', ['maglia', 'dolcevita']], [/corsett[oi]/, 'top', ['corsetto']], [/t-?shirt|maglietta/, 'top', ['t-shirt']],
  [/sneakers|scarpe da ginnastica/, 'scarpe', ['sneakers']], [/stivali/, 'scarpe', ['stivali alti']], [/stivaletti|tronchetti/, 'scarpe', ['stivaletti']], [/tacc(o|hi)|decollete/, 'scarpe', ['décolleté', 'sandali']], [/mocassini/, 'scarpe', ['mocassini']], [/ballerine/, 'scarpe', ['ballerine']], [/sandali/, 'scarpe', ['sandali']]
];
const SIN_COL = { bordo: 'bordeaux', vinaccia: 'bordeaux', viola: 'melanzana', navy: 'blu navy', crema: 'panna', burro: 'giallo burro', cammell: 'cammello', nocciola: 'cammello', celeste: 'azzurro', nera: 'nero', nere: 'nero', neri: 'nero', bianca: 'bianco', bianche: 'bianco', bianchi: 'bianco', rossa: 'rosso', rosse: 'rosso', rossi: 'rosso', grigia: 'grigio', grigie: 'grigio', grigi: 'grigio', marroni: 'marrone', verdi: 'verde', gialla: 'giallo', blue: 'blu' };

export function capisci(testo = '') {
  const t = ' ' + norm(testo) + ' ', r = { occasione: null, eleganza: null, luogo: null, vuole: [], evita: [], colori: [], evitaColori: [], freddo: null };
  const negato = i => /\b(no|niente|senza|evita|evitare|non (voglio|mi va|metto|metterei)( (la|il|lo|i|le|gli|una|un))?)\s+(\S+\s+)?$/.test(t.slice(Math.max(0, i - 34), i).split(/[,.;]/).pop());
  for (const [re, o, e, l] of LUOGHI) if (re.test(t)) { r.occasione = o; r.eleganza = e; r.luogo = l; break; }
  if (/piu elegante|molto elegante/.test(t)) r.eleganza = 3;
  if (/casual|comod[oa]|sportiv[oa]|informale/.test(t)) r.eleganza = 1.2;
  let resto = t;
  for (const [re, slot, modelli] of PAROLE_CAPI) {
    const m = resto.match(re); if (!m) continue;
    (negato(m.index) ? r.evita : r.vuole).push({ slot, modelli });
    resto = resto.slice(0, m.index) + '#'.repeat(m[0].length) + resto.slice(m.index + m[0].length);
  }
  let c = t;
  const nomi = [...Object.keys(COLORI).map(n => [n, n]), ...Object.entries(SIN_COL)].sort((a, b) => b[0].length - a[0].length);
  for (const [k, n] of nomi) {
    const m = c.match(new RegExp('\\b' + k + (k === 'cammell' ? 'o?' : '\\b'))); if (!m) continue;
    const l = negato(m.index) ? r.evitaColori : r.colori; if (!l.includes(n)) l.push(n);
    c = c.slice(0, m.index) + '#'.repeat(m[0].length) + c.slice(m.index + m[0].length);
  }
  if (/fredd[oa]|gel[oi]|neve|nevica|inverno/.test(t)) r.freddo = true;
  if (/cald[oa]|estate|afa/.test(t)) r.freddo = false;
  return r;
}

const va = (capo, f) => capo.tipo === f.slot && (!f.modelli || f.modelli.includes(capo.modello));
function pezzoRicetta(capo, p) {
  let s = 0, n = 0;
  if (p.modelli) { n += 2; if (p.modelli.includes(capo.modello)) s += 2; }
  if (p.colori) { n += 2; if (p.colori.includes(capo.colore)) s += 2; else if (p.colori.some(c => famiglia(c) === famiglia(capo.colore))) s += 1; }
  if (p.tessuti) { n += 1; if (p.tessuti.includes(capo.tessuto)) s += 1; }
  return n ? s / n : .5;
}
export function somiglianza(capi, ric) {
  const slot = Object.keys(ric.pezzi); let s = 0;
  for (const k of slot) { const c = capi.find(x => x.tipo === k); if (c) s += pezzoRicetta(c, ric.pezzi[k]); }
  return s / slot.length;
}

function voto(capi, ctx) {
  let arm = 0, n = 0;
  for (let i = 0; i < capi.length; i++) for (let j = i + 1; j < capi.length; j++) { const v = armonia(capi[i].colore, capi[j].colore); arm += v < .2 ? v - .6 : v; n++; }
  arm = n ? arm / n : .7;
  const el = capi.reduce((s, c) => s + c.eleganza, 0) / capi.length;
  const sbalzo = Math.max(...capi.map(c => c.eleganza)) - Math.min(...capi.map(c => c.eleganza));
  let v = arm * 3 - Math.abs(el - ctx.eleganza) * (ctx.eleganza <= 1.6 ? 3 : 1.8) - (sbalzo > 1 ? .5 : 0);
  if (ctx.eleganza >= 2.5) v -= capi.filter(c => c.eleganza === 1).length * .9;
  const vivaci = new Set(capi.map(c => c.colore).filter(c => !NEUTRI.has(c) && c !== 'blu'));
  if (vivaci.size > 2) v -= (vivaci.size - 2) * .8; else if (vivaci.size === 1) v += .25;
  if (new Set(capi.map(c => c.colore)).size === 1 && capi.length > 2) v -= .3;
  const pari = capi.filter(c => c.taglio === 'over').length; if (pari > 1) v -= .5;
  let ricetta = null, sr = 0;
  for (const r of ctx.ricette) { const s = somiglianza(capi, r) * (r.occasioni.includes(ctx.occasione) ? 1 : .6); if (s > sr) { sr = s; ricetta = r; } }
  v += sr * 2.2;
  for (const c of capi) {
    if (ctx.colori.includes(c.colore)) v += 1.1;
    if (ctx.gusti.includes(c.colore)) v += .45;
    if (ctx.tendenza.includes(c.colore)) v += .12;
    if (ctx.freddo === true) v += (c.caldo - 1) * .45;
    if (ctx.freddo === false) v -= c.caldo * .5;
    const g = giorniDa(c.usi, ctx.oggi); if (g !== null && g < 7) v -= (7 - g) * .12;
  }
  if (ctx.freddo === true && !capi.some(c => c.tipo === 'sopra')) v -= .8;
  return { capi, voto: v, ricetta: sr >= .8 ? ricetta : null };
}
export function giorniDa(usi, oggi) {
  if (!usi?.length) return null;
  const g = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  return Math.max(0, Math.min(...usi.map(u => g(oggi) - g(u))));
}

// opzioni: {testo, occasione, bloccati:[id], gusti:[colori], tendenze, oggi:'AAAA-MM-GG', quanti}
export function creaOutfit(armadio, o = {}) {
  const q = capisci(o.testo), note = [], T = o.tendenze ?? { colori: [], ricette: [] };
  const occasione = q.occasione ?? o.occasione ?? 'uscita';
  const ctx = { ...q, occasione, eleganza: q.eleganza ?? EL_OCC[occasione], gusti: o.gusti ?? [], ricette: T.ricette, tendenza: T.colori, oggi: o.oggi };
  const bloc = armadio.filter(c => o.bloccati?.includes(c.id));
  let capi = armadio.filter(c => bloc.includes(c) || (!q.evita.some(f => va(c, f)) && !q.evitaColori.includes(c.colore)));
  const vuole = [];
  for (const f of q.vuole) {
    if (bloc.some(b => b.tipo === f.slot)) continue;
    if (capi.some(c => va(c, f))) vuole.push(f);
    else note.push(`Non ho trovato nell'armadio: ${f.modelli ? f.modelli.join(' o ') : 'vestito'}. Ti propongo un'alternativa.`);
  }
  const per = s => {
    const b = bloc.filter(c => c.tipo === s); if (b.length) return b.slice(0, 1);
    const f = vuole.filter(x => x.slot === s); return capi.filter(c => c.tipo === s && (!f.length || f.some(x => va(c, x))));
  };
  const serve = s => bloc.some(c => c.tipo === s) || vuole.some(f => f.slot === s);
  const dueP = serve('top') || serve('sotto'), abito = serve('vestito') && !bloc.some(c => c.tipo === 'top' || c.tipo === 'sotto');
  let basi = [];
  if (!abito) for (const a of per('top')) for (const b of per('sotto')) basi.push([a, b]);
  if (abito || !dueP) for (const v of per('vestito')) basi.push([v]);
  if (!basi.length) {
    const m = []; if (!per('top').length) m.push('un pezzo sopra'); if (!per('sotto').length) m.push('un pezzo sotto');
    return { proposte: [], note: [...note, `Per creare un outfit mi serve almeno ${m.join(' e ') || 'un sopra e un sotto'}, oppure un vestito.`], capito: q, occasione };
  }
  const top = (l, n) => l.map(c => voto(c, ctx)).sort((a, b) => b.voto - a.voto).slice(0, n);
  let fascio = top(basi, 160).map(x => x.capi);
  const aggiungi = (slot, facoltativo) => {
    const l = per(slot); if (!l.length) return; const obbl = serve(slot);
    fascio = top(fascio.flatMap(b => [...l.map(c => [...b, c]), ...(facoltativo && !obbl ? [b] : [])]), 160).map(x => x.capi);
  };
  aggiungi('scarpe', false); aggiungi('sopra', true); aggiungi('borsa', true);
  const tutti = top(fascio, 160), scelti = [], vis = o.escludi ?? [];
  const chiave = p => p.capi.map(c => c.id).sort().join();
  for (const p of tutti) {
    if (scelti.length >= (o.quanti ?? 3)) break;
    if (vis.includes(chiave(p))) continue;
    const base = c => ['top', 'sotto', 'vestito'].includes(c.tipo);
    if (scelti.some(s => s.capi.filter(base).every(c => p.capi.includes(c)))) continue;
    scelti.push(p);
  }
  if (!scelti.length && tutti.length) scelti.push(tutti[0]);
  if (!armadio.some(c => c.tipo === 'scarpe')) note.push('Aggiungi qualche paio di scarpe per completare gli outfit.');
  return { proposte: scelti.map(p => ({ ...p, chiave: chiave(p), perche: spiega(p, ctx) })), note, capito: q, occasione };
}

function spiega({ capi, ricetta }, ctx) {
  const f = [], col = [...new Set(capi.map(c => c.colore))];
  const viv = col.filter(c => !NEUTRI.has(c) && c !== 'blu');
  if (ricetta) f.push(`Segue l'idea "${ricetta.nome}". ${ricetta.perche}`);
  else if (col.length === 1) f.push(`Tutto in ${col[0]}: a fare la differenza sono i tessuti e le forme.`);
  else if (viv.length === 1) f.push(`Base neutra e un solo colore protagonista: ${viv[0]}.`);
  else if (!viv.length) f.push(`Tutto su toni neutri: ${col.join(', ')}.`);
  else f.push(`Gioca su ${viv.join(' e ')}.`);
  const el = capi.reduce((s, c) => s + c.eleganza, 0) / capi.length;
  if (ctx.luogo) {
    if (Math.abs(el - ctx.eleganza) <= .5) f.push(`Tono giusto per ${ctx.luogo}.`);
    else f.push(el < ctx.eleganza ? `Per ${ctx.luogo} ci vorrebbe qualcosa di più elegante, ma è il meglio con questi capi.` : `È un po' più elegante di quanto serva per ${ctx.luogo}.`);
  }
  const chiesti = col.filter(c => ctx.colori.includes(c)); if (chiesti.length) f.push(`C'è il ${chiesti.join(' e il ')} che volevi.`);
  if (ctx.freddo && !capi.some(c => c.tipo === 'sopra')) f.push('Fa freddo: aggiungi un cappotto.');
  return f.join(' ');
}

export function controllaTendenze(testo) {
  const a = testo.indexOf('{'), b = testo.lastIndexOf('}'); let d;
  try { d = JSON.parse(testo.slice(a, b + 1)); } catch { throw new Error('Non riesco a leggere il testo. Incolla la risposta intera, dalla prima { all\'ultima }.'); }
  if (typeof d.nome !== 'string' || !Array.isArray(d.ricette)) throw new Error('Mancano il nome o le ricette.');
  const stringhe = l => Array.isArray(l) ? l.filter(x => typeof x === 'string') : [];
  const ricette = [];
  for (const r of d.ricette.slice(0, 60)) {
    if (!r || typeof r.nome !== 'string' || typeof r.pezzi !== 'object' || !r.pezzi) continue;
    const pezzi = {};
    for (const s of Object.keys(MODELLI)) {
      const p = r.pezzi[s]; if (!p || typeof p !== 'object') continue; const x = {};
      const m = stringhe(p.modelli).filter(v => MODELLI[s].includes(v)), c = stringhe(p.colori).filter(v => v in COLORI), t = stringhe(p.tessuti).filter(v => TESSUTI.includes(v));
      if (m.length) x.modelli = m; if (c.length) x.colori = c; if (t.length) x.tessuti = t;
      if (Object.keys(x).length) pezzi[s] = x;
    }
    const occasioni = stringhe(r.occasioni).filter(v => v in EL_OCC);
    if (Object.keys(pezzi).length >= 2 && occasioni.length) ricette.push({ nome: r.nome.slice(0, 60), occasioni, pezzi, perche: String(r.perche ?? '').slice(0, 240) });
  }
  if (!ricette.length) throw new Error('Nessuna ricetta utilizzabile nel testo.');
  return { nome: d.nome.slice(0, 80), colori: stringhe(d.colori).filter(c => c in COLORI), ricette };
}
export function richiestaTendenze(extra = '') {
  return `Cerca sul web le tendenze moda donna della stagione attuale in Italia${extra ? `, tenendo conto di questo: ${extra}` : ''}. Se ho allegato immagini di ispirazione, ricavane lo stile. Crea 12 ricette di outfit studiate e non banali, per ufficio, uscita e serata elegante.
Rispondi SOLO con un JSON così:
{"nome":"stagione e anno","colori":["..."],"ricette":[{"nome":"...","occasioni":["ufficio"],"pezzi":{"top":{"modelli":["..."],"colori":["..."],"tessuti":["..."]},"sotto":{},"sopra":{},"scarpe":{}},"perche":"una frase"}]}
Occasioni: ufficio, uscita, serata.
Pezzi e modelli ammessi: ${Object.entries(MODELLI).map(([k, v]) => `${k} (${v.join(', ')})`).join('; ')}.
Colori ammessi: ${Object.keys(COLORI).join(', ')}.
Tessuti ammessi: ${TESSUTI.join(', ')}.
Usa "vestito" al posto di "top" e "sotto" quando serve. "tessuti" è facoltativo.`;
}
