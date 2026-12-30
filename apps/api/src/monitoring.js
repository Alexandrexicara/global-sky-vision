import express from 'express';
import * as satellite from 'satellite.js';

const router = express.Router();
const cache = new Map();
async function cached(key, ttlMs, loader) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await loader();
  cache.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}
async function getJson(url, timeout = 18000, headers = {}) {
  const response = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'GlobalSkyVision/1.0 (public data integration)', ...headers }, signal: AbortSignal.timeout(timeout) });
  if (!response.ok) {
    const error = new Error('UPSTREAM_ERROR');
    error.status = response.status;
    throw error;
  }
  return response.json();
}
const finite = n => Number.isFinite(Number(n));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const SOURCES = {
  satellites: { name: 'CelesTrak GP catalog', url: 'https://celestrak.org/NORAD/elements/gp.php', auth: 'none', type: 'public-orbital-elements' },
  asteroids: { name: 'NASA/JPL CNEOS NEO API', url: 'https://api.nasa.gov/neo/rest/v1/feed', auth: 'NASA_API_KEY optional; DEMO_KEY fallback', type: 'near-earth-object-close-approach-data' },
  earth: { name: 'NASA EONET', url: 'https://eonet.gsfc.nasa.gov/api/v3/events', auth: 'none', type: 'natural events affecting Earth' },
  solar: { name: 'NASA DONKI', url: 'https://api.nasa.gov/DONKI', auth: 'NASA_API_KEY recommended', type: 'space weather and solar activity' }
};
router.get('/status', (_req, res) => res.json({
  modules: [
    { id: 'satellites', ...SOURCES.satellites, status: 'public-catalog-ready', credentialsConfigured: true, dataMode: 'orbital-elements-and-calculated-position' },
    { id: 'asteroids', ...SOURCES.asteroids, status: 'public-api-ready', credentialsConfigured: Boolean(process.env.NASA_API_KEY), dataMode: 'close-approach-predictions' },
    { id: 'earth-events', ...SOURCES.earth, status: 'public-api-ready', credentialsConfigured: true, dataMode: 'natural-events-and-environmental-monitoring' },
    { id: 'solar-activity', ...SOURCES.solar, status: 'public-api-ready', credentialsConfigured: Boolean(process.env.NASA_API_KEY), dataMode: 'space-weather-events' },
    { id: 'earth-observation', name: 'Copernicus Data Space', status: 'catalog-ready', credentialsConfigured: false, dataMode: 'satellite-products-not-live-video' }
  ],
  disclaimer: 'Coverage, latency, accuracy and redistribution rights depend on each source. No source is represented as globally complete.'
}));

router.get('/satellites', async (req, res) => {
  const group = String(req.query.group || 'active').toLowerCase();
  const groups = new Set(['active', 'stations', 'weather', 'gps-ops', 'glo-ops', 'galileo', 'starlink', 'visual', 'last-30-days']);
  if (!groups.has(group)) return res.status(400).json({ error: 'UNSUPPORTED_CELESTRAK_GROUP' });
  const search = String(req.query.search || '').slice(0, 80).toLowerCase();
  const limit = clamp(Number.parseInt(req.query.limit, 10) || 100, 1, 500);
  try {
    const rows = await cached('tle:' + group, 5 * 60 * 1000, () => getJson('https://celestrak.org/NORAD/elements/gp.php?GROUP=' + encodeURIComponent(group) + '&FORMAT=json', 25000));
    const now = new Date();
    const items = rows.filter(x => !search || String(x.OBJECT_NAME || '').toLowerCase().includes(search) || String(x.NORAD_CAT_ID || '').includes(search)).slice(0, limit).map(x => {
      const satrec = satellite.twoline2satrec(x.TLE_LINE1, x.TLE_LINE2);
      const pv = satellite.propagate(satrec, now);
      let position = null;
      if (pv?.position && typeof pv.position !== 'boolean') {
        const gmst = satellite.gstime(now);
        const geo = satellite.eciToGeodetic(pv.position, gmst);
        position = { latitude: satellite.degreesLat(geo.latitude), longitude: satellite.degreesLong(geo.longitude), altitudeKm: geo.height };
      }
      return { name: x.OBJECT_NAME, noradId: x.NORAD_CAT_ID, internationalDesignator: x.OBJECT_ID, epoch: x.EPOCH, inclinationDeg: x.INCLINATION, periodMinutes: x.PERIOD, apogeeKm: x.APOGEE, perigeeKm: x.PERIGEE, position, source: 'CelesTrak GP/TLE', calculatedAt: now.toISOString(), dataType: 'calculated-position-from-orbital-elements' };
    });
    res.set('Cache-Control', 'public, max-age=120');
    res.json({ source: SOURCES.satellites, group, count: items.length, items, notice: 'Posição calculada a partir de elementos orbitais TLE/GP; não é telemetria direta do satélite. Precisão degrada conforme os elementos envelhecem.' });
  } catch (error) {
    res.status(502).json({ error: 'CELESTRAK_UNAVAILABLE', upstreamStatus: error.status || null });
  }
});

router.get('/asteroids', async (req, res) => {
  const start = String(req.query.start || new Date().toISOString().slice(0, 10));
  const end = String(req.query.end || start);
  const valid = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s));
  if (!valid(start) || !valid(end) || end < start || (Date.parse(end) - Date.parse(start)) / 86400000 > 7) return res.status(400).json({ error: 'INVALID_DATE_RANGE', message: 'Use datas válidas em intervalo máximo de sete dias.' });
  const key = process.env.NASA_API_KEY || 'DEMO_KEY';
  try {
    const data = await cached('neo:' + start + ':' + end + ':' + (key === 'DEMO_KEY' ? 'demo' : 'key'), 10 * 60 * 1000, () => getJson('https://api.nasa.gov/neo/rest/v1/feed?start_date=' + start + '&end_date=' + end + '&api_key=' + encodeURIComponent(key)));
    const items = Object.values(data.near_earth_objects || {}).flat().map(n => {
      const approach = (n.close_approach_data || []).map(a => ({ date: a.close_approach_date, timestamp: a.close_approach_date_full, relativeVelocityKph: Number(a.relative_velocity?.kilometers_per_hour), missDistanceKm: Number(a.miss_distance?.kilometers), orbitingBody: a.orbiting_body }));
      return { id: n.id, name: n.name, designation: n.designation, nasaJplUrl: n.nasa_jpl_url, absoluteMagnitude: n.absolute_magnitude_h, estimatedDiameterMeters: { min: n.estimated_diameter?.meters?.estimated_diameter_min, max: n.estimated_diameter?.meters?.estimated_diameter_max }, potentiallyHazardous: n.is_potentially_hazardous_asteroid, closeApproaches: approach, source: 'NASA/JPL CNEOS' };
    }).sort((a,b) => (a.closeApproaches[0]?.missDistanceKm || Infinity) - (b.closeApproaches[0]?.missDistanceKm || Infinity));
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ source: SOURCES.asteroids, count: items.length, items, keyMode: key === 'DEMO_KEY' ? 'NASA_DEMO_KEY_RATE_LIMITED' : 'NASA_API_KEY', notice: 'São previsões de aproximação orbital, não alertas de impacto. A classificação de potencialmente perigoso não significa risco de colisão.' });
  } catch (error) {
    res.status(502).json({ error: 'NASA_NEO_UNAVAILABLE', upstreamStatus: error.status || null, message: 'Confira NASA_API_KEY no Render ou tente novamente mais tarde.' });
  }
});

router.get('/earth-events', async (req, res) => {
  const days = clamp(Number.parseInt(req.query.days, 10) || 30, 1, 365);
  const category = String(req.query.category || '').slice(0, 80);
  try {
    const data = await cached('eonet:' + days + ':' + category, 10 * 60 * 1000, () => getJson('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=' + days + '&limit=500' + (category ? '&category=' + encodeURIComponent(category) : '')));
    const events = (data.events || []).map(e => ({ id: e.id, title: e.title, description: e.description, categories: e.categories, sources: e.sources, geometry: e.geometry?.slice(-1).map(g => ({ date: g.date, type: g.type, coordinates: g.coordinates })) }));
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ source: SOURCES.earth, count: events.length, events, categories: data.categories || [], notice: 'Eventos naturais e ambientais observados por fontes oficiais; horários e áreas dependem da atualização dos provedores.' });
  } catch (error) {
    res.status(502).json({ error: 'EARTH_EVENTS_UNAVAILABLE', upstreamStatus: error.status || null });
  }
});

router.get('/solar-activity', async (req, res) => {
  const start = String(req.query.start || new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10));
  const end = String(req.query.end || new Date().toISOString().slice(0, 10));
  const valid = s => /^\\d{4}-\\d{2}-\\d{2}$/.test(s) && Number.isFinite(Date.parse(s));
  if (!valid(start) || !valid(end) || end < start || (Date.parse(end) - Date.parse(start)) / 86400000 > 30) return res.status(400).json({ error: 'INVALID_DATE_RANGE', message: 'Use datas válidas em intervalo máximo de 30 dias.' });
  const key = process.env.NASA_API_KEY || 'DEMO_KEY';
  try {
    const [flares, cmes, gst] = await Promise.all([
      cached('donki-flr:' + start + ':' + end, 10 * 60 * 1000, () => getJson('https://api.nasa.gov/DONKI/FLR?startDate=' + start + '&endDate=' + end + '&api_key=' + encodeURIComponent(key))),
      cached('donki-cme:' + start + ':' + end, 10 * 60 * 1000, () => getJson('https://api.nasa.gov/DONKI/CME?startDate=' + start + '&endDate=' + end + '&api_key=' + encodeURIComponent(key))),
      cached('donki-gst:' + start + ':' + end, 10 * 60 * 1000, () => getJson('https://api.nasa.gov/DONKI/GST?startDate=' + start + '&endDate=' + end + '&api_key=' + encodeURIComponent(key)))
    ]);
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ source: SOURCES.solar, period: { start, end }, solarFlares: flares, coronalMassEjections: cmes, geomagneticStorms: gst, keyMode: key === 'DEMO_KEY' ? 'NASA_DEMO_KEY_RATE_LIMITED' : 'NASA_API_KEY', notice: 'Dados de clima espacial e atividade solar; não são previsões determinísticas de impacto local.' });
  } catch (error) {
    res.status(502).json({ error: 'SOLAR_ACTIVITY_UNAVAILABLE', upstreamStatus: error.status || null, message: 'Verifique NASA_API_KEY no Render ou tente novamente.' });
  }
});

export default router;
