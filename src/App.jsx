import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import InvoicesList from './pages/InvoicesList';
import NewInvoice from './pages/NewInvoice';
import InvoiceView from './pages/InvoiceView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/invoices" element={<InvoicesList />} />
        <Route path="/new" element={<NewInvoice />} />
        <Route path="/invoices/:id" element={<InvoiceView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
