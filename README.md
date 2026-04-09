# 🧾 GST Billing System — Full Stack

A complete, professional GST Invoice Billing System built for Indian businesses.

---

## 📁 Folder Structure

```
gst-billing/
├── backend/
│   ├── db/
│   │   └── database.js        ← SQLite setup & schema
│   ├── routes/
│   │   ├── company.js         ← Company CRUD
│   │   ├── customers.js       ← Customer CRUD
│   │   ├── products.js        ← Product CRUD
│   │   └── invoices.js        ← Invoice CRUD + stats
│   ├── uploads/               ← Logo uploads (auto-created)
│   ├── server.js              ← Express server
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx    ← Navigation sidebar
│   │   │   └── Toast.jsx      ← Notification system
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx  ← Stats + recent invoices
│   │   │   ├── Company.jsx    ← Company settings
│   │   │   ├── Customers.jsx  ← Customer management
│   │   │   ├── Products.jsx   ← Product management
│   │   │   ├── InvoiceList.jsx ← All invoices + filter
│   │   │   ├── InvoiceForm.jsx ← Create / Edit invoice
│   │   │   └── InvoiceView.jsx ← Print-ready GST invoice
│   │   ├── utils/
│   │   │   └── api.js         ← Axios API calls
│   │   ├── App.jsx            ← Router
│   │   ├── styles.css         ← Global styles
│   │   └── index.js           ← React entry point
│   └── package.json
│
├── package.json               ← Root scripts
└── README.md
```

---

## ⚙️ Setup Instructions (Step-by-Step)

### Prerequisites
- **Node.js** v16 or higher → https://nodejs.org
- **npm** (comes with Node.js)

---

### Step 1 — Download / Extract the project

Place the `gst-billing` folder anywhere on your computer.

---

### Step 2 — Install Backend Dependencies

Open terminal in the `gst-billing` folder:

```bash
cd backend
npm install
```

This installs: Express, better-sqlite3, cors, multer

---

### Step 3 — Start the Backend Server

```bash
# Inside backend/ folder
node server.js
```

You should see:
```
🚀 GST Billing Server running at http://localhost:5000
📦 API ready at http://localhost:5000/api
```

✅ Backend is ready! SQLite database (`billing.db`) is auto-created with sample data.

---

### Step 4 — Install Frontend Dependencies

Open a **new terminal** in `gst-billing` folder:

```bash
cd frontend
npm install
```

This installs React, React Router, Axios (takes 2-3 minutes)

---

### Step 5 — Start the Frontend

```bash
# Inside frontend/ folder
npm start
```

Browser opens automatically at: **http://localhost:3000**

---

### Step 6 — First-Time Setup in App

1. Go to **🏢 Company Setup** in the sidebar
2. Fill your company name, GSTIN, address, bank details
3. Set your invoice prefix (e.g. `MRB/2025-26`)
4. Click **Save Settings**

Then:
- Add customers in **👥 Customers**
- Add products in **📦 Products**
- Create invoices in **🧾 New Invoice**

---

## 🗄️ Database

SQLite database is stored at: `backend/billing.db`

**Tables created automatically:**
| Table | Purpose |
|-------|---------|
| `company` | Your business details |
| `customers` | Customer list |
| `products` | Product/service catalog |
| `invoices` | All invoices |
| `invoice_items` | Line items per invoice |

**Sample data is pre-loaded** — 2 customers and 5 products ready to use.

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/company` | Get/Save company |
| GET/POST/PUT/DELETE | `/api/customers` | Customer CRUD |
| GET/POST/PUT/DELETE | `/api/products` | Product CRUD |
| GET/POST/PUT/DELETE | `/api/invoices` | Invoice CRUD |
| GET | `/api/invoices/stats/summary` | Dashboard stats |

---

## ✨ Features

| Feature | Status |
|---------|--------|
| Company Registration | ✅ |
| Logo Upload | ✅ |
| Customer Management | ✅ |
| Product / Service Catalog | ✅ |
| Auto Invoice Numbering | ✅ |
| GST Calculation (CGST + SGST) | ✅ |
| Amount in Words (auto) | ✅ |
| Round Off | ✅ |
| 4-copy Invoice Print | ✅ |
| PDF Download (via Print) | ✅ |
| Invoice Search & Filter | ✅ |
| Edit / Delete Invoice | ✅ |
| Dashboard with Stats | ✅ |
| Status Tracking (Paid/Unpaid) | ✅ |
| Offline Support | ✅ |

---

## 🖨️ Printing / PDF

1. Open any invoice → click **🖨️ Print / PDF**
2. In the print dialog → choose **Save as PDF**
3. Select number of copies (1–4) before printing

---

## 🔧 Customization

### Change GST rates
- Go to Company Setup → change Default CGST % / SGST %
- Or change per-invoice when creating

### Change invoice prefix
- Go to Company Setup → Invoice Prefix
- e.g. `MRB/2025-26` → invoices will be `MRB/2025-26/001`

### Change port
- Backend: edit `PORT` in `backend/server.js`
- Frontend: edit `proxy` in `frontend/package.json`

---

## ❓ Troubleshooting

**"Cannot connect to backend"**
→ Make sure backend is running on port 5000 first

**"better-sqlite3 install error"**
→ Run: `npm install --build-from-source`
→ Or install Python & build tools: `npm install --global windows-build-tools` (Windows)

**Port already in use**
→ Kill existing process: `npx kill-port 5000` or `npx kill-port 3000`

---

## 📱 Tech Stack

- **Frontend:** React 18, React Router v6, Axios, Google Fonts (Outfit)
- **Backend:** Node.js, Express 4
- **Database:** SQLite (via better-sqlite3) — no separate DB install needed
- **Styling:** Pure CSS with CSS Variables

---

Built with ❤️ for Indian small businesses.
