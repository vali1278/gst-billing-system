import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { invoices } from '../utils/api';

function fmt(n) { return '₹' + Number(n||0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 }); }
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }

export default function Dashboard() {
  const nav = useNavigate();
  const [stats, setStats] = useState({ total: 0, revenue: 0, paid: 0, unpaid: 0, thisMonth: 0 });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    invoices.stats().then(r => setStats(r.data)).catch(() => {});
    invoices.list({ limit: 8 }).then(r => setRecent(r.data)).catch(() => {});
  }, []);

  const STATUS_COLOR = { paid: 'badge-paid', unpaid: 'badge-unpaid', draft: 'badge-draft' };

  return (
    <div>
      <div className="topbar no-print">
        <h2>📊 Dashboard</h2>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => nav('/invoices/new')}>➕ New Invoice</button>
        </div>
      </div>
      <div className="page-body">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card c1">
            <div className="stat-icon">🧾</div>
            <div className="stat-val">{stats.total}</div>
            <div className="stat-label">Total Invoices</div>
          </div>
          <div className="stat-card c2">
            <div className="stat-icon">💰</div>
            <div className="stat-val" style={{ fontSize: 20 }}>{fmt(stats.revenue)}</div>
            <div className="stat-label">Revenue Collected</div>
          </div>
          <div className="stat-card c3">
            <div className="stat-icon">📅</div>
            <div className="stat-val" style={{ fontSize: 20 }}>{fmt(stats.thisMonth)}</div>
            <div className="stat-label">This Month</div>
          </div>
          <div className="stat-card c4">
            <div className="stat-icon">⏳</div>
            <div className="stat-val">{stats.unpaid}</div>
            <div className="stat-label">Pending Payment</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card mb-6">
          <div className="card-header"><h3>⚡ Quick Actions</h3></div>
          <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => nav('/invoices/new')}>🧾 Create Invoice</button>
            <button className="btn btn-outline btn-lg" onClick={() => nav('/customers')}>👥 Add Customer</button>
            <button className="btn btn-outline btn-lg" onClick={() => nav('/products')}>📦 Add Product</button>
            <button className="btn btn-outline btn-lg" onClick={() => nav('/company')}>🏢 Company Settings</button>
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="card">
          <div className="card-header">
            <h3>🕒 Recent Invoices</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => nav('/invoices')}>View All →</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Invoice No</th><th>Customer</th><th>Date</th>
                <th>Amount</th><th>Status</th><th>Action</th>
              </tr></thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr><td colSpan="6">
                    <div className="empty-state">
                      <div className="empty-icon">🧾</div>
                      <h3>No invoices yet</h3>
                      <p>Create your first invoice to get started</p>
                    </div>
                  </td></tr>
                ) : recent.map(inv => (
                  <tr key={inv.id}>
                    <td><span className="mono" style={{ fontWeight: 600 }}>{inv.invoice_number}</span></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{inv.customer_name}</div>
                      {inv.company_name && <div style={{ fontSize: 11, color: 'var(--text2)' }}>{inv.company_name}</div>}
                    </td>
                    <td className="mono">{fmtDate(inv.invoice_date)}</td>
                    <td><strong className="mono">₹ {Number(inv.grand_total).toFixed(2)}</strong></td>
                    <td><span className={`badge ${STATUS_COLOR[inv.status] || 'badge-draft'}`}>{inv.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => nav(`/invoices/${inv.id}`)}>👁 View</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => nav(`/invoices/${inv.id}/edit`)}>✏️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
