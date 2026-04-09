import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './styles.css';
import { ToastProvider } from './components/Toast';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Company from './pages/Company';
import Customers from './pages/Customers';
import Products from './pages/Products';
import InvoiceList from './pages/InvoiceList';
import InvoiceForm from './pages/InvoiceForm';
import InvoiceView from './pages/InvoiceView';

function Layout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">{children}</div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Layout>
          <Routes>
            <Route path="/"                    element={<Dashboard />} />
            <Route path="/company"             element={<Company />} />
            <Route path="/customers"           element={<Customers />} />
            <Route path="/products"            element={<Products />} />
            <Route path="/invoices"            element={<InvoiceList />} />
            <Route path="/invoices/new"        element={<InvoiceForm />} />
            <Route path="/invoices/:id"        element={<InvoiceView />} />
            <Route path="/invoices/:id/edit"   element={<InvoiceForm />} />
          </Routes>
        </Layout>
      </ToastProvider>
    </BrowserRouter>
  );
}
