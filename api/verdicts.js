const { getAuth } = require('./_auth');
const { Redis } = require('@upstash/redis');

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

module.exports = async (req, res) => {
  const auth = getAuth(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    const data = await redis.hgetall('verdicts');
    return res.json(data || {});
  }

  if (req.method === 'POST') {
    const { comp_id, verdict, note } = req.body || {};
    if (!comp_id || !verdict) {
      return res.status(400).json({ error: 'comp_id and verdict required' });
    }
    if (!['active', 'inactive', 'review'].includes(verdict)) {
      return res.status(400).json({ error: 'Invalid verdict' });
    }

    await redis.hset('verdicts', {
      [String(comp_id)]: {
        verdict,
        note: (note || '').slice(0, 500),
        editor: auth.username,
        timestamp: new Date().toISOString(),
      },
    });

    return res.json({ ok: true });
  }

  res.status(405).end();
};
