async function kvGet(url, token, key) {
  const r = await fetch(`${url}/get/${key}`, { headers: { Authorization: `Bearer ${token}` } });
  const j = await r.json();
  return j && j.result ? j.result : null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  const fallback = require('../content.json');

  let siteContent = fallback;
  if (kvUrl && kvToken) {
    try {
      const rawSite = await kvGet(kvUrl, kvToken, 'site_content');
      if (rawSite) siteContent = JSON.parse(rawSite);
    } catch (err) {
      // keep bundled fallback for site content
    }
  }

  // Depoimentos foram retirados do site: nunca devolve dados de clientes, mesmo que existam no banco.
  const out = Object.assign({}, siteContent);
  delete out.testimonials;
  delete out.testimonialsSection;
  res.status(200).json(out);
};
