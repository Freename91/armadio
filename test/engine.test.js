import test from 'node:test'; import assert from 'node:assert/strict';
import { capisci, creaOutfit, nomeColore, coloreDominante, armonia, controllaTendenze, giorniDa, COLORI, MODELLI } from '../public/engine.js';
import { TENDENZE } from '../public/tendenze.js'; import { esempi } from '../public/esempi.js';
const A = esempi(), base = { tendenze: TENDENZE, oggi: '2026-12-29' };
const crea = (testo, x = {}) => creaOutfit(A, { ...base, testo, ...x });
test('capisce la frase dell\'utente', () => {
  const r = capisci('Stasera cocktail bar elegante, vorrei una gonna. Mi piacciono beige e marrone, fa freddo');
  assert.equal(r.occasione, 'serata'); assert.equal(r.vuole[0].slot, 'sotto'); assert.deepEqual(r.colori.sort(), ['beige', 'marrone']); assert.equal(r.freddo, true);
});
test('negazioni', () => {
  const r = capisci('vado in ufficio, niente jeans e senza nero'); assert.equal(r.evita[0].modelli[0], 'jeans'); assert.deepEqual(r.evitaColori, ['nero']); assert.equal(r.vuole.length, 0);
  const s = capisci('niente jeans, voglio una gonna'); assert.equal(s.vuole.length, 1); assert.equal(s.evita.length, 1);
});
test('blu navy non diventa blu', () => assert.deepEqual(capisci('blu navy').colori, ['blu navy']));
test('gonna richiesta = gonna in ogni proposta', () => { const r = crea('cocktail bar, voglio una gonna'); assert.ok(r.proposte.length); for (const p of r.proposte) assert.ok(p.capi.some(c => c.modello.startsWith('gonna'))); });
test('beige e marrone portano toni caldi', () => { const c = crea('ufficio con gonna, mi piace il beige e il marrone').proposte[0].capi.map(c => c.colore); assert.ok(c.includes('beige') && c.includes('marrone'), c.join()); });
test('niente jeans in serata elegante', () => { for (const p of crea('teatro').proposte) assert.ok(!p.capi.some(c => c.modello === 'jeans')); });
test('capo bloccato resta', () => { for (const p of crea('ufficio', { bloccati: ['es5'] }).proposte) assert.ok(p.capi.some(c => c.id === 'es5')); });
test('capo che manca: lo dice', () => assert.match(crea('voglio un trench').note[0], /trench/));
test('proposte diverse e pezzi coerenti', () => {
  for (const o of ['ufficio', 'uscita', 'serata']) { const r = creaOutfit(A, { ...base, occasione: o }); assert.equal(r.proposte.length, 3, o); for (const p of r.proposte) { const t = p.capi.map(c => c.tipo); assert.equal(new Set(t).size, t.length); assert.ok(!(t.includes('vestito') && (t.includes('top') || t.includes('sotto')))); } }
});
test('armadio vuoto non si rompe', () => { const r = creaOutfit([], base); assert.equal(r.proposte.length, 0); assert.ok(r.note.length); });
test('un capo messo ieri pesa meno', () => { assert.equal(giorniDa(['2026-12-28'], '2026-12-29'), 1); const id = crea('ufficio').proposte[0].capi.map(c => c.id); const B = A.map(c => id.includes(c.id) ? { ...c, usi: ['2026-12-28'] } : c); assert.notDeepEqual(creaOutfit(B, { ...base, testo: 'ufficio' }).proposte[0].capi.map(c => c.id), id); });
test('colori', () => { for (const [n, c] of Object.entries(COLORI)) assert.equal(nomeColore(c), n); assert.equal(coloreDominante(new Uint8Array([190, 30, 40, 255, 192, 34, 40, 255, 0, 0, 0, 0])), 'rosso'); assert.ok(armonia('verde', 'rosso') < armonia('beige', 'marrone')); });
test('ricette di partenza valide', () => assert.equal(controllaTendenze('ecco: ' + JSON.stringify(TENDENZE) + ' ciao').ricette.length, TENDENZE.ricette.length));
test('tendenze scritte male', () => { assert.throws(() => controllaTendenze('boh')); assert.throws(() => controllaTendenze('{"nome":"x","ricette":[{"nome":"a","occasioni":["ufficio"],"pezzi":{"top":{"colori":["puffo"]}}}]}')); });
test('armadio grande veloce', () => { const G = Array.from({ length: 300 }, (_, i) => ({ ...A[i % 16], id: 'g' + i, colore: Object.keys(COLORI)[i % 26] })); const t = performance.now(); creaOutfit(G, { ...base, testo: 'ufficio' }); const d = performance.now() - t; console.log('300 capi', Math.round(d), 'ms'); assert.ok(d < 3000); });
test('non cita una ricetta che non rispetta', () => { for (const p of crea('pub').proposte) assert.ok(!p.perche.includes('pelle') || p.capi.some(c => c.modello === 'giacca di pelle')); });
test('al pub il primo outfit ha i jeans', () => assert.ok(crea('pub con gli amici').proposte[0].capi.some(c => c.modello === 'jeans')));

test('i capi seguono le proporzioni della persona', async () => {
  const { adatta } = await import('../public/avatar.js'), b = { x: 84, y: 140, w: 132, h: 150 };
  assert.deepEqual(adatta(b, null), b);
  const r = adatta(b, { cx: 160, sp: 120, fi: 300, ca: 560, largo: 80 }); assert.equal(r.y, 120); assert.equal(r.y + r.h, 300); assert.equal(r.x + r.w / 2, 160);
});
