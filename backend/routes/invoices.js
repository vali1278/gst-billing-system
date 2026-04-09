const express = require('express');
const router = express.Router();
const db = require('../db/database');

// ─── Amount in Words ───
const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten',
  'Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
function n2w(n) {
  n = Math.round(n); if (n === 0) return 'Zero';
  let w = '';
  if (Math.floor(n/10000000)>0){w+=n2w(Math.floor(n/10000000))+' Crore ';n%=10000000;}
  if (Math.floor(n/100000)>0){w+=n2w(Math.floor(n/100000))+' Lakh ';n%=100000;}
  if (Math.floor(n/1000)>0){w+=n2w(Math.floor(n/1000))+' Thousand ';n%=1000;}
  if (Math.floor(n/100)>0){w+=ones[Math.floor(n/100)]+' Hundred ';n%=100;}
  if (n>0){if(n<20)w+=ones[n];else w+=tens[Math.floor(n/10)]+(n%10?' '+ones[n%10]:'');}
  return w.trim();
}
function amtWords(amt) {
  const r = Math.floor(amt), p = Math.round((amt-r)*100);
  return n2w(r)+' Rupees'+(p>0?' and '+n2w(p)+' Paise':'')+' Only';
}

// ─── GET all invoices (with search/filter) ───
router.get('/', (req, res) => {
  let sql = `SELECT i.*, c.name as customer_name, c.company_name
    FROM invoices i JOIN customers c ON i.customer_id=c.id WHERE 1=1`;
  const params = [];
  if (req.query.q) { sql += ` AND (i.invoice_number LIKE ? OR c.name LIKE ?)`; const q=`%${req.query.q}%`; params.push(q,q); }
  if (req.query.from) { sql += ` AND i.invoice_date >= ?`; params.push(req.query.from); }
  if (req.query.to)   { sql += ` AND i.invoice_date <= ?`; params.push(req.query.to); }
  if (req.query.status) { sql += ` AND i.status = ?`; params.push(req.query.status); }
  sql += ` ORDER BY i.id DESC`;
  if (req.query.limit) { sql += ` LIMIT ?`; params.push(parseInt(req.query.limit)); }
  res.json(db.prepare(sql).all(...params));
});

// ─── GET single invoice with items ───
router.get('/:id', (req, res) => {
  const inv = db.prepare(`SELECT i.*, c.name as customer_name, c.company_name, c.gstin as customer_gstin,
    c.address as customer_address, c.state as customer_state, c.phone as customer_phone, c.email as customer_email
    FROM invoices i JOIN customers c ON i.customer_id=c.id WHERE i.id=?`).get(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Not found' });
  inv.items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id=?').all(req.params.id);
  res.json(inv);
});

// ─── POST create invoice ───
router.post('/', (req, res) => {
  const d = req.body;
  if (!d.customer_id || !d.items?.length) return res.status(400).json({ error: 'Customer and items required' });

  // Get company for prefix & counter
  const co = db.prepare('SELECT * FROM company LIMIT 1').get();
  if (!co) return res.status(400).json({ error: 'Setup company first' });

  const prefix = co.invoice_prefix || 'INV';
  const counter = co.invoice_counter || 1;
  const invNo = `${prefix}/${String(counter).padStart(3,'0')}`;

  // Calculate totals
  const items = d.items.map(it => ({
    ...it,
    quantity: parseFloat(it.quantity)||0,
    rate: parseFloat(it.rate)||0,
    amount: (parseFloat(it.quantity)||0) * (parseFloat(it.rate)||0)
  }));
  const subtotal = items.reduce((s,it)=>s+it.amount,0);
  const cgstPct = parseFloat(d.cgst_percent ?? co.cgst_percent ?? 9);
  const sgstPct = parseFloat(d.sgst_percent ?? co.sgst_percent ?? 9);
  const cgstAmt = subtotal * cgstPct / 100;
  const sgstAmt = subtotal * sgstPct / 100;
  const beforeRound = subtotal + cgstAmt + sgstAmt;
  const roundOff = Math.round(beforeRound) - beforeRound;
  const grandTotal = Math.round(beforeRound);
  const words = amtWords(grandTotal);

  const insertInv = db.transaction(() => {
    const r = db.prepare(`INSERT INTO invoices (invoice_number,invoice_date,customer_id,subtotal,cgst_percent,sgst_percent,cgst_amount,sgst_amount,round_off,grand_total,amount_in_words,notes,status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      invNo, d.invoice_date, d.customer_id, subtotal,
      cgstPct, sgstPct, cgstAmt, sgstAmt, roundOff, grandTotal, words,
      d.notes||'', d.status||'unpaid'
    );
    const iid = r.lastInsertRowid;
    const iStmt = db.prepare(`INSERT INTO invoice_items (invoice_id,product_name,hsn_sac,quantity,unit,rate,amount) VALUES (?,?,?,?,?,?,?)`);
    items.forEach(it => iStmt.run(iid, it.product_name, it.hsn_sac||'', it.quantity, it.unit||'Nos', it.rate, it.amount));
    // Increment counter
    db.prepare('UPDATE company SET invoice_counter=invoice_counter+1 WHERE id=?').run(co.id);
    return { id: iid, invoice_number: invNo };
  });

  const result = insertInv();
  res.json({ success: true, ...result });
});

// ─── PUT update invoice ───
router.put('/:id', (req, res) => {
  const d = req.body;
  const items = (d.items||[]).map(it => ({
    ...it,
    quantity: parseFloat(it.quantity)||0,
    rate: parseFloat(it.rate)||0,
    amount: (parseFloat(it.quantity)||0) * (parseFloat(it.rate)||0)
  }));
  const subtotal = items.reduce((s,it)=>s+it.amount,0);
  const cgstPct = parseFloat(d.cgst_percent)||9;
  const sgstPct = parseFloat(d.sgst_percent)||9;
  const cgstAmt = subtotal * cgstPct / 100;
  const sgstAmt = subtotal * sgstPct / 100;
  const beforeRound = subtotal + cgstAmt + sgstAmt;
  const roundOff = Math.round(beforeRound) - beforeRound;
  const grandTotal = Math.round(beforeRound);

  const update = db.transaction(() => {
    db.prepare(`UPDATE invoices SET invoice_date=?,customer_id=?,subtotal=?,cgst_percent=?,sgst_percent=?,
      cgst_amount=?,sgst_amount=?,round_off=?,grand_total=?,amount_in_words=?,notes=?,status=? WHERE id=?`).run(
      d.invoice_date, d.customer_id, subtotal, cgstPct, sgstPct,
      cgstAmt, sgstAmt, roundOff, grandTotal, amtWords(grandTotal),
      d.notes||'', d.status||'unpaid', req.params.id
    );
    db.prepare('DELETE FROM invoice_items WHERE invoice_id=?').run(req.params.id);
    const iStmt = db.prepare(`INSERT INTO invoice_items (invoice_id,product_name,hsn_sac,quantity,unit,rate,amount) VALUES (?,?,?,?,?,?,?)`);
    items.forEach(it => iStmt.run(req.params.id, it.product_name, it.hsn_sac||'', it.quantity, it.unit||'Nos', it.rate, it.amount));
  });
  update();
  res.json({ success: true });
});

// ─── PATCH status only ───
router.patch('/:id/status', (req, res) => {
  db.prepare('UPDATE invoices SET status=? WHERE id=?').run(req.body.status, req.params.id);
  res.json({ success: true });
});

// ─── DELETE invoice ───
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM invoices WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ─── Dashboard stats ───
router.get('/stats/summary', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as c FROM invoices').get().c;
  const revenue = db.prepare("SELECT COALESCE(SUM(grand_total),0) as s FROM invoices WHERE status='paid'").get().s;
  const paid = db.prepare("SELECT COUNT(*) as c FROM invoices WHERE status='paid'").get().c;
  const unpaid = db.prepare("SELECT COUNT(*) as c FROM invoices WHERE status='unpaid'").get().c;
  const thisMonth = db.prepare(`SELECT COALESCE(SUM(grand_total),0) as s FROM invoices WHERE strftime('%Y-%m',invoice_date)=strftime('%Y-%m','now')`).get().s;
  res.json({ total, revenue, paid, unpaid, thisMonth });
});

module.exports = router;
