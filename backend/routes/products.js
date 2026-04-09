const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
  const q = req.query.q ? `%${req.query.q}%` : null;
  const rows = q
    ? db.prepare(`SELECT * FROM products WHERE name LIKE ? OR hsn_sac LIKE ? ORDER BY name`).all(q,q)
    : db.prepare(`SELECT * FROM products ORDER BY name`).all();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

router.post('/', (req, res) => {
  const d = req.body;
  if (!d.name) return res.status(400).json({ error: 'Name is required' });
  const r = db.prepare(`INSERT INTO products (name,hsn_sac,rate,unit) VALUES (?,?,?,?)`).run(
    d.name, d.hsn_sac||'', parseFloat(d.rate)||0, d.unit||'Nos'
  );
  res.json({ success: true, id: r.lastInsertRowid });
});

router.put('/:id', (req, res) => {
  const d = req.body;
  db.prepare(`UPDATE products SET name=?,hsn_sac=?,rate=?,unit=? WHERE id=?`).run(
    d.name, d.hsn_sac||'', parseFloat(d.rate)||0, d.unit||'Nos', req.params.id
  );
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
