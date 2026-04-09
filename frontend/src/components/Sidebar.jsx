import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const links = [
  { section: 'Overview' },
  { path: '/', label: 'Dashboard', icon: '⊞' },
  { section: 'Billing' },
  { path: '/invoices', label: 'Invoices', icon: '🧾' },
  { path: '/invoices/new', label: 'New Invoice', icon: '➕' },
  { section: 'Masters' },
  { path: '/customers', label: 'Customers', icon: '👥' },
  { path: '/products', label: 'Products', icon: '📦' },
  { section: 'Settings' },
  { path: '/company', label: 'Company Setup', icon: '🏢' },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-badge">GST</div>
        <h1>Billing System</h1>
        <p>Professional Edition</p>
      </div>
      <nav className="sidebar-nav">
        {links.map((l, i) =>
          l.section ? (
            <div key={i} className="nav-section">{l.section}</div>
          ) : (
            <button
              key={l.path}
              className={`nav-item ${pathname === l.path || (l.path !== '/' && pathname.startsWith(l.path) && l.path !== '/invoices/new') ? 'active' : ''}`}
              onClick={() => nav(l.path)}
            >
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </button>
          )
        )}
      </nav>
      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,.1)', fontSize: 11, color: 'rgba(255,255,255,.3)' }}>
        v1.0.0 · MRB Enterprises
      </div>
    </div>
  );
}
