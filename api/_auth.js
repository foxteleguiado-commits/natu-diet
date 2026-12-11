// Senha do painel: comparação segura e bloqueio após muitas tentativas erradas.
// Depois de MAX_FAILS erros do mesmo IP, esse IP fica bloqueado por BLOCK_SECONDS.
const crypto = require('crypto');

const MAX_FAILS = 8;
const BLOCK_SECONDS = 15 * 60;

function clientIp(req) {
  const xff = req.headers['x-forwarded-for'] || '';
  return (Array.isArray(xff) ? xff[0] : xff).split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || 'desconhecido';
}

function sameSecret(a, b) {
  const x = crypto.createHash('sha256').update(String(a || '')).digest();
  const y = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(x, y);
}

async function kv(path) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  try {
    const r = await fetch(`${url}/${path}`, { headers: { Authorization: `Bearer ${token}` } });
    const j = await r.json();
    return j ? j.result : null;
  } catch (e) {
    return null;
  }
}

// Responde e devolve false quando a senha está errada ou o IP está bloqueado.
async function requireAdmin(req, res, token) {
  res.setHeader('Cache-Control', 'no-store');
  const expected = process.env.ADMIN_TOKEN;
  const key = 'auth_fail:' + encodeURIComponent(clientIp(req));
  const fails = Number(await kv(`get/${key}`)) || 0;
  if (fails >= MAX_FAILS) {
    res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' });
    return false;
  }
  if (!expected || !token || !sameSecret(token, expected)) {
    const n = Number(await kv(`incr/${key}`)) || 0;
    if (n === 1) await kv(`expire/${key}/${BLOCK_SECONDS}`);
    res.status(401).json({ error: 'Senha invalida' });
    return false;
  }
  if (fails) await kv(`del/${key}`);
  return true;
}

// Limite simples de pedidos por IP (protege contra robôs e abuso das rotas públicas).
// Devolve true quando ainda está dentro do limite.
async function rateLimit(req, name, limit, seconds) {
  const key = 'rl:' + name + ':' + encodeURIComponent(clientIp(req));
  const n = Number(await kv(`incr/${key}`)) || 0;
  if (n === 1) await kv(`expire/${key}/${seconds}`);
  return n === 0 || n <= limit;   // sem banco configurado, não bloqueia
}

module.exports = { requireAdmin, rateLimit, clientIp };
