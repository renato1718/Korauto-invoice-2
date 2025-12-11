import React, { useEffect, useState, useMemo } from 'react';
import { Layout, Card } from '../components/UI';
import InvoiceService from '../services/invoiceService';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import clsx from 'clsx';

// Register ChartJS
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const KPICard = ({ title, value, subtext, color = 'accent' }) => {
    return (
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: `var(--color-${color})` }}></div>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>{value}</div>
            {subtext && <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{subtext}</div>}
        </div>
    );
};

const Dashboard = () => {
    const [invoices, setInvoices] = useState([]);
    const [stats, setStats] = useState({
        totalAmount: 0,
        paidAmount: 0,
        outstandingAmount: 0,
        pendingCash: 0,
        pendingCashList: [],
        countTotal: 0,
        countPaid: 0,
        countPartial: 0,
        countOpen: 0
    });

    useEffect(() => {
        const data = InvoiceService.getAll();
        setInvoices(data);

        // Calculate Stats
        const s = {
            totalAmount: 0,
            paidAmount: 0,
            outstandingAmount: 0,
            pendingCash: 0,
            pendingCashList: [],
            countTotal: data.length,
            countPaid: 0,
            countPartial: 0,
            countOpen: 0
        };

        data.forEach(inv => {
            s.totalAmount += inv.total_amount;

            // Pending Cash Logic
            if (inv.cash_amount > 0 && !inv.cash_amount_paid) {
                s.pendingCash += inv.cash_amount;
                s.pendingCashList.push(inv);
            }

            if (inv.payment_status === 'Paid') {
                s.paidAmount += inv.total_amount;
                s.countPaid++;
            } else if (inv.payment_status === 'Partially Paid') {
                s.outstandingAmount += inv.total_amount;
                s.countPartial++;
            } else {
                s.outstandingAmount += inv.total_amount; // Open
                s.countOpen++;
            }
        });

        setStats(s);
    }, []);

    // Charts Data
    const statusChartData = useMemo(() => {
        return {
            labels: ['Open', 'Partially Paid', 'Paid'],
            datasets: [
                {
                    data: [stats.countOpen, stats.countPartial, stats.countPaid],
                    backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
                    borderColor: ['rgba(239, 68, 68, 0.2)', 'rgba(245, 158, 11, 0.2)', 'rgba(16, 185, 129, 0.2)'],
                    borderWidth: 1,
                },
            ],
        };
    }, [stats]);

    // Monthly Data
    const trendChartData = useMemo(() => {
        // Group by month
        const months = {}; // 'YYYY-MM' -> amount
        invoices.forEach(inv => {
            const d = new Date(inv.invoice_date);
            const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            months[k] = (months[k] || 0) + inv.total_amount;
        });

        const labels = Object.keys(months).sort();
        const data = labels.map(k => months[k]);

        return {
            labels,
            datasets: [
                {
                    label: 'Total Invoiced (€)',
                    data,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.5)',
                    tension: 0.4
                }
            ]
        };
    }, [invoices]);

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'bottom', labels: { color: '#94a3b8' } },
            title: { display: false }
        },
        scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
    };

    return (
        <Layout>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Dashboard Overview</h1>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <KPICard
                    title="Total Invoiced"
                    value={InvoiceService.formatCurrency(stats.totalAmount)}
                    color="accent"
                    subtext="All time volume"
                />
                <KPICard
                    title="Paid (Est.)"
                    value={InvoiceService.formatCurrency(stats.paidAmount)}
                    color="success"
                    subtext={`${stats.countPaid} invoices fully cleared`}
                />
                <KPICard
                    title="Pending Cash"
                    value={InvoiceService.formatCurrency(stats.pendingCash)}
                    color="warning"
                    subtext={`${stats.pendingCashList.length} payments processing`}
                />
                <KPICard
                    title="Outstanding"
                    value={InvoiceService.formatCurrency(stats.outstandingAmount)}
                    color="danger"
                    subtext="Pending collection"
                />
                <KPICard
                    title="Total Invoices"
                    value={stats.countTotal}
                    color="primary"
                    subtext={`${stats.countOpen} Open | ${stats.countPartial} Partial`}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <Card title="Payment Status Breakdown">
                    <div style={{ maxHeight: '300px', display: 'flex', justifyContent: 'center' }}>
                        <Doughnut data={statusChartData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } } }} />
                    </div>
                </Card>

                <Card title="Invoicing Trend">
                    <div style={{ maxHeight: '300px' }}>
                        <Line data={trendChartData} options={{ maintainAspectRatio: false, ...chartOptions }} />
                    </div>
                </Card>
            </div>

            {/* Pending Cash List */}
            {stats.pendingCashList.length > 0 && (
                <Card title="Pending Cash Collections" className="mb-6">
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                    <th style={{ padding: '0.75rem' }}>Invoice</th>
                                    <th style={{ padding: '0.75rem' }}>Customer</th>
                                    <th style={{ padding: '0.75rem' }}>Car</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Cash Pending</th>
                                    <th style={{ padding: '0.75rem' }}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.pendingCashList.map(inv => (
                                    <tr key={inv.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>{inv.invoice_number}</td>
                                        <td style={{ padding: '0.75rem' }}>{inv.customer_full_name}</td>
                                        <td style={{ padding: '0.75rem' }}>{inv.car_model}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right', color: 'var(--color-warning)', fontWeight: 'bold' }}>
                                            {InvoiceService.formatCurrency(inv.cash_amount)}
                                        </td>
                                        <td style={{ padding: '0.75rem', color: 'var(--color-text-muted)' }}>
                                            {new Date(inv.invoice_date).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </Layout>
    );
};

export default Dashboard;
