import React, { useState, useEffect, useCallback } from 'react';
import { customers as api } from '../utils/api';
import { useToast } from '../components/Toast';

const STATES = ['Andhra Pradesh','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana',
  'Uttar Pradesh','Uttarakhand','West Bengal','Others'];

const EMPTY = { name: '', company_name: '', gstin: '', address: '', state: 'Tamil Nadu', phone: '', email: '' };

export default function Customers() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [delModal, setDelModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.list(search || undefined).then(r => setList(r.data)).catch(() => {});
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (c) => { setForm({ ...c }); setEditing(c.id); setModal(true); };
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) return toast('Customer name is required', 'error');
    setSaving(true);
    try {
      if (editing) { await api.update(editing, form); toast('Customer updated!'); }
      else { await api.create(form); toast('Customer added!'); }
      setModal(false); load();
    } catch { toast('Save failed', 'error'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    try { await api.delete(delModal); toast('Customer deleted'); setDelModal(null); load(); }
    catch { toast('Delete failed', 'error'); }
  };

  return (
    <div>
      <div className="topbar no-print">
        <h2>👥 Customers</h2>
        <div className="topbar-actions">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input type="text" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} className="form-group" style={{ margin: 0 }} />
          </div>
          <button className="btn btn-primary" onClick={openAdd}>➕ Add Customer</button>
        </div>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="card-header">
            <h3>All Customers <span style={{ color: 'var(--text2)', fontWeight: 400, fontSize: 13 }}>({list.length})</span></h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>#</th><th>Name</th><th>Company</th><th>GSTIN</th>
                <th>Phone</th><th>State</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="7">
                    <div className="empty-state">
                      <div className="empty-icon">👥</div>
                      <h3>No customers yet</h3>
                      <p>Add your first customer to get started</p>
                    </div>
                  </td></tr>
                ) : list.map((c, i) => (
                  <tr key={c.id}>
                    <td style={{ color: 'var(--text2)' }}>{i + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      {c.email && <div style={{ fontSize: 11, color: 'var(--text2)' }}>{c.email}</div>}
                    </td>
                    <td>{c.company_name || '—'}</td>
                    <td><span className="mono">{c.gstin || '—'}</span></td>
                    <td className="mono">{c.phone || '—'}</td>
                    <td>{c.state}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelModal(c.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ width: 560 }} onClick={e => e.stopPropagation()}>
            <h3>{editing ? '✏️ Edit Customer' : '➕ Add Customer'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-grid g2 mb-4">
                <div className="form-group">
                  <label>Customer Name *</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full name" required />
                </div>
                <div className="form-group">
                  <label>Company Name</label>
                  <input value={form.company_name} onChange={e => set('company_name', e.target.value)} placeholder="Business name (optional)" />
                </div>
              </div>
              <div className="form-grid g2 mb-4">
                <div className="form-group">
                  <label>GSTIN</label>
                  <input value={form.gstin} onChange={e => set('gstin', e.target.value)} placeholder="GSTIN (if registered)" />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <select value={form.state} onChange={e => set('state', e.target.value)}>
                    {STATES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-grid g2 mb-4">
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" />
                </div>
              </div>
              <div className="form-group mb-4" style={{ marginBottom: 16 }}>
                <label>Address</label>
                <textarea value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full billing address..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Customer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {delModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>🗑 Delete Customer?</h3>
            <p>This will permanently delete the customer. This action cannot be undone.</p>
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
