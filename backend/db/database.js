const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const db = new Database(path.join(__dirname, 'billing.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─────────────────────── CREATE TABLES ───────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS company (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    gstin TEXT,
    pan TEXT,
    address TEXT,
    state TEXT,
    state_code TEXT,
    phone TEXT,
    email TEXT,
    bank_name TEXT,
    account_number TEXT,
    ifsc TEXT,
    branch TEXT,
    invoice_prefix TEXT DEFAULT 'INV',
    invoice_counter INTEGER DEFAULT 1,
    cgst_percent REAL DEFAULT 9,
    sgst_percent REAL DEFAULT 9,
    logo_path TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    company_name TEXT,
    gstin TEXT,
    address TEXT,
    state TEXT,
    phone TEXT,
    email TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    hsn_sac TEXT,
    rate REAL NOT NULL DEFAULT 0,
    unit TEXT DEFAULT 'Nos',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_number TEXT NOT NULL UNIQUE,
    invoice_date TEXT NOT NULL,
    customer_id INTEGER NOT NULL,
    subtotal REAL DEFAULT 0,
    cgst_percent REAL DEFAULT 9,
    sgst_percent REAL DEFAULT 9,
    cgst_amount REAL DEFAULT 0,
    sgst_amount REAL DEFAULT 0,
    round_off REAL DEFAULT 0,
    grand_total REAL DEFAULT 0,
    amount_in_words TEXT,
    notes TEXT,
    status TEXT DEFAULT 'unpaid',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    hsn_sac TEXT,
    quantity REAL NOT NULL DEFAULT 1,
    unit TEXT DEFAULT 'Nos',
    rate REAL NOT NULL DEFAULT 0,
    amount REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
  );
`);

// Insert sample data if company doesn't exist
const co = db.prepare('SELECT id FROM company LIMIT 1').get();
if (!co) {
  db.prepare(`INSERT INTO company (name,gstin,pan,address,state,state_code,phone,email,bank_name,account_number,ifsc,branch,invoice_prefix,cgst_percent,sgst_percent)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    'MRB ENTERPRISES','33AABCM1234A1ZX','AABCM1234A',
    '123, Main Road, Anna Nagar, Madurai','Tamil Nadu','33',
    '9876543210','mrb@enterprises.com',
    'State Bank of India','123456789012','SBIN0001234','Madurai Main',
    'MRB/2025-26',9,9
  );

  // Sample customers
  db.prepare(`INSERT INTO customers (name,company_name,gstin,address,state,phone,email) VALUES (?,?,?,?,?,?,?)`).run(
    'Rajesh Kumar','Rajesh Traders','33AABCR5678B1ZX','45, Gandhi Street, Chennai','Tamil Nadu','9944556677','rajesh@traders.com'
  );
  db.prepare(`INSERT INTO customers (name,company_name,gstin,address,state,phone,email) VALUES (?,?,?,?,?,?,?)`).run(
    'Priya Stores','Priya General Stores','','78, Market Road, Coimbatore','Tamil Nadu','9855443322','priya@stores.com'
  );

  // Sample products
  const prods = [
    ['Office Chair','9401','4500','Nos'],
    ['Computer Table','9403','8000','Nos'],
    ['A4 Paper (500 sheets)','4802','350','Box'],
    ['Printer Ink Cartridge','8443','1200','Nos'],
    ['Filing Cabinet','9403','6500','Nos'],
  ];
  const pStmt = db.prepare(`INSERT INTO products (name,hsn_sac,rate,unit) VALUES (?,?,?,?)`);
  prods.forEach(p => pStmt.run(...p));
}

module.exports = db;
