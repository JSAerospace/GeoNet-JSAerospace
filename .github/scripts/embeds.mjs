// Genera m/<id>.html con las etiquetas Open Graph de cada misión
import { mkdir, rm, writeFile } from 'node:fs/promises';

const BASE = 'https://jsaerospace.github.io/GeoNet-JSAerospace/';
const DB = 'https://j-saerospace-default-rtdb.firebaseio.com/missions.json';

const res = await fetch(DB);
if (!res.ok) throw new Error('Firebase respondió ' + res.status);
const misiones = (await res.json()) || {};

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;').replace(/>/g, '&gt;');

function imagen(m) {
  const lista = Object.values(m.images || []);
  let p = lista[0] || m.image || 'assets/social/site-card.png';
  if (!p.startsWith('http') && !p.includes('/')) p = 'Imagenes/' + p;
  return new URL(p, BASE).href; // codifica los espacios
}

function fecha(m) {
  const f = String(m.date || '');
  if (!/^\d{4}-\d{2}-\d{2}/.test(f)) return f;
  const [a, mes, d] = f.slice(0, 10).split('-');
  if (m.net && m.netPrecision === 'year') return 'NET ' + a;
  if (m.net && m.netPrecision === 'month') return `NET ${mes}/${a}`;
  return (m.net ? 'NET ' : '') + `${d}/${mes}/${a}`;
}

await rm('m', { recursive: true, force: true }); // borra misiones eliminadas
await mkdir('m');

for (const [id, m] of Object.entries(misiones)) {
  const titulo = m.title || m.mission || m.name || 'Misión';
  const datos = [m.vehicle, fecha(m), m.location || m.site].filter(Boolean).join(' · ');
  const desc = [datos, m.description].filter(Boolean).join(' — ').slice(0, 250);
  const destino = '../mision.html?id=' + encodeURIComponent(id);

  await writeFile(`m/${id}.html`, `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${esc(titulo)} · J.S. Aerospace</title>
<meta property="og:site_name" content="J.S. Aerospace">
<meta property="og:type" content="website">
<meta property="og:url" content="${BASE}m/${id}.html">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(imagen(m))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#00f0ff">
<script>location.replace(${JSON.stringify(destino)});</script>
</head>
<body><a href="${destino}">Ver misión</a></body>
</html>
`);
}
console.log(Object.keys(misiones).length + ' páginas generadas');
