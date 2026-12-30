import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const STAC = 'https://stac.dataspace.copernicus.eu/v1';
const LCO_PORTAL = 'https://observe.lco.global';

const LCO_API = 'https://observe.lco.global/api';
function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '');
  if (!token || !process.env.JWT_SECRET) return res.status(401).json({ error: 'AUTH_REQUIRED' });
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    if (user.role !== 'admin') return res.status(403).json({ error: 'ADMIN_REQUIRED' });
    req.localUser = user;
    next();
  } catch {
    return res.status(401).json({ error: 'INVALID_TOKEN' });
  }
}
async function lcoRequest(path, options = {}) {
  if (!process.env.LCO_API_TOKEN) {
    const error = new Error('LCO_PARTNER_ACCESS_REQUIRED');
    error.status = 424;
    throw error;
  }
  const response = await fetch(LCO_API + path, {
    ...options,
    headers: {
      accept: 'application/json',
      authorization: 'Token ' + process.env.LCO_API_TOKEN,
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(options.headers || {})
    },
    signal: AbortSignal.timeout(20000)
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: 'Provider returned a non-JSON response.' }; }
  if (!response.ok) {
    const error = new Error('LCO_UPSTREAM_ERROR');
    error.status = response.status;
    error.providerResponse = data;
    throw error;
  }
  return data;
}
function lcoError(res, error) {
  if (error.message === 'LCO_PARTNER_ACCESS_REQUIRED') return res.status(424).json({ error: error.message, message: 'O token oficial da LCO ainda não foi fornecido. Crie uma conta, obtenha o token no perfil do Observation Portal e cadastre LCO_API_TOKEN no Render.' });
  if (error.message === 'LCO_UPSTREAM_ERROR') return res.status(502).json({ error: error.message, providerStatus: error.status, providerResponse: error.providerResponse });
  return res.status(502).json({ error: 'LCO_UNAVAILABLE', message: 'A API da LCO não respondeu. Tente novamente.' });
}

const PARTNERS = [
  { id: 'lco', name: 'Las Cumbres Observatory', category: 'robotic-telescope-network', status: process.env.LCO_API_TOKEN ? 'credentials-configured-needs-validation' : 'awaiting-partner-access', access: 'proposal-and-allocated-observing-time', contact: 'science-support@lco.global', commercialContact: 'image_use@lco.global', portal: LCO_PORTAL, docs: 'https://developers.lco.global/' },
  { id: 'slooh', name: 'Slooh', category: 'remote-telescope-network', status: 'partner-application-required', contact: 'marketing@slooh.com', portal: 'https://slooh.com/partner-application', docs: 'https://slooh.com/partner-application' },
  { id: 'itelescope', name: 'iTelescope', category: 'remote-telescope-network', status: 'commercial-api-terms-to-confirm', contact: 'support@itelescope.net', portal: 'https://www.itelescope.net/', docs: 'https://www.itelescope.net/legal' }
];

router.get('/status', (_req, res) => {
  res.json({
    integrations: [
      { id: 'copernicus-stac', name: 'Copernicus Data Space STAC', status: 'public-catalog-ready', endpoint: STAC, authForCatalogSearch: 'not-required-for-public-catalog-search', credentialsConfigured: false, capabilities: ['collections', 'search-metadata'], notIncluded: ['satellite-control', 'guaranteed-live-video'] },
      { id: 'lco', name: 'Las Cumbres Observatory', status: process.env.LCO_API_TOKEN ? 'credentials-present-validation-required' : 'awaiting-user-partner-approval', credentialsConfigured: Boolean(process.env.LCO_API_TOKEN), portal: LCO_PORTAL },
      { id: 'slooh', name: 'Slooh', status: 'partner-application-required', portal: 'https://slooh.com/partner-application' },
      { id: 'itelescope', name: 'iTelescope', status: 'commercial-api-terms-to-confirm', portal: 'https://www.itelescope.net/' }
    ],
    safety: { telescopeControlEnabled: false, reason: 'No partner has granted control authorization and no local safety interlocks have been commissioned.' }
  });
});

router.get('/partners', (_req, res) => {
  res.json({ partners: PARTNERS.map(({ id, name, category, status, access, contact, commercialContact, portal, docs }) => ({ id, name, category, status, access, contact, commercialContact, portal, docs })) });
});


router.get('/lco/profile', requireAdmin, async (_req, res) => {
  try {
    const data = await lcoRequest('/profile/');
    res.json({ provider: 'Las Cumbres Observatory', profile: data });
  } catch (error) { lcoError(res, error); }
});
router.get('/lco/proposals', requireAdmin, async (_req, res) => {
  try {
    const data = await lcoRequest('/proposals/');
    res.json({ provider: 'Las Cumbres Observatory', ...data });
  } catch (error) { lcoError(res, error); }
});
router.get('/lco/requestgroups', requireAdmin, async (req, res) => {
  const params = new URLSearchParams();
  for (const key of ['state', 'proposal', 'target', 'limit', 'offset', 'created_after', 'created_before']) {
    const value = req.query[key];
    if (value !== undefined) params.set(key, String(value).slice(0, 120));
  }
  try {
    const data = await lcoRequest('/requestgroups/?' + params.toString());
    res.json({ provider: 'Las Cumbres Observatory', ...data });
  } catch (error) { lcoError(res, error); }
});
router.post('/lco/requestgroups/validate', requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.proposal || !Array.isArray(body.requests) || !body.requests.length) return res.status(400).json({ error: 'INVALID_REQUEST_GROUP', message: 'Informe name, proposal e ao menos uma request.' });
  try {
    const data = await lcoRequest('/requestgroups/validate/', { method: 'POST', body: JSON.stringify(body) });
    res.json({ provider: 'Las Cumbres Observatory', validation: data });
  } catch (error) { lcoError(res, error); }
});
router.post('/lco/requestgroups', requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.proposal || !Array.isArray(body.requests) || !body.requests.length || !['NORMAL', 'RAPID_RESPONSE', 'TIME_CRITICAL'].includes(body.observation_type) || !['SINGLE', 'MANY'].includes(body.operator)) return res.status(400).json({ error: 'INVALID_REQUEST_GROUP', message: 'Informe name, proposal, observation_type, operator e requests válidos.' });
  try {
    const data = await lcoRequest('/requestgroups/', { method: 'POST', body: JSON.stringify(body) });
    res.status(201).json({ provider: 'Las Cumbres Observatory', requestGroup: data, notice: 'A solicitação foi enviada à LCO; isso não garante horário de execução. Consulte o status do request group.' });
  } catch (error) { lcoError(res, error); }
});
router.post('/lco/requestgroups/:id/cancel', requireAdmin, async (req, res) => {
  if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ error: 'INVALID_REQUEST_GROUP_ID' });
  try {
    const data = await lcoRequest('/requestgroups/' + req.params.id + '/cancel/', { method: 'POST' });
    res.json({ provider: 'Las Cumbres Observatory', requestGroup: data });
  } catch (error) { lcoError(res, error); }
});

router.get('/copernicus/collections', async (_req, res) => {
  try {
    const response = await fetch(STAC + '/collections', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) return res.status(502).json({ error: 'COPERNICUS_UPSTREAM_ERROR', upstreamStatus: response.status });
    const data = await response.json();
    res.set('Cache-Control', 'public, max-age=900');
    res.json({ source: 'Copernicus Data Space Ecosystem STAC', endpoint: STAC, collections: (data.collections || []).map(c => ({ id: c.id, title: c.title, description: c.description, license: c.license, extent: c.extent, links: c.links?.filter(l => ['about', 'license', 'describedby'].includes(l.rel)) || [] })) });
  } catch (error) {
    res.status(502).json({ error: 'COPERNICUS_UNAVAILABLE', message: 'O catálogo Copernicus não respondeu. Tente novamente mais tarde.' });
  }
});

router.post('/copernicus/search', async (req, res) => {
  const { collection = 'sentinel-2-l2a', bbox, datetime, limit = 10 } = req.body || {};
  const allowedCollections = new Set(['sentinel-2-l2a', 'sentinel-2-l1c', 'sentinel-1-grd', 'sentinel-3-olci-l1b', 'sentinel-3-olci-l2']);
  if (!allowedCollections.has(collection)) return res.status(400).json({ error: 'UNSUPPORTED_COLLECTION' });
  if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite) || bbox[0] < -180 || bbox[2] > 180 || bbox[1] < -90 || bbox[3] > 90 || bbox[0] >= bbox[2] || bbox[1] >= bbox[3]) return res.status(400).json({ error: 'INVALID_BBOX', message: 'bbox deve ser [longitude_min, latitude_min, longitude_max, latitude_max].' });
  if (datetime && (typeof datetime !== 'string' || !/^\d{4}-\d{2}-\d{2}(T[^/]+Z)?\/\d{4}-\d{2}-\d{2}(T[^/]+Z)?$/.test(datetime))) return res.status(400).json({ error: 'INVALID_DATETIME_RANGE' });
  const safeLimit = Math.min(20, Math.max(1, Number.parseInt(limit, 10) || 10));
  try {
    const response = await fetch(STAC + '/search', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/geo+json, application/json' }, body: JSON.stringify({ collections: [collection], bbox, ...(datetime ? { datetime } : {}), limit: safeLimit }), signal: AbortSignal.timeout(20000) });
    if (!response.ok) return res.status(502).json({ error: 'COPERNICUS_UPSTREAM_ERROR', upstreamStatus: response.status });
    const data = await response.json();
    const items = (data.features || []).map(f => ({ id: f.id, collection: f.collection, datetime: f.properties?.datetime, platform: f.properties?.platform, instrument: f.properties?.instruments, cloudCover: f.properties?.['eo:cloud_cover'], bbox: f.bbox, geometry: f.geometry, assets: Object.fromEntries(Object.entries(f.assets || {}).map(([k, v]) => [k, { title: v.title, type: v.type, href: v.href, roles: v.roles }])) }));
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ source: 'Copernicus Data Space Ecosystem STAC', collection, count: items.length, items, next: data.links?.find(l => l.rel === 'next')?.href || null, notice: 'Produtos de observação da Terra; não são vídeo ao vivo nem controle de satélites. Verifique licenças e atribuição antes de redistribuir ou comercializar.' });
  } catch {
    res.status(502).json({ error: 'COPERNICUS_UNAVAILABLE', message: 'A busca no catálogo Copernicus falhou. Tente novamente mais tarde.' });
  }
});

export default router;
