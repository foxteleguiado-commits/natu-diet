// Cotação de frete na SuperFrete (https://superfrete.readme.io).
// Arquivo com "_" no início: a Vercel não publica como rota, é só um módulo compartilhado
// por api/shipping-quote.js (mostra as opções ao cliente) e api/checkout.js (recalcula o
// frete escolhido no servidor antes de cobrar).
//
// Variáveis de ambiente (Vercel → Settings → Environment Variables):
//   SUPERFRETE_TOKEN        token da API (SuperFrete → Integrações). Obrigatório.
//   SUPERFRETE_ORIGIN_CEP   CEP de onde os pedidos saem. Obrigatório.
//   SUPERFRETE_USER_AGENT   ex.: "Natu Diet site (seuemail@dominio.com)". A SuperFrete pede um contato técnico.
//   SUPERFRETE_BASE_URL     padrão https://api.superfrete.com  (sandbox: https://sandbox.superfrete.com)
//   SUPERFRETE_SERVICES     padrão "1,2,17" (PAC, SEDEX, Mini Envios)
//   SHIPPING_EXTRA          valor em reais somado a cada opção (embalagem, margem). Padrão 0.

// >>> AJUSTE com as medidas reais da caixa já embalada (cm e kg). <<<
// Valores de exemplo para um frasco pequeno; a cotação fica errada se não forem os reais.
const PACKAGE = {
  base: { height: 8, width: 11, length: 16 }, // caixa para 1 frasco (mínimo dos Correios: 2 x 11 x 16 cm)
  extraHeightPerBottle: 6,                    // cm a mais na altura por frasco adicional
  weightPerBottle: { p30: 0.12, p60: 0.18 },  // kg por frasco, já com embalagem
};

function isConfigured() {
  return !!(process.env.SUPERFRETE_TOKEN && process.env.SUPERFRETE_ORIGIN_CEP);
}

function buildPackage(plan, qty) {
  const w = PACKAGE.weightPerBottle[plan] || PACKAGE.weightPerBottle.p60;
  return {
    height: PACKAGE.base.height + PACKAGE.extraHeightPerBottle * (qty - 1),
    width: PACKAGE.base.width,
    length: PACKAGE.base.length,
    weight: Math.round(w * qty * 1000) / 1000,
  };
}

const toCents = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v || '').replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
};

// Devolve [{ id, name, company, price (centavos), days }] ordenado do mais barato.
async function quote({ cep, plan, qty, insuranceCents }) {
  if (!isConfigured()) {
    const e = new Error('shipping_not_configured');
    e.code = 'not_configured';
    throw e;
  }
  const base = (process.env.SUPERFRETE_BASE_URL || 'https://api.superfrete.com').replace(/\/$/, '');
  const extra = Math.max(0, toCents(process.env.SHIPPING_EXTRA || '0') || 0);
  const body = {
    from: { postal_code: String(process.env.SUPERFRETE_ORIGIN_CEP).replace(/\D/g, '') },
    to: { postal_code: String(cep).replace(/\D/g, '') },
    services: process.env.SUPERFRETE_SERVICES || '1,2,17',
    options: {
      own_hand: false,
      receipt: false,
      insurance_value: insuranceCents ? insuranceCents / 100 : 0,
      use_insurance_value: false,
    },
    package: buildPackage(plan, qty),
  };

  const r = await fetch(`${base}/api/v0/calculator`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.SUPERFRETE_TOKEN}`,
      'User-Agent': process.env.SUPERFRETE_USER_AGENT || 'Natu Diet site',
      accept: 'application/json',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(data)) {
    const e = new Error('superfrete_error ' + r.status + ' ' + JSON.stringify(data).slice(0, 200));
    e.code = 'provider_error';
    throw e;
  }

  return data
    .filter((s) => s && !s.has_error && !s.error)
    .map((s) => {
      const price = toCents(s.price);
      const days = parseInt(s.delivery_time || (s.delivery_range && s.delivery_range.max), 10);
      return {
        id: String(s.id),
        name: String(s.name || ''),
        company: String((s.company && s.company.name) || ''),
        price: Number.isFinite(price) ? price + extra : NaN,
        days: Number.isFinite(days) ? days : null,
      };
    })
    .filter((s) => Number.isFinite(s.price) && s.price > 0)
    .sort((a, b) => a.price - b.price);
}

module.exports = { quote, isConfigured, buildPackage };
