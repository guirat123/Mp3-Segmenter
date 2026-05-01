// Vercel serverless function: GET /api/health
export default function handler(_req, res) {
  res.json({ ok: true });
}
