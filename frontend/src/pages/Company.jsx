import React, { useState, useEffect } from 'react';
import { company as companyAPI } from '../utils/api';
import { useToast } from '../components/Toast';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya',
  'Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura',
  'Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Puducherry'];

const STATE_CODES = { 'Andhra Pradesh':'37','Arunachal Pradesh':'12','Assam':'18','Bihar':'10',
  'Chhattisgarh':'22','Goa':'30','Gujarat':'24','Haryana':'06','Himachal Pradesh':'02','Jharkhand':'20',
  'Karnataka':'29','Kerala':'32','Madhya Pradesh':'23','Maharashtra':'27','Manipur':'14','Meghalaya':'17',
  'Mizoram':'15','Nagaland':'13','Odisha':'21','Punjab':'03','Rajasthan':'08','Sikkim':'11',
  'Tamil Nadu':'33','Telangana':'36','Tripura':'16','Uttar Pradesh':'09','Uttarakhand':'05',
  'West Bengal':'19','Delhi':'07','Jammu & Kashmir':'01','Ladakh':'38','Puducherry':'34' };

export default function Company() {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [form, setForm] = useState({
    name: '', gstin: '', pan: '', address: '', state: 'Tamil Nadu', state_code: '33',
    phone: '', email: '',
    bank_name: '', account_number: '', ifsc: '', branch: '',
    invoice_prefix: 'INV/2025-26', cgst_percent: '9', sgst_percent: '9',
    logo: null, existing_logo: ''
  });

  useEffect(() => {
    companyAPI.get().then(r => {
      if (r.data) {
        const d = r.data;
        setForm(p => ({ ...p, ...d, logo: null, existing_logo: d.logo_path || '' }));
        if (d.logo_path) setLogoPreview(`/uploads/${d.logo_path}`);
      }
    }).catch(() => {});
  }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleState = (e) => {
    const s = e.target.value;
    set('state', s);
    set('state_code', STATE_CODES[s] || '');
  };

  const handleLogo = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    set('logo', f);
    setLogoPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return toast('Company name is required', 'error');
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (k !== 'logo' && v !== null) fd.append(k, v); });
      if (form.logo) fd.append('logo', form.logo);
      await companyAPI.save(fd);
      toast('Company settings saved!', 'success');
    } catch { toast('Save failed', 'error'); }
    setSaving(false);
  };

  const F = ({ label, name, type = 'text', placeholder, required, half }) => (
    <div className="form-group" style={half ? { gridColumn: 'span 1' } : {}}>
      <label>{label}{required && <span style={{ color: 'red' }}> *</span>}</label>
      <input type={type} placeholder={placeholder} value={form[name] || ''} onChange={e => set(name, e.target.value)} required={required} />
    </div>
  );

  return (
    <div>
      <div className="topbar no-print">
        <h2>🏢 Company Setup</h2>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? '⏳ Saving...' : '💾 Save Settings'}
          </button>
        </div>
      </div>
      <div className="page-body">
        <form onSubmit={handleSubmit}>

          {/* Company Info */}
          <div className="card mb-6">
            <div className="card-header"><h3>🏢 Company Information</h3></div>
            <div className="card-body">
              <div className="form-grid g3 mb-4">
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Company Name <span style={{ color: 'red' }}>*</span></label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your Business Name" required />
                </div>
                <div className="form-group">
                  <label>Logo</label>
                  <input type="file" accept="image/*" onChange={handleLogo} style={{ padding: '6px 10px', fontSize: 12 }} />
                  {logoPreview && <img src={logoPreview} alt="logo" style={{ marginTop: 8, height: 50, objectFit: 'contain', border: '1px solid var(--border)', borderRadius: 4, padding: 4 }} />}
                </div>
              </div>
              <div className="form-grid g3 mb-4">
                <F label="GSTIN" name="gstin" placeholder="e.g. 33AABCM1234A1ZX" />
                <F label="PAN" name="pan" placeholder="e.g. AABCM1234A" />
                <F label="Phone" name="phone" placeholder="+91 XXXXX XXXXX" />
              </div>
              <div className="form-grid g3 mb-4">
                <div className="form-group">
                  <label>State</label>
                  <select value={form.state} onChange={handleState}>
                    {STATES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <F label="State Code" name="state_code" placeholder="e.g. 33" />
                <F label="Email" name="email" type="email" placeholder="company@email.com" />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full business address..." />
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="card mb-6">
            <div className="card-header"><h3>🏦 Bank Details</h3></div>
            <div className="card-body">
              <div className="form-grid g4">
                <F label="Bank Name" name="bank_name" placeholder="e.g. State Bank of India" />
                <F label="Account Number" name="account_number" placeholder="Account number" />
                <F label="IFSC Code" name="ifsc" placeholder="e.g. SBIN0001234" />
                <F label="Branch" name="branch" placeholder="Branch name" />
              </div>
            </div>
          </div>

          {/* Invoice Settings */}
          <div className="card mb-6">
            <div className="card-header"><h3>🧾 Invoice Settings</h3></div>
            <div className="card-body">
              <div className="form-grid g4">
                <F label="Invoice Prefix" name="invoice_prefix" placeholder="e.g. MRB/2025-26" />
                <F label="Default CGST %" name="cgst_percent" type="number" placeholder="9" />
                <F label="Default SGST %" name="sgst_percent" type="number" placeholder="9" />
              </div>
              <div style={{ marginTop: 12, padding: '10px 14px', background: '#f0f9ff', borderRadius: 6, fontSize: 12, color: 'var(--text2)' }}>
                ℹ️ Invoice numbers will be auto-generated as: <strong>{form.invoice_prefix}/001</strong>, <strong>{form.invoice_prefix}/002</strong>, etc.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? '⏳ Saving...' : '💾 Save All Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
