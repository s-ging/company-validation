const { getAuth } = require('./_auth');
const fs = require('fs');
const path = require('path');

let _cache = null;

function loadFromDisk() {
  if (_cache) return _cache;
  const raw = fs.readFileSync(path.join(__dirname, '..', 'companies.csv'), 'utf8');
  _cache = parseCSV(raw);
  return _cache;
}

module.exports = async (req, res) => {
  const auth = getAuth(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'GET') return res.status(405).end();

  try {
    return res.json(loadFromDisk());
  } catch (e) {
    return res.status(500).json({ error: 'Could not load companies.csv' });
  }
};

function parseCSV(text) {
  const lines = text.split('\n').filter(l => l.trim());
  if (!lines.length) return { headers: [], rows: [] };

  function parseLine(line) {
    const result = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { inQ = !inQ; }
      else if (ch === ',' && !inQ) { result.push(cur.trim()); cur = ''; }
      else { cur += ch; }
    }
    result.push(cur.trim());
    return result;
  }

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(l => parseLine(l)).filter(r => r.length > 1);
  return { headers, rows };
}
