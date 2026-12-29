// Capi disegnati per provare l'app senza foto. Coordinate dell'avatar: 300x640.
import { COLORI, predefiniti } from './engine.js';
const F = {
  maglia: 'M124 124Q150 142 176 124L196 134Q206 150 212 190L224 292L204 296L188 208L184 300Q150 308 116 300L112 208L96 296L76 292L88 190Q94 150 104 134Z',
  dolcevita: 'M136 104H164L168 124L196 134Q206 150 212 190L224 292L204 296L188 208L182 296Q150 302 118 296L112 208L96 296L76 292L88 190Q94 150 104 134L132 124Z',
  corsetto: 'M112 160Q132 148 150 164Q168 148 188 160L180 220L184 284L150 296L116 284L120 220Z',
  camicia: 'M130 118L150 144L170 118L198 134Q208 150 214 190L226 294L204 298L190 208L188 316Q150 322 112 316L110 208L96 298L74 294L86 190Q92 150 102 134Z',
  jeans: 'M119 252H181L190 300L180 566H153L150 330L147 566H120L110 300Z',
  pantalone: 'M120 240H180L191 300L190 582H154L150 330L146 582H110L109 300Z',
  'gonna midi': 'M121 244H179L190 296L208 474Q150 490 92 474L110 296Z',
  'gonna mini': 'M121 244H179L190 296L196 366Q150 376 104 366L110 296Z',
  'vestito midi': 'M124 128L132 128L134 158Q150 166 166 158L168 128L176 128L186 168L178 220L190 296L200 486Q150 500 100 486L110 296L122 220L114 168Z',
  blazer: 'M128 118L148 246L142 326L106 322L108 206L96 302L70 298L84 186Q88 146 102 132ZM172 118L152 246L158 326L194 322L192 206L204 302L230 298L216 186Q212 146 198 132Z',
  cappotto: 'M128 116L146 250L142 486L94 482L104 206L96 306L68 302L82 186Q88 144 101 130ZM172 116L154 250L158 486L206 482L196 206L204 306L232 302L218 186Q212 144 199 130Z',
  mocassini: 'M124 580H147V600Q134 610 116 604ZM176 580H153V600Q166 610 184 604Z',
  'stivali alti': 'M118 436H147L146 602Q132 612 112 606L124 570ZM182 436H153L154 602Q168 612 188 606L176 570Z',
  décolleté: 'M122 586Q134 600 146 584L147 606H138L116 610ZM178 586Q166 600 154 584L153 606H162L184 610Z'
};
const L = [['maglia', 'top', 'giallo burro', 'lana'], ['dolcevita', 'top', 'melanzana', 'lana'], ['corsetto', 'top', 'nero', 'raso'], ['camicia', 'top', 'bianco', 'cotone'], ['maglia', 'top', 'beige', 'lana'],
  ['jeans', 'sotto', 'blu', 'denim'], ['pantalone', 'sotto', 'grigio', 'lana'], ['gonna midi', 'sotto', 'cioccolato', 'raso'], ['gonna mini', 'sotto', 'nero', 'pelle'], ['vestito midi', 'vestito', 'nero', 'raso'],
  ['blazer', 'sopra', 'verde bottiglia', 'velluto'], ['blazer', 'sopra', 'grigio', 'lana'], ['cappotto', 'sopra', 'cammello', 'lana'], ['mocassini', 'scarpe', 'bordeaux', 'pelle'], ['stivali alti', 'scarpe', 'marrone', 'pelle'], ['décolleté', 'scarpe', 'nero', 'pelle']];
const BOX = { top: [70, 100, 160, 230], sotto: [84, 232, 132, 360], vestito: [84, 120, 132, 386], sopra: [62, 108, 176, 386], scarpe: [104, 428, 92, 188] };
export function esempi() {
  return L.map(([modello, tipo, colore, tessuto], i) => {
    const c = COLORI[colore], sc = c.map(v => Math.round(v * .78)), [x, y, w, h] = tipo === 'scarpe' && modello !== 'stivali alti' ? [104, 572, 92, 44] : modello === 'blazer' ? [62, 108, 176, 226] : BOX[tipo];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * 3}" height="${h * 3}"><path d="${F[modello]}" fill="rgb(${c})" stroke="rgb(${sc})" stroke-width="2" stroke-linejoin="round"/></svg>`;
    return { id: 'es' + i, esempio: true, modello, tipo, colore, tessuto, taglio: 'regolare', ...predefiniti(modello, tessuto), usi: [], img: new Blob([svg], { type: 'image/svg+xml' }), pos: { x, y, w, h } };
  });
}
