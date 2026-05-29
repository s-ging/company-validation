const crypto = require('crypto');

const SECRET = process.env.TOKEN_SECRET || 'dev-secret-change-in-prod';

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex').slice(0, 32);
}

function createToken(username, isAdmin) {
  const exp = Date.now() + 10 * 60 * 60 * 1000; // 10 hours
  const payload = `${username}:${exp}:${isAdmin ? '1' : '0'}`;
  const sig = sign(payload);
  return Buffer.from(`${payload}:${sig}`).toString('base64');
}

function verifyToken(token) {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length < 4) return null;
    const sig = parts.pop();
    const payload = parts.join(':');
    const [username, exp, adminFlag] = parts;
    if (!username || !exp) return null;
    if (Date.now() > parseInt(exp, 10)) return null;
    const expected = sign(payload);
    if (sig.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    return { username, admin: adminFlag === '1' };
  } catch {
    return null;
  }
}

function getAuth(req) {
  const auth = req.headers['authorization'] || '';
  if (!auth.startsWith('Bearer ')) return null;
  return verifyToken(auth.slice(7));
}

module.exports = { createToken, verifyToken, getAuth };
