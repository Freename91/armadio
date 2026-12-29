// Ritaglio dei capi: tutto sul dispositivo. Nessuna foto viene inviata.
import { coloreDominante } from './engine.js';
let motori;
async function carica() {
  return motori ??= (async () => {
    const v = await import('./vendor/vision.mjs');
    const u = p => new URL(p, import.meta.url).href;
    const fs = { wasmLoaderPath: u('./vendor/vision_wasm_internal.js'), wasmBinaryPath: u('./vendor/vision_wasm_internal.wasm') };
    const seg = await v.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: u('./models/seg.tflite'), delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
    const posa = await v.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: u('./models/pose.task'), delegate: 'CPU' }, runningMode: 'IMAGE', numPoses: 1 });
    return { seg, posa };
  })().catch(e => { motori = null; throw e; });
}
export function tela(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
export async function apriFoto(file, max = 1100) {
  const url = URL.createObjectURL(file);
  try {
    const i = new Image(); i.src = url; await i.decode();
    const s = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = tela(i.naturalWidth * s, i.naturalHeight * s);
    c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}
// Punti del corpo in pixel, oppure null se non c'è una persona intera abbastanza visibile
export async function trovaPosa(foto) {
  const { posa } = await carica(), r = posa.detect(foto), l = r.landmarks?.[0]; if (!l) return null;
  const m = (a, b) => ({ x: (l[a].x + l[b].x) / 2 * foto.width, y: (l[a].y + l[b].y) / 2 * foto.height, v: Math.min(l[a].visibility ?? 1, l[b].visibility ?? 1), largo: Math.abs(l[a].x - l[b].x) * foto.width });
  const p = { spalle: m(11, 12), fianchi: m(23, 24), ginocchia: m(25, 26), caviglie: m(27, 28) };
  r.close?.();
  return p.spalle.v > .5 && p.fianchi.y > p.spalle.y + 10 ? p : null;
}
// Zona verticale proposta per ogni tipo di capo
export function zona(tipo, p, h) {
  if (!p) return [0, h];
  const t = p.fianchi.y - p.spalle.y, piedi = p.caviglie.v > .3 && p.caviglie.y > p.fianchi.y + t * .5 ? p.caviglie.y : h;
  const z = { top: [p.spalle.y - t * .45, p.fianchi.y - t * .02], sopra: [p.spalle.y - t * .45, Math.min(h, p.ginocchia.y)], sotto: [p.fianchi.y - t * .16, piedi + t * .04], vestito: [p.spalle.y - t * .45, piedi], scarpe: [piedi - t * .16, piedi + t * .5], borsa: [0, h] }[tipo];
  return z.map(v => Math.max(0, Math.min(h, v)));
}
// Segmenta più inquadrature (persona intera + zone ravvicinate) e le unisce: da sola, una zona senza volto confonde il modello.
// Torna, a misura ridotta, quanto ogni punto è: persona, capelli+viso, pelle.
async function livelli(foto, p, zone) {
  const { seg } = await carica(), W = foto.width, H = foto.height, T = p.fianchi.y - p.spalle.y, cx = (p.spalle.x + p.fianchi.x) / 2;
  const q = Math.min(1, 640 / Math.max(W, H)), w = Math.round(W * q), h = Math.round(H * q), out = { w, h, persona: new Float32Array(w * h), testa: new Float32Array(w * h), pelle: new Float32Array(w * h) };
  const intera = [p.spalle.y - T * 1.2, p.caviglie.v > .3 ? p.caviglie.y + T * .5 : H];
  for (const [i, [z0, z1]] of [intera, ...zone].entries()) {
    const a = Math.max(0, z0), b = Math.min(H, z1), hh = b - a, ww = Math.min(W, Math.max(hh, T * 2.6)), x0 = Math.max(0, Math.min(W - ww, cx - ww / 2)), z = tela(ww, hh); if (hh < 20) continue;
    z.getContext('2d').drawImage(foto, -x0, -a);
    const r = seg.segment(z), M = r.confidenceMasks, mw = M[0].width, mh = M[0].height, [sf, cap, pel, viso] = [0, 1, 2, 3].map(k => M[k].getAsFloat32Array().slice()); r.close();
    for (let y = Math.max(0, Math.floor(a * q)); y < Math.min(h, b * q); y++) for (let x = Math.max(0, Math.floor(x0 * q)); x < Math.min(w, (x0 + ww) * q); x++) {
      const u = Math.max(0, Math.min(mw - 1.001, ((x + .5) / q - x0) / ww * mw - .5)), v = Math.max(0, Math.min(mh - 1.001, ((y + .5) / q - a) / hh * mh - .5)), iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv, k = iv * mw + iu;
      const l = m => (m[k] * (1 - fu) + m[k + 1] * fu) * (1 - fv) + (m[k + mw] * (1 - fu) + m[k + mw + 1] * fu) * fv, n = y * w + x, per = 1 - l(sf);
      if (!i || per > out.persona[n]) { out.persona[n] = per; out.testa[n] = l(cap) + l(viso); out.pelle[n] = l(pel); }
    }
  }
  return out;
}
function daValori(foto, L, f, soglia = .35) {
  const t = tela(L.w, L.h), d = new ImageData(L.w, L.h); for (let i = 0; i < L.w * L.h; i++) d.data[i * 4 + 3] = Math.max(0, Math.min(1, (f(i) - soglia) / .3)) * 255;
  t.getContext('2d').putImageData(d, 0, 0); const m = tela(foto.width, foto.height); m.getContext('2d', { willReadFrequently: true }).drawImage(t, 0, 0, foto.width, foto.height); return m;
}
const memoria = new WeakMap();
async function mascheraPersona(foto, y0, y1, tipo, p) {
  const T = p.fianchi.y - p.spalle.y, fondo = p.caviglie.v > .3 ? p.caviglie.y + T * .5 : foto.height;
  if (!memoria.has(foto)) memoria.set(foto, await livelli(foto, p, [[p.spalle.y - T * .8, p.fianchi.y + T * .4], [p.fianchi.y - T * .4, fondo]]));
  const L = memoria.get(foto); return daValori(foto, L, i => L.persona[i] - L.testa[i] - L.pelle[i]);
}
// Per foto di un capo steso o appeso: toglie lo sfondo partendo dai bordi
export function mascheraSfondo(foto, toll = 38) {
  const { width: W, height: H } = foto, px = foto.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const via = new Uint8Array(W * H), coda = new Int32Array(W * H); let n = 0, q = 0; const T = toll * toll * 3, V = (toll * .45) ** 2 * 3;
  const bordo = []; for (let x = 0; x < W; x += 6) bordo.push(x, x + (H - 1) * W); for (let y = 0; y < H; y += 6) bordo.push(y * W, y * W + W - 1);
  const med = [0, 1, 2].map(k => bordo.map(i => px[i * 4 + k]).sort((a, b) => a - b)[bordo.length >> 1]);
  const df = (i, r, g, b) => (px[i * 4] - r) ** 2 + (px[i * 4 + 1] - g) ** 2 + (px[i * 4 + 2] - b) ** 2;
  const metti = i => { if (!via[i]) { via[i] = 1; coda[n++] = i; } };
  for (const i of bordo) if (df(i, ...med) < T) metti(i);
  while (q < n) {
    const i = coda[q++], x = i % W, r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
    for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !via[j] && df(j, r, g, b) < V && df(j, ...med) < T * 2.2) metti(j);
  }
  const m = tela(W, H), d = new ImageData(W, H); for (let i = 0; i < W * H; i++) d.data[i * 4 + 3] = via[i] ? 0 : 255;
  m.getContext('2d', { willReadFrequently: true }).putImageData(d, 0, 0); return m;
}
// tiene solo le macchie grandi (scarta polsini isolati, ombre, puntini)
function pulisci(m, tieni) {
  const s = Math.min(1, 260 / Math.max(m.width, m.height)), W = Math.round(m.width * s), H = Math.round(m.height * s), t = tela(W, H), g = t.getContext('2d', { willReadFrequently: true });
  g.drawImage(m, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), et = new Int32Array(W * H), aree = [0];
  for (let i = 0; i < W * H; i++) if (!et[i] && d.data[i * 4 + 3] > 90) {
    const id = aree.length, st = [i]; et[i] = id; let n = 0;
    while (st.length) { const k = st.pop(), x = k % W; n++; for (const j of [x ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (j >= 0 && j < W * H && !et[j] && d.data[j * 4 + 3] > 90) { et[j] = id; st.push(j); } }
    aree.push(n);
  }
  const mx = Math.max(...aree); if (!mx) return m;
  for (let i = 0; i < W * H; i++) d.data[i * 4 + 3] = et[i] && aree[et[i]] >= mx * tieni ? 255 : 0;
  g.putImageData(d, 0, 0); const o = tela(m.width, m.height), k = o.getContext('2d', { willReadFrequently: true });
  k.filter = 'none'; k.drawImage(t, 0, 0, o.width, o.height); k.globalCompositeOperation = 'source-in'; k.drawImage(m, 0, 0); return o;
}
export async function maschera(foto, tipo, p, [y0, y1], toll) {
  let m = p ? await mascheraPersona(foto, y0, y1, tipo, p) : mascheraSfondo(foto, toll);
  const g = m.getContext('2d'); g.clearRect(0, 0, m.width, y0); g.clearRect(0, y1, m.width, m.height - y1);
  return pulisci(m, tipo === 'scarpe' ? .25 : .06);
}
// Dove cade il capo sull'avatar (300x640)
const AV = { spY: 140, fiY: 290, caY: 572, spL: 66 };
export const RIQUADRI = { top: [82, 122, 136, 180], sopra: [70, 116, 160, 230], sotto: [100, 244, 100, 330], vestito: [88, 124, 124, 360], scarpe: [104, 572, 92, 42], borsa: [214, 300, 70, 80] };
export function posiziona(tipo, box, p) {
  if (p && tipo !== 'borsa') {
    const T = p.fianchi.y - p.spalle.y, G = p.caviglie.y - p.fianchi.y, gambe = p.caviglie.v > .4 && G > T * .8 && G < T * 3;
    const st = (AV.fiY - AV.spY) / T, sg = gambe ? (AV.caY - AV.fiY) / G : st, larg = Math.min(st * 1.25, Math.max(st * .8, AV.spL / Math.max(1, p.spalle.largo))), sx = (st + larg) / 2;
    const Y = y => y < p.fianchi.y ? AV.fiY + (y - p.fianchi.y) * st : AV.fiY + (y - p.fianchi.y) * sg, cx = tipo === 'scarpe' ? p.caviglie.x : tipo === 'top' || tipo === 'sopra' ? (p.spalle.x + p.fianchi.x) / 2 : p.fianchi.x;
    const y = Y(box.y); return { x: 150 + (box.x - cx) * sx, y, w: box.w * sx, h: Y(box.y + box.h) - y };
  }
  const [x, y, w, h] = RIQUADRI[tipo], s = Math.min(w * 1.15 / box.w, h * 1.1 / box.h); return { x: x + w / 2 - box.w * s / 2, y: tipo === 'scarpe' ? y + h - box.h * s : y, w: box.w * s, h: box.h * s };
}
export async function estrai(foto, m, tipo, p) {
  const { width: W, height: H } = foto, a = m.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 - x0 < 8 || y1 - y0 < 8) return null;
  const box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, c = tela(box.w, box.h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(m, -x0, -y0); g.globalCompositeOperation = 'source-in'; g.drawImage(foto, -x0, -y0);
  const colore = coloreDominante(g.getImageData(0, 0, box.w, box.h).data);
  const s = Math.min(1, 720 / Math.max(box.w, box.h)), f = tela(box.w * s, box.h * s); f.getContext('2d').drawImage(c, 0, 0, f.width, f.height);
  const img = await new Promise((ok, no) => f.toBlob(b => b ? ok(b) : no(new Error('Immagine non salvata')), 'image/png'));
  return { img, colore, pos: posiziona(tipo, box, p) };
}

// La persona intera al posto dell'avatar: ritaglio del corpo, livello testa+capelli e punti del corpo in coordinate 300x640
export async function creaPersona(foto) {
  const p = await trovaPosa(foto);
  if (!p) throw new Error('Non vedo una persona in piedi in questa foto. Prova di fronte, con buona luce.');
  const T = p.fianchi.y - p.spalle.y;
  if (p.caviglie.v < .4 || p.caviglie.y < p.fianchi.y + T * .8) throw new Error('Mi serve la figura intera, dalla testa ai piedi.');
  const W = foto.width, H = foto.height, L = await livelli(foto, p, [[p.spalle.y - T * .8, p.fianchi.y + T * .4], [p.fianchi.y - T * .4, p.caviglie.y + T * .5]]);
  const mc = daValori(foto, L, i => L.persona[i]), mt = daValori(foto, L, i => L.testa[i]), gt = mt.getContext('2d');
  gt.clearRect(0, p.fianchi.y, W, H);
  const corpo = pulisci(mc, .3), px = corpo.getContext('2d').getImageData(0, 0, W, H).data; let ax = W, ay = H, bx = -1, by = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 60) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
  if (by - ay < 80) throw new Error('Non riesco a separarti dallo sfondo. Prova davanti a una parete semplice.');
  const w = bx - ax + 1, h = by - ay + 1, k = 600 / h, X = x => 150 + (x - p.fianchi.x) * k, Y = y => 16 + (y - ay) * k;
  const dai = m => { const c = tela(w, h), g = c.getContext('2d'); g.drawImage(m, -ax, -ay); g.globalCompositeOperation = 'source-in'; g.drawImage(foto, -ax, -ay); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Immagine non salvata')), 'image/png')); };
  return { corpo: await dai(corpo), testa: await dai(pulisci(mt, .1)), box: { x: X(ax), y: 16, w: w * k, h: 600 }, punti: { cx: (X(p.spalle.x) + X(p.fianchi.x)) / 2, sp: Y(p.spalle.y), fi: Y(p.fianchi.y), ca: Y(p.caviglie.y), largo: p.spalle.largo * k } };
}
