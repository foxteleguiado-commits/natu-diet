const { requireAdmin } = require('./_auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { token } = req.body || {};

  if (!(await requireAdmin(req, res, token))) return;

  res.status(200).json({ ok: true });
};
