import React, { useState, useEffect, useCallback } from 'react';
import { products as api } from '../utils/api';
import { useToast } from '../components/Toast';

const UNITS = ['Nos', 'Kg', 'Gm', 'Ltr', 'Ml', 'Mtr', 'Box', 'Pcs', 'Set', 'Unit', 'Dozen', 'Pair'];
const EMPTY = { name: '', hsn_sac: '', rate: '', unit: 'Nos' };

export default function Products() {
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

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (p) => { setForm({ ...p, rate: String(p.rate) }); setEditing(p.id); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) return toast('Product name is required', 'error');
    if (!form.rate) return toast('Rate is required', 'error');
    setSaving(true);
    try {
      if (editing) { await api.update(editing, form); toast('Product updated!'); }
      else { await api.create(form); toast('Product added!'); }
      setModal(false); load();
    } catch { toast('Save failed', 'error'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    try { await api.delete(delModal); toast('Product deleted'); setDelModal(null); load(); }
    catch { toast('Delete failed', 'error'); }
  };

  return (
    <div>
      <div className="topbar no-print">
        <h2>📦 Products / Services</h2>
        <div className="topbar-actions">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '9px 13px 9px 32px', border: '1.5px solid var(--border)', borderRadius: 7, fontSize: 13, outline: 'none', width: 260 }} />
          </div>
          <button className="btn btn-primary" onClick={openAdd}>➕ Add Product</button>
        </div>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="card-header">
            <h3>All Products <span style={{ color: 'var(--text2)', fontWeight: 400, fontSize: 13 }}>({list.length})</span></h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>#</th><th>Product / Service</th><th>HSN / SAC</th>
                <th>Rate (₹)</th><th>Unit</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="6">
                    <div className="empty-state">
                      <div className="empty-icon">📦</div>
                      <h3>No products yet</h3>
                      <p>Add products or services you sell</p>
                    </div>
                  </td></tr>
                ) : list.map((p, i) => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text2)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td><span className="mono">{p.hsn_sac || '—'}</span></td>
                    <td><strong className="mono">₹ {Number(p.rate).toFixed(2)}</strong></td>
                    <td>{p.unit}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelModal(p.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editing ? '✏️ Edit Product' : '➕ Add Product / Service'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Product / Service Name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Product or service name" required />
              </div>
              <div className="form-grid g3" style={{ marginBottom: 14 }}>
                <div className="form-group">
                  <label>HSN / SAC Code</label>
                  <input value={form.hsn_sac} onChange={e => set('hsn_sac', e.target.value)} placeholder="e.g. 9401" />
                </div>
                <div className="form-group">
                  <label>Rate (₹) *</label>
                  <input type="number" value={form.rate} onChange={e => set('rate', e.target.value)} placeholder="0.00" step="0.01" required />
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <select value={form.unit} onChange={e => set('unit', e.target.value)}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {delModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>🗑 Delete Product?</h3>
            <p>This will permanently delete this product. Existing invoices will not be affected.</p>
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
