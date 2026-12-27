export default async function handler(req, res) {
  const key = process.env.SIGN_SPEAK_API_KEY;
  if (!key) return res.status(503).json({ error: 'API key not configured on server' });
  const id = String(req.query.id || '');
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return res.status(400).json({ error: 'bad job id' });
  const r = await fetch(`https://api.sign-speak.com/v1/sign/translations/${id}`, {
    headers: { Authorization: `Bearer ${key}` }
  });
  const data = await r.json().catch(() => ({}));
  return res.status(r.status).json(data);
}
