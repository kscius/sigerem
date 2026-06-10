// One-off: fetch real INEGI municipio geometry for Puebla (state 21) and
// replace synthetic latitud/longitud with computed polygon centroids.
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FILE = join(__dirname, 'municipios-puebla.json');

const municipios = JSON.parse(readFileSync(FILE, 'utf8'));

// Area-weighted centroid of a single ring of [lon,lat] pairs.
function ringCentroid(ring) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[i + 1];
    const cross = x0 * y1 - x1 * y0;
    a += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  a *= 0.5;
  if (Math.abs(a) < 1e-12) {
    // Degenerate: fall back to vertex average.
    const avg = ring.reduce((acc, [x, y]) => [acc[0] + x, acc[1] + y], [0, 0]);
    return [avg[0] / ring.length, avg[1] / ring.length, 0];
  }
  return [cx / (6 * a), cy / (6 * a), Math.abs(a)];
}

function parseRing(raw) {
  return raw.map((p) => {
    if (Array.isArray(p)) return [Number(p[0]), Number(p[1])];
    const [lon, lat] = String(p).split(/\s+/).map(Number);
    return [lon, lat];
  });
}

// Pick the largest polygon's exterior ring as the representative centroid.
function centroidFromGeometry(geometry) {
  let best = null;
  const polys = geometry.type === 'MultiPolygon'
    ? geometry.coordinates
    : [geometry.coordinates];
  for (const poly of polys) {
    const exterior = parseRing(poly[0]);
    const [x, y, area] = ringCentroid(exterior);
    if (!best || area > best.area) best = { x, y, area };
  }
  return best;
}

async function fetchGeom(clave, attempt = 1) {
  const url = `https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgem/${clave}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const feature = json.features?.[0];
    if (!feature?.geometry) throw new Error('no geometry');
    return centroidFromGeometry(feature.geometry);
  } catch (err) {
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, 500 * attempt));
      return fetchGeom(clave, attempt + 1);
    }
    throw err;
  }
}

const CONCURRENCY = 6;
let idx = 0;
let ok = 0;
const failures = [];

async function worker() {
  while (idx < municipios.length) {
    const i = idx++;
    const m = municipios[i];
    try {
      const c = await fetchGeom(m.claveInegi);
      // Sanity: Puebla bbox roughly lat 17.8–20.9, lon -99.1 to -96.7
      if (c.y < 17 || c.y > 21.5 || c.x < -99.5 || c.x > -96) {
        throw new Error(`out of bbox: ${c.y},${c.x}`);
      }
      m.latitud = Number(c.y.toFixed(5));
      m.longitud = Number(c.x.toFixed(5));
      ok++;
    } catch (err) {
      failures.push(`${m.claveInegi} ${m.nombre}: ${err.message}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

writeFileSync(FILE, JSON.stringify(municipios, null, 2) + '\n', 'utf8');
console.log(`Updated ${ok}/${municipios.length} municipios.`);
if (failures.length) {
  console.log(`Failures (${failures.length}):`);
  failures.forEach((f) => console.log('  - ' + f));
}
