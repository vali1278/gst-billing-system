import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { invoices as api } from '../utils/api';
import { useToast } from '../components/Toast';

const STATUS_COLOR = { paid: 'badge-paid', unpaid: 'badge-unpaid', draft: 'badge-draft' };
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }

export default function InvoiceList() {
  const nav = useNavigate();
  const toast = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [delModal, setDelModal] = useState(null);

  const load = useCallback(() => {
    const params = {};
    if (search) params.q = search;
    if (from) params.from = from;
    if (to) params.to = to;
    if (status) params.status = status;
    api.list(params).then(r => setList(r.data)).catch(() => {});
  }, [search, from, to, status]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    try { await api.delete(delModal); toast('Invoice deleted'); setDelModal(null); load(); }
    catch { toast('Delete failed', 'error'); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try { await api.updateStatus(id, newStatus); toast('Status updated!'); load(); }
    catch { toast('Update failed', 'error'); }
  };

  return (
    <div>
      <div className="topbar no-print">
        <h2>🧾 All Invoices</h2>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => nav('/invoices/new')}>➕ New Invoice</button>
        </div>
      </div>
      <div className="page-body">

        {/* Filters */}
        <div className="card mb-6">
          <div className="card-body">
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 2, minWidth: 200 }}>
                <label>Search</label>
                <input placeholder="Invoice no, customer name..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
                <label>From Date</label>
                <input type="date" value={from} onChange={e => setFrom(e.target.value)} />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
                <label>To Date</label>
                <input type="date" value={to} onChange={e => setTo(e.target.value)} />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
                <label>Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="">All</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <button className="btn btn-outline" onClick={() => { setSearch(''); setFrom(''); setTo(''); setStatus(''); }}>
                ✕ Clear
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="card-header">
            <h3>Invoices <span style={{ color: 'var(--text2)', fontWeight: 400, fontSize: 13 }}>({list.length})</span></h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Invoice No</th><th>Customer</th><th>Date</th>
                <th>Subtotal</th><th>Tax</th><th>Grand Total</th><th>Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="8">
                    <div className="empty-state">
                      <div className="empty-icon">🧾</div>
                      <h3>No invoices found</h3>
                      <p>Create your first invoice or adjust filters</p>
                    </div>
                  </td></tr>
                ) : list.map(inv => (
                  <tr key={inv.id}>
                    <td>
                      <span className="mono" style={{ fontWeight: 700, color: 'var(--primary)' }}>{inv.invoice_number}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{inv.customer_name}</div>
                      {inv.company_name && <div style={{ fontSize: 11, color: 'var(--text2)' }}>{inv.company_name}</div>}
                    </td>
                    <td><span className="mono">{fmtDate(inv.invoice_date)}</span></td>
                    <td><span className="mono">₹ {Number(inv.subtotal).toFixed(2)}</span></td>
                    <td>
                      <span className="mono">₹ {(Number(inv.cgst_amount) + Number(inv.sgst_amount)).toFixed(2)}</span>
                    </td>
                    <td><strong className="mono">₹ {Number(inv.grand_total).toFixed(2)}</strong></td>
                    <td>
                      <select
                        value={inv.status}
                        onChange={e => handleStatusChange(inv.id, e.target.value)}
                        style={{ border: 'none', background: 'transparent', fontFamily: 'Outfit,sans-serif', fontSize: 12, fontWeight: 700, cursor: 'pointer', color: inv.status === 'paid' ? '#059669' : inv.status === 'unpaid' ? '#dc2626' : '#6b7280' }}
                      >
                        <option value="unpaid">UNPAID</option>
                        <option value="paid">PAID</option>
                        <option value="draft">DRAFT</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => nav(`/invoices/${inv.id}`)}>👁</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => nav(`/invoices/${inv.id}/edit`)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelModal(inv.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {delModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>🗑 Delete Invoice?</h3>
            <p>This will permanently delete the invoice and all its items. This cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDelModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
