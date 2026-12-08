const { google } = require('googleapis');
let cache = { t: 0, body: null };
const TTL = 30000;
const PRICE = /^\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)*$/;
const clean = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

async function fetchMenu() {
  const key = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  const auth = new google.auth.JWT(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, null, key,
    ['https://www.googleapis.com/auth/spreadsheets.readonly']);
  const sheets = google.sheets({ version: 'v4', auth });
  const name = process.env.GOOGLE_SHEET_NAME || 'Restaurant_Menu';
  const r = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID, range: `'${name}'!A2:J`
  });
  const items = (r.data.values || []).map((c, i) => {
    const price = clean(c[4], 40);
    const img = clean(c[5], 500);
    return {
      id: clean(c[0], 40) || 'row' + i,
      name: clean(c[1], 120),
      category: clean(c[2], 60),
      description: clean(c[3], 300),
      price: PRICE.test(price) ? price : '',
      image: /^https:\/\//i.test(img) ? img : '',
      type: /^non/i.test(clean(c[6])) ? 'Non-Veg' : 'Veg',
      bestseller: /^(true|yes|1)$/i.test(clean(c[8])),
      available: !/^(false|no|0)$/i.test(clean(c[7])),
      order: Number.isFinite(parseFloat(c[9])) ? parseFloat(c[9]) : 1e9 + i
    };
  }).filter(x => x.name && x.category && x.available)
    .sort((a, b) => a.order - b.order);
  return { items, updated: new Date().toISOString() };
}

module.exports = async (req, res) => {
  try {
    if (!cache.body || Date.now() - cache.t > TTL) {
      cache = { t: Date.now(), body: await fetchMenu() };
    }
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=30');
    res.status(200).json(cache.body);
  } catch (e) {
    console.error(e.message);
    if (cache.body) return res.status(200).json(cache.body);
    res.status(500).json({ error: 'Menu temporarily unavailable' });
  }
};
