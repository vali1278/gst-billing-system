const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db/database');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, 'logo_' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 } });

// GET company
router.get('/', (req, res) => {
  const co = db.prepare('SELECT * FROM company LIMIT 1').get();
  res.json(co || null);
});

// POST / PUT company (upsert)
router.post('/', upload.single('logo'), (req, res) => {
  const d = req.body;
  const logo = req.file ? req.file.filename : d.existing_logo || null;
  const existing = db.prepare('SELECT id FROM company LIMIT 1').get();
  if (existing) {
    db.prepare(`UPDATE company SET name=?,gstin=?,pan=?,address=?,state=?,state_code=?,phone=?,email=?,
      bank_name=?,account_number=?,ifsc=?,branch=?,invoice_prefix=?,cgst_percent=?,sgst_percent=?,
      logo_path=?,updated_at=datetime('now') WHERE id=?`).run(
      d.name,d.gstin,d.pan,d.address,d.state,d.state_code,d.phone,d.email,
      d.bank_name,d.account_number,d.ifsc,d.branch,d.invoice_prefix,
      parseFloat(d.cgst_percent)||9, parseFloat(d.sgst_percent)||9,
      logo, existing.id
    );
    return res.json({ success: true, message: 'Company updated' });
  }
  db.prepare(`INSERT INTO company (name,gstin,pan,address,state,state_code,phone,email,bank_name,account_number,ifsc,branch,invoice_prefix,cgst_percent,sgst_percent,logo_path)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    d.name,d.gstin,d.pan,d.address,d.state,d.state_code,d.phone,d.email,
    d.bank_name,d.account_number,d.ifsc,d.branch,d.invoice_prefix,
    parseFloat(d.cgst_percent)||9, parseFloat(d.sgst_percent)||9, logo
  );
  res.json({ success: true, message: 'Company saved' });
});

module.exports = router;
