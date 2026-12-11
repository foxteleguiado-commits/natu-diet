// Checkout do site: valida o pedido, calcula o valor no servidor e cria o pagamento na gateway.
//
// O site espera uma destas respostas (status 200):
//   { orderId, amount, redirectUrl }                         -> leva o cliente para o checkout da gateway
//   { orderId, amount, pix: { qrCodeImage, copyPaste } }     -> mostra o QR Code / copia-e-cola na própria página
//
// Enquanto PAYMENT_PROVIDER não estiver definido nas variáveis de ambiente da Vercel, a rota
// responde 501 e o site oferece enviar o pedido montado pelo WhatsApp (nenhuma venda se perde).
//
// Variáveis de ambiente usadas:
//   PAYMENT_PROVIDER     nome da gateway; quando definido, createPayment() é chamado
//   SHIPPING_FEE         frete fixo em reais, usado só enquanto a SuperFrete não estiver configurada
//   SUPERFRETE_*         ver api/_superfrete.js: com elas, o frete escolhido é recotado aqui antes de cobrar
//   SITE_URL             ex.: https://natudietoriginal.com.br (para URLs de retorno/webhook)
//   KV_REST_API_URL / KV_REST_API_TOKEN   (já existentes) para guardar o pedido

const fallbackContent = require('../content.json');
const superfrete = require('./_superfrete');
const { rateLimit } = require('./_auth');

const PLANS = ['p30', 'p60'];
const METHODS = ['pix', 'card', 'boleto'];
const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const MAX_QTY = 5;

const clip = (s, max) => String(s == null ? '' : s).trim().slice(0, max);
const digits = (s) => String(s == null ? '' : s).replace(/\D/g, '');

function validCpf(c) {
  c = digits(c);
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (let t = 9; t < 11; t++) {
    let sum = 0;
    for (let i = 0; i < t; i++) sum += Number(c[i]) * (t + 1 - i);
    if (((10 * sum) % 11) % 10 !== Number(c[t])) return false;
  }
  return true;
}

// "129,99" -> 12999 (centavos)
function priceToCents(txt) {
  const n = parseFloat(String(txt || '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
}

async function loadContent() {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  if (!kvUrl || !kvToken) return fallbackContent;
  try {
    const r = await fetch(`${kvUrl}/get/site_content`, { headers: { Authorization: `Bearer ${kvToken}` } });
    const j = await r.json();
    return j && j.result ? JSON.parse(j.result) : fallbackContent;
  } catch (err) {
    return fallbackContent;
  }
}

async function saveOrder(order) {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  if (!kvUrl || !kvToken) return;
  try {
    await fetch(`${kvUrl}/hset/orders/${encodeURIComponent(order.id)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${kvToken}` },
      body: JSON.stringify(order),
    });
  } catch (err) {
    // O pedido ainda segue para a gateway mesmo se o registro falhar.
  }
}

// ---------------------------------------------------------------------------
// INTEGRAÇÃO DA GATEWAY: implemente aqui.
// Recebe o pedido já validado, com o valor calculado no servidor (order.amount em centavos).
// Deve devolver { redirectUrl } OU { pix: { qrCodeImage, copyPaste } }.
// Nunca receba número de cartão neste site: use o checkout hospedado da gateway
// (redirectUrl) ou o componente/tokenização oficial dela.
// ---------------------------------------------------------------------------
async function createPayment(order) {
  // Exemplo do formato do pedido:
  // order = {
  //   id, amount, currency: 'BRL', method: 'pix' | 'card' | 'boleto',
  //   items: [{ id: 'p60', title: '60 cápsulas', quantity: 1, unitPrice: 19999 }],
  //   shipping: 1890, shippingService: { id: '1', name: 'PAC', company: 'Correios', days: 6 },
  //   customer: { name, email, phone, cpf },
  //   address: { cep, street, number, complement, district, city, uf },
  //   returnUrl, webhookUrl
  // }
  throw new Error('createPayment ainda não implementado para ' + process.env.PAYMENT_PROVIDER);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!(await rateLimit(req, 'pedido', 10, 600))) {
    res.status(429).json({ error: 'Muitos pedidos seguidos. Aguarde alguns minutos ou finalize pelo WhatsApp.' });
    return;
  }

  const b = req.body || {};
  const plan = PLANS.includes(b.plan) ? b.plan : null;
  const method = METHODS.includes(b.method) ? b.method : null;
  const qty = parseInt(b.qty, 10);
  const c = b.customer || {};
  const a = b.address || {};

  const customer = {
    name: clip(c.name, 80),
    email: clip(c.email, 120).toLowerCase(),
    phone: digits(c.phone).slice(0, 11),
    cpf: digits(c.cpf).slice(0, 11),
  };
  const address = {
    cep: digits(a.cep).slice(0, 8),
    street: clip(a.street, 120),
    number: clip(a.number, 12),
    complement: clip(a.complement, 60),
    district: clip(a.district, 60),
    city: clip(a.city, 60),
    uf: clip(a.uf, 2).toUpperCase(),
  };

  const problems = [];
  if (!plan) problems.push('frasco');
  if (!method) problems.push('forma de pagamento');
  if (!(qty >= 1 && qty <= MAX_QTY)) problems.push('quantidade');
  if (customer.name.split(/\s+/).length < 2) problems.push('nome');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email)) problems.push('e-mail');
  if (!(customer.phone.length === 10 || customer.phone.length === 11)) problems.push('telefone');
  if (!validCpf(customer.cpf)) problems.push('CPF');
  if (address.cep.length !== 8) problems.push('CEP');
  if (!address.street || !address.number || !address.district || !address.city) problems.push('endereço');
  if (!UFS.includes(address.uf)) problems.push('UF');
  if (problems.length) {
    res.status(400).json({ error: 'Confira: ' + problems.join(', ') });
    return;
  }

  // Preço sempre vem do conteúdo do site (o mesmo que o painel admin edita), nunca do navegador.
  const content = await loadContent();
  const p = (content.pricing && content.pricing[plan]) || {};
  const unitPrice = priceToCents(p.price);
  if (!unitPrice) {
    res.status(500).json({ error: 'Preço do produto não configurado' });
    return;
  }
  // Frete: com a SuperFrete configurada, recota no servidor e usa o preço da opção escolhida.
  let shipping = 0;
  let shippingService = null;
  if (superfrete.isConfigured()) {
    const serviceId = String(b.shippingServiceId || '');
    if (!serviceId) {
      res.status(400).json({ error: 'Escolha uma forma de entrega' });
      return;
    }
    let options;
    try {
      options = await superfrete.quote({ cep: address.cep, plan, qty, insuranceCents: unitPrice * qty });
    } catch (err) {
      res.status(502).json({ error: 'Não foi possível confirmar o frete agora' });
      return;
    }
    const chosen = options.find((o) => o.id === serviceId);
    if (!chosen) {
      res.status(409).json({ error: 'A opção de entrega mudou. Escolha o frete de novo' });
      return;
    }
    shipping = chosen.price;
    shippingService = { id: chosen.id, name: chosen.name, company: chosen.company, days: chosen.days };
  } else {
    shipping = Math.max(0, Math.round((parseFloat(process.env.SHIPPING_FEE || '0') || 0) * 100));
  }
  const amount = unitPrice * qty + shipping;

  const id = 'ND' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  const site = (process.env.SITE_URL || '').replace(/\/$/, '');
  const order = {
    id,
    createdAt: new Date().toISOString(),
    status: 'created',
    amount,
    currency: 'BRL',
    method,
    items: [{ id: plan, title: clip(p.name, 60) || plan, quantity: qty, unitPrice }],
    shipping,
    shippingService,
    customer,
    address,
    returnUrl: site ? `${site}/?pedido=${id}` : '',
    webhookUrl: site ? `${site}/api/payment-webhook` : '',
  };

  await saveOrder(order);

  if (!process.env.PAYMENT_PROVIDER) {
    res.status(501).json({ error: 'payment_not_configured', orderId: id, amount });
    return;
  }

  try {
    const result = (await createPayment(order)) || {};
    await saveOrder(Object.assign({}, order, { status: 'pending_payment', gateway: process.env.PAYMENT_PROVIDER }));
    res.status(200).json({ orderId: id, amount, redirectUrl: result.redirectUrl, pix: result.pix });
  } catch (err) {
    await saveOrder(Object.assign({}, order, { status: 'gateway_error', error: String(err && err.message || err).slice(0, 300) }));
    res.status(502).json({ error: 'payment_error', orderId: id });
  }
};
