import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout, Input, Card } from '../components/UI';
import InvoiceService from '../services/invoiceService';
import { FaEye, FaSearch } from 'react-icons/fa';
import clsx from 'clsx';
import { format } from 'date-fns';

const InvoicesList = () => {
    const [invoices, setInvoices] = useState([]);
    const [filteredInvoices, setFilteredInvoices] = useState([]);

    // Filters
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    useEffect(() => {
        // Load initial data
        const data = InvoiceService.getAll();
        setInvoices(data);
        setFilteredInvoices(data);
    }, []);

    useEffect(() => {
        // Filter logic
        let result = invoices;

        if (search) {
            const q = search.toLowerCase();
            result = result.filter(inv =>
                inv.invoice_number.toLowerCase().includes(q) ||
                inv.customer_full_name.toLowerCase().includes(q) ||
                inv.car_model.toLowerCase().includes(q)
            );
        }

        if (statusFilter !== 'All') {
            result = result.filter(inv => inv.payment_status === statusFilter);
        }

        if (dateFrom) {
            result = result.filter(inv => inv.invoice_date >= dateFrom);
        }
        if (dateTo) {
            result = result.filter(inv => inv.invoice_date <= dateTo);
        }

        setFilteredInvoices(result);
    }, [invoices, search, statusFilter, dateFrom, dateTo]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Paid': return 'text-emerald-400'; // Using inline style or class
            case 'Partially Paid': return 'text-amber-400';
            case 'Open': return 'text-red-400';
            default: return 'text-slate-400';
        }
    };

    const getStatusBadgeStyle = (status) => {
        switch (status) {
            case 'Paid': return { background: 'var(--color-success-bg)', color: 'var(--color-success)', border: '1px solid var(--color-success)' };
            case 'Partially Paid': return { background: 'var(--color-warning-bg)', color: 'var(--color-warning)', border: '1px solid var(--color-warning)' };
            case 'Open': return { background: 'var(--color-danger-bg)', color: 'var(--color-danger)', border: '1px solid var(--color-danger)' };
            default: return { background: 'rgba(255,255,255,0.1)', color: '#aaa' };
        }
    };

    return (
        <Layout>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>All Invoices</h1>
                <Link to="/new" className="btn btn-primary">
                    + New Invoice
                </Link>
            </div>

            <Card className="mb-6">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                    <Input
                        label="Search"
                        placeholder="Number, Name, Car..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="input-group">
                        <label>Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="Partially Paid">Partially Paid</option>
                            <option value="Paid">Paid</option>
                        </select>
                    </div>

                    <Input
                        label="From Date"
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                    />

                    <Input
                        label="To Date"
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                    />
                </div>
            </Card>

            <div className="glass-panel" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            <th style={{ padding: '1rem', textAlign: 'left' }}># Invoice</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Date</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Created By</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Cash Paid</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Customer</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Car</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Total</th>
                            <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
                            <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.length > 0 ? (
                            filteredInvoices.map((inv) => (
                                <tr key={inv.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s', cursor: 'pointer' }} className="hover:bg-slate-800/50">
                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{inv.invoice_number}</td>
                                    <td style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>
                                        {format(new Date(inv.invoice_date), 'dd MMM yyyy')}
                                    </td>
                                    <td style={{ padding: '1rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                                        {inv.created_by || '-'}
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold', color: inv.cash_amount > 0 ? 'var(--color-accent)' : 'inherit' }}>
                                        {inv.cash_amount > 0 ? InvoiceService.formatCurrency(inv.cash_amount) : '-'}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div>{inv.customer_full_name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{inv.customer_personal_number}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{inv.car_model}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>
                                        {InvoiceService.formatCurrency(inv.total_amount)}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <span style={{
                                            ...getStatusBadgeStyle(inv.payment_status),
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            whiteSpace: 'nowrap',
                                            display: 'inline-block'
                                        }}>
                                            {inv.payment_status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <Link to={`/invoices/${inv.id}`} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                                            <FaEye />
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No invoices found matching your filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Layout >
    );
};

export default InvoicesList;
