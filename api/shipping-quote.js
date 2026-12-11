// Opções de frete para o CEP do cliente (SuperFrete). Usada pelo checkout do site.
// POST { cep, plan: 'p30' | 'p60', qty }  ->  { options: [{ id, name, company, price, days }] }
// 501 { error: 'shipping_not_configured' } enquanto as variáveis da SuperFrete não estiverem definidas.

const { quote } = require('./_superfrete');
const { rateLimit } = require('./_auth');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!(await rateLimit(req, 'frete', 30, 60))) {
    res.status(429).json({ error: 'Muitas consultas seguidas. Aguarde um minuto e tente de novo.' });
    return;
  }
  const b = req.body || {};
  const cep = String(b.cep || '').replace(/\D/g, '');
  const plan = b.plan === 'p30' ? 'p30' : 'p60';
  const qty = Math.max(1, Math.min(5, parseInt(b.qty, 10) || 1));
  if (cep.length !== 8) {
    res.status(400).json({ error: 'CEP inválido' });
    return;
  }
  try {
    const options = await quote({ cep, plan, qty });
    if (!options.length) {
      res.status(422).json({ error: 'Nenhuma opção de entrega disponível para este CEP' });
      return;
    }
    res.status(200).json({ options });
  } catch (err) {
    if (err.code === 'not_configured') {
      res.status(501).json({ error: 'shipping_not_configured' });
      return;
    }
    res.status(502).json({ error: 'Não foi possível calcular o frete agora' });
  }
};
