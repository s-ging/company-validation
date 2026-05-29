const { createToken } = require('./_auth');
const users = require('./users.json');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const user = users.find(
    u => u.username.toLowerCase() === username.toLowerCase()
      && u.password === password
      && u.enabled
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials or account disabled' });
  }

  const token = createToken(user.username, !!user.admin);
  res.json({ token, username: user.username, admin: !!user.admin });
};
