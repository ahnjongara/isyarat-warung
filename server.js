import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8080;
const API = 'https://api.sign-speak.com/v1';

function key() {
  if (process.env.SIGN_SPEAK_API_KEY) return process.env.SIGN_SPEAK_API_KEY.trim();
  try { return fs.readFileSync(path.join(root, 'api-key.txt'), 'utf8').trim(); } catch { return ''; }
}

async function api(pathname, options = {}) {
  const k = key();
  if (!k) throw Object.assign(new Error('API key not configured on server'), { status: 503 });
  const r = await fetch(API + pathname, {
    ...options,
    headers: { Authorization: `Bearer ${k}`, 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!r.ok) throw Object.assign(new Error(data?.error?.message || data?.message || `Sign-Speak API ${r.status}`), { status: r.status, data });
  return data;
}

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const json = (status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  try {
    if (url.pathname === '/health') return json(200, { ok: true, apiKeyConfigured: Boolean(key()) });
    if (url.pathname === '/api/translate' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) { body += chunk; if (body.length > 1e6) throw new Error('too large'); }
      const { videoUrl } = JSON.parse(body || '{}');
      if (!/^https:\/\//.test(videoUrl || '')) return json(400, { error: 'Provide a public https video URL' });
      const job = await api('/sign/translations', {
        method: 'POST',
        body: JSON.stringify({ model: 'iris.5.glance', input: { url: videoUrl }, sign_language: 'ase', language: 'en' })
      });
      return json(202, job);
    }
    if (url.pathname.startsWith('/api/job/') && req.method === 'GET') {
      const id = decodeURIComponent(url.pathname.slice('/api/job/'.length));
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return json(400, { error: 'bad job id' });
      return json(200, await api(`/sign/translations/${id}`));
    }
    const file = url.pathname === '/' ? 'public/index.html' : 'public' + url.pathname;
    const full = path.join(root, file);
    if (!full.startsWith(path.join(root, 'public')) || !fs.existsSync(full)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(full)] || 'text/plain' });
    res.end(fs.readFileSync(full));
  } catch (e) { json(e.status || 500, { error: e.message }); }
});
server.listen(PORT, () => console.log(`IsyaratWarung on ${PORT}`));
