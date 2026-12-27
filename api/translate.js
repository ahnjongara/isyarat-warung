export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.SIGN_SPEAK_API_KEY;
  if (!key) return res.status(503).json({ error: 'API key not configured on server' });
  const { videoUrl } = req.body || {};
  if (!/^https:\/\//.test(videoUrl || '')) return res.status(400).json({ error: 'Provide a public https video URL' });
  const r = await fetch('https://api.sign-speak.com/v1/sign/translations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'iris.5.glance', input: { url: videoUrl }, sign_language: 'ase', language: 'en' })
  });
  const data = await r.json().catch(() => ({}));
  return res.status(r.ok ? 202 : r.status).json(data);
}
