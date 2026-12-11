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

  // Textos antigos com "Multi Ervas" trocados pela versão nova. Só troca o texto antigo exato:
  // qualquer texto que você escrever depois no painel aparece como você escreveu.
  const OLD_NOTE = 'Frasco lacrado com selo holográfico de autenticidade Multi Ervas.';
  const OLD_AUT = 'Todo frasco original possui selo holográfico Multi Ervas inviolável';
  if (out.hero && out.hero.note === OLD_NOTE) {
    out.hero = Object.assign({}, out.hero, { note: 'Frasco lacrado com selo holográfico de autenticidade.' });
  }
  if (typeof out.autenticidade === 'string' && out.autenticidade.indexOf(OLD_AUT) === 0) {
    out.autenticidade = out.autenticidade.replace(OLD_AUT, 'Todo frasco original possui selo holográfico inviolável');
  }
  delete out.testimonials;
  delete out.testimonialsSection;
  res.status(200).json(out);
};
