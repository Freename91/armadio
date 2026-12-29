export const PELLE = ['#f6d9c6', '#eec1a2', '#d99f78', '#b97a52', '#8a5636', '#5b3724'];
export const CAPELLI = ['#1d1717', '#3d2519', '#6d4128', '#a86b3a', '#d9b36c', '#a23a20', '#9a9695'];
export const TAGLI_CAPELLI = { lunghi: 'Lunghi', caschetto: 'Caschetto', corti: 'Corti', raccolti: 'Raccolti' };
export const AVATAR = { pelle: 1, capelli: 1, taglio: 'lunghi', corpo: 1 };
const scuro = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export function corpo(a) {
  const p = PELLE[a.pelle] ?? PELLE[1], o = scuro(p, .86);
  return `<svg viewBox="0 0 300 640" aria-hidden="true"><ellipse cx="150" cy="616" rx="76" ry="9" fill="#3a2118" opacity=".16"/><g transform="translate(150 0) scale(${a.corpo} 1) translate(-150 0)">
<g fill="none" stroke="${p}" stroke-linecap="round" stroke-linejoin="round"><path d="M111 146Q97 186 95 222Q90 262 83 306" stroke-width="19"/><path d="M189 146Q203 186 205 222Q210 262 217 306" stroke-width="19"/></g>
<path d="M76 302Q70 322 78 334Q88 336 91 304ZM224 302Q230 322 222 334Q212 336 209 304Z" fill="${p}"/>
<path d="M139 92V116Q136 124 114 129Q100 134 103 152Q112 178 117 206Q120 222 114 246Q106 276 109 306Q112 370 122 420Q116 470 126 528L128 580Q116 594 118 604Q134 610 146 602L145 528Q150 470 146 424L150 318L154 424Q150 470 155 528L154 602Q166 610 182 604Q184 594 172 580L174 528Q184 470 178 420Q188 370 191 306Q194 276 186 246Q180 222 183 206Q188 178 197 152Q200 134 186 129Q164 124 161 116V92Z" fill="${p}"/>
<path d="M139 104Q150 116 161 104V113Q150 124 139 113Z" fill="${o}"/>
<path d="M122 132Q124 152 116 170Q120 200 117 206Q120 222 114 246Q107 272 109 296Q136 306 149 334H151Q164 306 191 296Q193 272 186 246Q180 222 183 206Q180 200 184 170Q176 152 178 132H172Q170 152 150 156Q130 152 128 132Z" fill="${scuro(p, .72)}"/></g></svg>`;
}
export function testa(a) {
  const p = PELLE[a.pelle] ?? PELLE[1], c = CAPELLI[a.capelli] ?? CAPELLI[1], o = scuro(p, .7);
  const dietro = { lunghi: 'M116 62Q114 22 150 20Q186 22 184 62Q184 100 194 142Q180 152 166 144V80H134V144Q120 152 106 142Q116 100 116 62Z', caschetto: 'M114 62Q112 22 150 20Q188 22 186 62Q190 88 184 104Q174 108 164 100H136Q126 108 116 104Q110 88 114 62Z', corti: 'M120 62Q116 22 150 20Q184 22 180 62Q180 74 174 80H126Q120 74 120 62Z', raccolti: 'M134 18Q134 2 150 2Q166 2 166 18Q184 28 180 62Q180 74 174 80H126Q120 74 120 62Q116 28 134 18Z' }[a.taglio];
  return `<svg viewBox="0 0 300 640" aria-hidden="true"><path d="${dietro}" fill="${c}"/><path d="M140 86H160V108Q150 116 140 108Z" fill="${p}"/><path d="M124 58Q124 28 150 28Q176 28 176 58Q176 80 162 93Q150 102 138 93Q124 80 124 58Z" fill="${p}"/>
<path d="M123 62Q122 40 142 36Q152 46 178 60Q180 24 150 22Q118 24 123 62Z" fill="${c}"/>
<g fill="none" stroke="#2b1a14" stroke-width="2" stroke-linecap="round"><path d="M134 64Q139 68 144 64M156 64Q161 68 166 64"/><path d="M133 55Q139 52 144 54M156 54Q161 52 167 55" stroke-width="1.6"/></g><path d="M150 66V75L147 76" fill="none" stroke="${o}" stroke-width="1.4" stroke-linecap="round"/><path d="M142 83Q147 80 150 82Q153 80 158 83Q150 90 142 83Z" fill="#b0444a"/></svg>`;
}

// Porta un riquadro dalle misure dell'avatar standard a quelle della persona fotografata
export function adatta(b, p) {
  if (!p) return b;
  const Y = y => y < 290 ? p.fi + (y - 290) * (p.fi - p.sp) / 150 : p.fi + (y - 290) * (p.ca - p.fi) / 282;
  const st = (p.fi - p.sp) / 150, k = Math.max(st * .8, Math.min(st * 1.3, p.largo / 66)), y = Y(b.y);
  return { x: p.cx + (b.x - 150) * k, y, w: b.w * k, h: Y(b.y + b.h) - y };
}
