import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { invoices as invAPI, company as coAPI } from '../utils/api';
import { useToast } from '../components/Toast';

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';
}

const COPY_TYPES = [
  { label: 'ORIGINAL FOR BUYER', color: '#1e3a5f' },
  { label: 'DUPLICATE FOR TRANSPORTER', color: '#7c3aed' },
  { label: 'TRIPLICATE FOR SUPPLIER', color: '#0f766e' },
  { label: 'OFFICE COPY', color: '#b45309' },
];

export default function InvoiceView() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [inv, setInv] = useState(null);
  const [co, setCo] = useState(null);
  const [copies, setCopies] = useState(1);
  const [delModal, setDelModal] = useState(false);
  const printRef = useRef();

  useEffect(() => {
    invAPI.get(id).then(r => setInv(r.data)).catch(() => toast('Invoice not found', 'error'));
    coAPI.get().then(r => setCo(r.data)).catch(() => {});
  }, [id]);

  const handleDelete = async () => {
    try { await invAPI.delete(id); toast('Invoice deleted'); nav('/invoices'); }
    catch { toast('Delete failed', 'error'); }
  };

  const handlePrint = () => window.print();

  if (!inv || !co) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--text2)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <p>Loading invoice...</p>
        </div>
      </div>
    );
  }

  const taxTotal = Number(inv.cgst_amount) + Number(inv.sgst_amount);
  const showCopies = COPY_TYPES.slice(0, copies);

  return (
    <div>
      {/* Toolbar - hidden on print */}
      <div className="topbar no-print">
        <h2>🧾 Invoice — {inv.invoice_number}</h2>
        <div className="topbar-actions">
          <select
            value={copies}
            onChange={e => setCopies(Number(e.target.value))}
            style={{ padding: '9px 13px', border: '1.5px solid var(--border)', borderRadius: 6, fontSize: 13, fontFamily: 'Outfit,sans-serif', marginRight: 4 }}
          >
            <option value={1}>1 Copy (Original)</option>
            <option value={2}>2 Copies</option>
            <option value={3}>3 Copies</option>
            <option value={4}>4 Copies (All)</option>
          </select>
          <button className="btn btn-outline" onClick={() => nav(`/invoices/${id}/edit`)}>✏️ Edit</button>
          <button className="btn btn-primary" onClick={handlePrint}>🖨️ Print / PDF</button>
          <button className="btn btn-danger" onClick={() => setDelModal(true)}>🗑 Delete</button>
        </div>
      </div>

      <div className="page-body" ref={printRef}>
        {showCopies.map((copy, ci) => (
          <div key={ci} className="invoice-print-page" style={{
            background: 'white',
            border: '1px solid #ccc',
            marginBottom: ci < showCopies.length - 1 ? 32 : 0,
            pageBreakAfter: ci < showCopies.length - 1 ? 'always' : 'auto',
            fontFamily: "'Outfit', sans-serif",
            fontSize: 13,
            color: '#111',
            position: 'relative',
          }}>

            {/* Top color bar */}
            <div style={{ height: 5, background: `linear-gradient(90deg, ${copy.color} 0%, #c9a84c 100%)` }} />

            {/* Copy label strip */}
            <div style={{
              background: copy.color, color: 'white',
              textAlign: 'center', padding: '5px',
              fontSize: 10, fontWeight: 700, letterSpacing: 3,
            }}>{copy.label}</div>

            <div style={{ padding: '16px 24px' }}>

              {/* Header: Company + Invoice Title */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: `2px solid ${copy.color}`, paddingBottom: 14, marginBottom: 14 }}>
                <div style={{ flex: 1 }}>
                  {co.logo_path && (
                    <img src={`/uploads/${co.logo_path}`} alt="logo" style={{ height: 48, objectFit: 'contain', marginBottom: 6, display: 'block' }} />
                  )}
                  <h2 style={{ fontSize: 20, fontWeight: 900, color: copy.color, letterSpacing: 1, margin: 0 }}>{co.name}</h2>
                  <div style={{ fontSize: 11, color: '#555', marginTop: 4, lineHeight: 1.7 }}>
                    {co.address && <div>{co.address}</div>}
                    {co.gstin && <div><strong>GSTIN:</strong> {co.gstin}</div>}
                    {co.pan && <div><strong>PAN:</strong> {co.pan}</div>}
                    {co.phone && <div><strong>Ph:</strong> {co.phone}{co.email ? `  |  ${co.email}` : ''}</div>}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h1 style={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: 2, margin: 0, textTransform: 'uppercase' }}>TAX INVOICE</h1>
                  <div style={{ fontSize: 11, color: '#555', marginTop: 8, lineHeight: 1.9 }}>
                    <div><strong>Invoice No:</strong> <span style={{ fontFamily: 'DM Mono,monospace', fontWeight: 700, color: copy.color }}>{inv.invoice_number}</span></div>
                    <div><strong>Date:</strong> {fmtDate(inv.invoice_date)}</div>
                    {co.state && <div><strong>State:</strong> {co.state} <strong>Code:</strong> {co.state_code}</div>}
                  </div>
                </div>
              </div>

              {/* Buyer Details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div style={{ border: '1px solid #ddd', padding: '10px 12px' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: copy.color, marginBottom: 6, textTransform: 'uppercase', borderBottom: '1px solid #eee', paddingBottom: 4 }}>Bill To / Buyer</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{inv.customer_name}</div>
                  {inv.company_name && <div style={{ fontSize: 11, color: '#555' }}>{inv.company_name}</div>}
                  {inv.customer_address && <div style={{ fontSize: 11, color: '#555', marginTop: 3 }}>{inv.customer_address}</div>}
                  {inv.customer_gstin && <div style={{ fontSize: 11, marginTop: 3 }}><strong>GSTIN:</strong> <span style={{ fontFamily: 'DM Mono,monospace' }}>{inv.customer_gstin}</span></div>}
                  {inv.customer_state && <div style={{ fontSize: 11 }}><strong>State:</strong> {inv.customer_state}</div>}
                  {inv.customer_phone && <div style={{ fontSize: 11 }}><strong>Ph:</strong> {inv.customer_phone}</div>}
                </div>
                <div style={{ border: '1px solid #ddd', padding: '10px 12px' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: copy.color, marginBottom: 6, textTransform: 'uppercase', borderBottom: '1px solid #eee', paddingBottom: 4 }}>Payment Info</div>
                  <div style={{ fontSize: 11, lineHeight: 1.9 }}>
                    <div><strong>Mode:</strong> {inv.pay_mode || 'Bank Transfer'}</div>
                    {co.bank_name && <div><strong>Bank:</strong> {co.bank_name}</div>}
                    {co.account_number && <div><strong>A/C No:</strong> <span style={{ fontFamily: 'DM Mono,monospace' }}>{co.account_number}</span></div>}
                    {co.ifsc && <div><strong>IFSC:</strong> <span style={{ fontFamily: 'DM Mono,monospace' }}>{co.ifsc}</span></div>}
                    {co.branch && <div><strong>Branch:</strong> {co.branch}</div>}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 12 }}>
                <thead>
                  <tr style={{ background: copy.color }}>
                    {['Sl.No', 'Description of Goods / Services', 'HSN/SAC', 'Qty', 'Unit', 'Rate (₹)', 'Amount (₹)'].map((h, i) => (
                      <th key={i} style={{
                        color: 'white', padding: '8px 10px',
                        textAlign: i >= 5 ? 'right' : i === 2 || i === 3 || i === 4 ? 'center' : 'left',
                        fontSize: 10, fontWeight: 700, letterSpacing: 1, whiteSpace: 'nowrap'
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inv.items.map((item, i) => (
                    <tr key={i} style={{ background: i % 2 === 1 ? '#f9fafb' : 'white' }}>
                      <td style={{ padding: '7px 10px', textAlign: 'center', borderBottom: '1px solid #eee', color: '#555' }}>{i + 1}</td>
                      <td style={{ padding: '7px 10px', borderBottom: '1px solid #eee', fontWeight: 600 }}>{item.product_name}</td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace', fontSize: 11 }}>{item.hsn_sac || '—'}</td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace' }}>{item.quantity}</td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', borderBottom: '1px solid #eee' }}>{item.unit}</td>
                      <td style={{ padding: '7px 10px', textAlign: 'right', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace' }}>₹ {Number(item.rate).toFixed(2)}</td>
                      <td style={{ padding: '7px 10px', textAlign: 'right', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace', fontWeight: 600 }}>₹ {Number(item.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                  {/* Empty rows for visual padding */}
                  {inv.items.length < 5 && Array.from({ length: 5 - inv.items.length }).map((_, i) => (
                    <tr key={`empty-${i}`}>
                      {Array(7).fill(null).map((_, j) => (
                        <td key={j} style={{ padding: '7px 10px', borderBottom: '1px solid #eee' }}>&nbsp;</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals + Tax Breakup */}
              <div style={{ display: 'flex', gap: 14, marginBottom: 12 }}>
                {/* Tax breakup */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: copy.color, marginBottom: 6, textTransform: 'uppercase' }}>Tax Breakup</div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, border: '1px solid #ddd' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc' }}>
                        {['Tax Type', 'Taxable Amt', 'Rate %', 'Tax Amt'].map(h => (
                          <th key={h} style={{ padding: '6px 8px', textAlign: 'right', fontSize: 9, fontWeight: 700, color: '#555', letterSpacing: 1, borderBottom: '1px solid #ddd' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ padding: '6px 8px', textAlign: 'right', borderBottom: '1px solid #eee', fontWeight: 600 }}>CGST</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace' }}>₹ {Number(inv.subtotal).toFixed(2)}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace' }}>{inv.cgst_percent}%</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', borderBottom: '1px solid #eee', fontFamily: 'DM Mono,monospace', fontWeight: 600 }}>₹ {Number(inv.cgst_amount).toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}>SGST</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'DM Mono,monospace' }}>₹ {Number(inv.subtotal).toFixed(2)}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'DM Mono,monospace' }}>{inv.sgst_percent}%</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'DM Mono,monospace', fontWeight: 600 }}>₹ {Number(inv.sgst_amount).toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Amount summary */}
                <div style={{ width: 260 }}>
                  <div style={{ border: '1px solid #ddd' }}>
                    {[
                      ['Subtotal', `₹ ${Number(inv.subtotal).toFixed(2)}`],
                      ['CGST', `₹ ${Number(inv.cgst_amount).toFixed(2)}`],
                      ['SGST', `₹ ${Number(inv.sgst_amount).toFixed(2)}`],
                      ['Total Tax', `₹ ${taxTotal.toFixed(2)}`],
                      ['Round Off', `${Number(inv.round_off) >= 0 ? '+' : ''}${Number(inv.round_off).toFixed(2)}`],
                    ].map(([l, v]) => (
                      <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', borderBottom: '1px solid #eee', fontSize: 11 }}>
                        <span style={{ color: '#555' }}>{l}</span>
                        <span style={{ fontFamily: 'DM Mono,monospace', fontWeight: 500 }}>{v}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: copy.color }}>
                      <span style={{ color: 'rgba(255,255,255,.85)', fontWeight: 700, fontSize: 13 }}>Grand Total</span>
                      <span style={{ fontFamily: 'DM Mono,monospace', fontWeight: 900, color: '#fbbf24', fontSize: 16 }}>₹ {Number(inv.grand_total).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Amount in Words */}
              <div style={{ border: '1px solid #ddd', padding: '8px 12px', marginBottom: 12, background: '#fffbeb', fontSize: 11 }}>
                <strong style={{ color: '#92400e', fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase' }}>Amount in Words: </strong>
                <span style={{ fontWeight: 600, fontStyle: 'italic', color: '#78350f' }}>{inv.amount_in_words}</span>
              </div>

              {/* Declaration */}
              <div style={{ border: '1px solid #ddd', padding: '8px 12px', marginBottom: 14, fontSize: 10, color: '#555', lineHeight: 1.6 }}>
                <strong>Declaration:</strong> We declare that this invoice shows the actual price of the goods/services described and that all particulars are true and correct.
                {co.bank_name && (
                  <div style={{ marginTop: 4 }}>
                    <strong>Bank:</strong> {co.bank_name} | <strong>A/C:</strong> {co.account_number} | <strong>IFSC:</strong> {co.ifsc}
                    {co.branch ? ` | Branch: ${co.branch}` : ''}
                  </div>
                )}
                {inv.notes && <div style={{ marginTop: 4 }}><strong>Note:</strong> {inv.notes}</div>}
              </div>

              {/* Footer: Signature */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #ddd', paddingTop: 12 }}>
                <div style={{ fontSize: 10, color: '#777' }}>
                  <div style={{ fontWeight: 700, marginBottom: 3 }}>Terms & Conditions:</div>
                  <div>1. Goods once sold will not be taken back.</div>
                  <div>2. Interest @18% p.a. on overdue amounts.</div>
                  <div>3. Subject to local jurisdiction only.</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ marginBottom: 4, fontSize: 11, color: '#555' }}>For <strong>{co.name}</strong></div>
                  <div style={{ width: 160, height: 50, border: '1px dashed #ccc', marginBottom: 4, background: '#fafafa' }}>
                    <div style={{ textAlign: 'center', paddingTop: 16, fontSize: 9, color: '#aaa' }}>STAMP / SEAL</div>
                  </div>
                  <div style={{ borderTop: '1.5px solid #111', width: 160, paddingTop: 5, marginLeft: 'auto' }}></div>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 600 }}>Authorised Signatory</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {delModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>🗑 Delete Invoice?</h3>
            <p>Invoice <strong>{inv.invoice_number}</strong> will be permanently deleted. This cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDelModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete Invoice</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .main-content { margin-left: 0 !important; }
          .sidebar { display: none !important; }
          .page-body { padding: 0 !important; }
          .topbar { display: none !important; }
          body { background: white !important; }
          .invoice-print-page { border: none !important; box-shadow: none !important; margin-bottom: 0 !important; }
        }
      `}</style>
    </div>
  );
}
