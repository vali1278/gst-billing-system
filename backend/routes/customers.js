const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET all customers (with optional search)
router.get('/', (req, res) => {
  const q = req.query.q ? `%${req.query.q}%` : null;
  const rows = q
    ? db.prepare(`SELECT * FROM customers WHERE name LIKE ? OR company_name LIKE ? OR phone LIKE ? OR gstin LIKE ? ORDER BY name`).all(q,q,q,q)
    : db.prepare(`SELECT * FROM customers ORDER BY name`).all();
  res.json(rows);
});

// GET single customer
router.get('/:id', (req, res) => {
  const c = db.prepare('SELECT * FROM customers WHERE id=?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json(c);
});

// POST create customer
router.post('/', (req, res) => {
  const d = req.body;
  if (!d.name) return res.status(400).json({ error: 'Name is required' });
  const r = db.prepare(`INSERT INTO customers (name,company_name,gstin,address,state,phone,email) VALUES (?,?,?,?,?,?,?)`).run(
    d.name, d.company_name||'', d.gstin||'', d.address||'', d.state||'', d.phone||'', d.email||''
  );
  res.json({ success: true, id: r.lastInsertRowid });
});

// PUT update customer
router.put('/:id', (req, res) => {
  const d = req.body;
  db.prepare(`UPDATE customers SET name=?,company_name=?,gstin=?,address=?,state=?,phone=?,email=? WHERE id=?`).run(
    d.name, d.company_name||'', d.gstin||'', d.address||'', d.state||'', d.phone||'', d.email||'', req.params.id
  );
  res.json({ success: true });
});

// DELETE customer
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM customers WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
