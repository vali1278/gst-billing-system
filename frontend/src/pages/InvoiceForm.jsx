import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { invoices as invAPI, customers as custAPI, products as prodAPI, company as coAPI } from '../utils/api';
import { useToast } from '../components/Toast';

const UNITS = ['Nos','Kg','Gm','Ltr','Ml','Mtr','Box','Pcs','Set','Unit','Dozen','Pair'];
const newRow = () => ({ id: Date.now(), product_name: '', hsn_sac: '', quantity: 1, unit: 'Nos', rate: '', amount: 0 });

function n2w(n) {
  const ones=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  n=Math.round(n);if(n===0)return'Zero';let w='';
  if(Math.floor(n/10000000)>0){w+=n2w(Math.floor(n/10000000))+' Crore ';n%=10000000;}
  if(Math.floor(n/100000)>0){w+=n2w(Math.floor(n/100000))+' Lakh ';n%=100000;}
  if(Math.floor(n/1000)>0){w+=n2w(Math.floor(n/1000))+' Thousand ';n%=1000;}
  if(Math.floor(n/100)>0){w+=ones[Math.floor(n/100)]+' Hundred ';n%=100;}
  if(n>0){if(n<20)w+=ones[n];else w+=tens[Math.floor(n/10)]+(n%10?' '+ones[n%10]:'');}
  return w.trim();
}
function amtWords(a){const r=Math.floor(a),p=Math.round((a-r)*100);return n2w(r)+' Rupees'+(p>0?' and '+n2w(p)+' Paise':'')+' Only';}

export default function InvoiceForm() {
  const nav = useNavigate();
  const { id } = useParams();
  const toast = useToast();
  const isEdit = Boolean(id);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [rows, setRows] = useState([newRow()]);
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    customer_id: '', invoice_date: today, cgst_percent: '9', sgst_percent: '9', notes: '', status: 'unpaid'
  });

  // Load master data
  useEffect(() => {
    custAPI.list().then(r => setCustomers(r.data)).catch(() => {});
    prodAPI.list().then(r => setProducts(r.data)).catch(() => {});
    coAPI.get().then(r => {
      if (r.data) {
        setForm(p => ({ ...p, cgst_percent: String(r.data.cgst_percent), sgst_percent: String(r.data.sgst_percent) }));
      }
    }).catch(() => {});
    if (isEdit) {
      invAPI.get(id).then(r => {
        const d = r.data;
        setForm({ customer_id: String(d.customer_id), invoice_date: d.invoice_date,
          cgst_percent: String(d.cgst_percent), sgst_percent: String(d.sgst_percent),
          notes: d.notes || '', status: d.status });
        setRows(d.items.map(it => ({ ...it, id: it.id || Date.now() + Math.random() })));
      }).catch(() => {});
    }
  }, [id, isEdit]);

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Row management
  const updRow = (idx, key, val) => {
    setRows(prev => prev.map((r, i) => {
      if (i !== idx) return r;
      const updated = { ...r, [key]: val };
      if (key === 'product_name') {
        const prod = products.find(p => p.name === val);
        if (prod) { updated.hsn_sac = prod.hsn_sac; updated.rate = String(prod.rate); updated.unit = prod.unit; }
      }
      updated.amount = (parseFloat(updated.quantity) || 0) * (parseFloat(updated.rate) || 0);
      return updated;
    }));
  };

  // Totals
  const subtotal = rows.reduce((s, r) => s + r.amount, 0);
  const cgstAmt = subtotal * (parseFloat(form.cgst_percent) || 0) / 100;
  const sgstAmt = subtotal * (parseFloat(form.sgst_percent) || 0) / 100;
  const beforeRound = subtotal + cgstAmt + sgstAmt;
  const roundOff = Math.round(beforeRound) - beforeRound;
  const grandTotal = Math.round(beforeRound);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer_id) return toast('Please select a customer', 'error');
    if (rows.filter(r => r.product_name).length === 0) return toast('Add at least one item', 'error');
    setSaving(true);
    try {
      const payload = { ...form, items: rows.filter(r => r.product_name) };
      if (isEdit) await invAPI.update(id, payload);
      else { const r = await invAPI.create(payload); nav(`/invoices/${r.data.id}`); return; }
      nav(`/invoices/${id}`);
    } catch (err) {
      toast(err?.response?.data?.error || 'Save failed', 'error');
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="topbar no-print">
        <h2>{isEdit ? '✏️ Edit Invoice' : '🧾 New Invoice'}</h2>
        <div className="topbar-actions">
          <button className="btn btn-outline" onClick={() => nav(isEdit ? `/invoices/${id}` : '/invoices')}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? '⏳ Saving...' : isEdit ? '💾 Update Invoice' : '💾 Save Invoice'}
          </button>
        </div>
      </div>
      <div className="page-body">
        <form onSubmit={handleSubmit}>

          {/* Invoice Info */}
          <div className="card mb-6">
            <div className="card-header"><h3>📋 Invoice Details</h3></div>
            <div className="card-body">
              <div className="form-grid g4">
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Customer *</label>
                  <select value={form.customer_id} onChange={e => setF('customer_id', e.target.value)} required>
                    <option value="">-- Select Customer --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}{c.company_name ? ` (${c.company_name})` : ''}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Invoice Date</label>
                  <input type="date" value={form.invoice_date} onChange={e => setF('invoice_date', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={e => setF('status', e.target.value)}>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="card mb-6">
            <div className="card-header">
              <h3>📦 Items</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setRows(p => [...p, newRow()])}>➕ Add Row</button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th style={{ width: 32 }}>#</th>
                    <th>Product / Description</th>
                    <th style={{ width: 100 }}>HSN/SAC</th>
                    <th style={{ width: 90 }}>Qty</th>
                    <th style={{ width: 90 }}>Unit</th>
                    <th style={{ width: 120 }}>Rate (₹)</th>
                    <th style={{ width: 120, textAlign: 'right' }}>Amount (₹)</th>
                    <th style={{ width: 40 }}></th>
                  </tr></thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={row.id}>
                        <td style={{ color: 'var(--text2)', fontSize: 12 }}>{idx + 1}</td>
                        <td>
                          <input list={`prod-list-${idx}`} value={row.product_name}
                            onChange={e => updRow(idx, 'product_name', e.target.value)}
                            placeholder="Product name" style={{ width: '100%', border: 'none', padding: '6px 8px', fontSize: 13, fontFamily: 'Outfit,sans-serif', outline: 'none', background: 'transparent' }} />
                          <datalist id={`prod-list-${idx}`}>
                            {products.map(p => <option key={p.id} value={p.name} />)}
                          </datalist>
                        </td>
                        <td>
                          <input value={row.hsn_sac} onChange={e => updRow(idx, 'hsn_sac', e.target.value)}
                            style={{ width: '100%', border: 'none', padding: '6px 8px', fontSize: 12, fontFamily: 'DM Mono,monospace', outline: 'none', background: 'transparent', textAlign: 'center' }} />
                        </td>
                        <td>
                          <input type="number" value={row.quantity} onChange={e => updRow(idx, 'quantity', e.target.value)}
                            style={{ width: '100%', border: 'none', padding: '6px 8px', fontSize: 13, fontFamily: 'DM Mono,monospace', outline: 'none', background: 'transparent', textAlign: 'center' }} />
                        </td>
                        <td>
                          <select value={row.unit} onChange={e => updRow(idx, 'unit', e.target.value)}
                            style={{ width: '100%', border: 'none', padding: '6px 4px', fontSize: 13, fontFamily: 'Outfit,sans-serif', outline: 'none', background: 'transparent' }}>
                            {UNITS.map(u => <option key={u}>{u}</option>)}
                          </select>
                        </td>
                        <td>
                          <input type="number" value={row.rate} onChange={e => updRow(idx, 'rate', e.target.value)}
                            style={{ width: '100%', border: 'none', padding: '6px 8px', fontSize: 13, fontFamily: 'DM Mono,monospace', outline: 'none', background: 'transparent', textAlign: 'right' }} />
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'DM Mono,monospace', fontSize: 13, fontWeight: 600, padding: '6px 14px' }}>
                          ₹ {row.amount.toFixed(2)}
                        </td>
                        <td>
                          <button type="button" onClick={() => setRows(p => p.filter((_, i) => i !== idx))}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 15, padding: '4px 6px' }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ padding: '10px 14px' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRows(p => [...p, newRow()])}>➕ Add Item</button>
              </div>
            </div>
          </div>

          {/* Totals + Notes */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, alignItems: 'start' }}>
            <div className="card">
              <div className="card-header"><h3>📝 Notes / Terms</h3></div>
              <div className="card-body">
                <div className="form-grid g2 mb-4">
                  <div className="form-group">
                    <label>CGST %</label>
                    <input type="number" value={form.cgst_percent} onChange={e => setF('cgst_percent', e.target.value)} step="0.01" />
                  </div>
                  <div className="form-group">
                    <label>SGST %</label>
                    <input type="number" value={form.sgst_percent} onChange={e => setF('sgst_percent', e.target.value)} step="0.01" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Notes / Terms</label>
                  <textarea value={form.notes} onChange={e => setF('notes', e.target.value)} placeholder="Payment terms, delivery info, etc." />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header"><h3>💰 Summary</h3></div>
              <div className="card-body" style={{ padding: 0 }}>
                {[
                  ['Subtotal', `₹ ${subtotal.toFixed(2)}`],
                  [`CGST @ ${form.cgst_percent}%`, `₹ ${cgstAmt.toFixed(2)}`],
                  [`SGST @ ${form.sgst_percent}%`, `₹ ${sgstAmt.toFixed(2)}`],
                  ['Round Off', `${roundOff >= 0 ? '+' : ''}${roundOff.toFixed(2)}`],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>{l}</span>
                    <span style={{ fontFamily: 'DM Mono,monospace', fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--primary)', borderRadius: '0 0 9px 9px' }}>
                  <span style={{ color: 'rgba(255,255,255,.8)', fontWeight: 600 }}>Grand Total</span>
                  <span style={{ color: '#fbbf24', fontFamily: 'DM Mono,monospace', fontWeight: 700, fontSize: 18 }}>₹ {grandTotal.toFixed(2)}</span>
                </div>
                <div style={{ padding: '10px 14px', background: '#fffbeb', fontSize: 11, color: '#92400e', fontStyle: 'italic', borderRadius: '0 0 9px 9px' }}>
                  {amtWords(grandTotal)}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" className="btn btn-outline btn-lg" onClick={() => nav(isEdit ? `/invoices/${id}` : '/invoices')}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? '⏳ Saving...' : isEdit ? '💾 Update Invoice' : '💾 Save & View Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
