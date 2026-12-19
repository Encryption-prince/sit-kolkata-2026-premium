const normalize = value => value.trim().toLowerCase().replace(/\s+/g, ' ');

export default function search(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const query = normalize(new URL(req.url, 'http://localhost').searchParams.get('name') || '');
  if (query.length < 2) return res.end('[]');
  try {
    const roster = JSON.parse(process.env.CERTIFICATE_ROSTER);
    const matches = roster.filter(row => normalize(row.name).includes(query))
      .map(({ name, organization }) => ({ name, organization }));
    res.end(JSON.stringify(matches));
  } catch {
    res.statusCode = 503;
    res.end('[]');
  }
}
