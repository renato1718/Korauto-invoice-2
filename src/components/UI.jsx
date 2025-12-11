import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { FaCar, FaFileInvoice, FaChartPie, FaPlus } from 'react-icons/fa';

export const Button = ({ children, variant = 'primary', className, ...props }) => {
    return (
        <button
            className={clsx('btn', variant === 'primary' ? 'btn-primary' : 'btn-secondary', className)}
            {...props}
        >
            {children}
        </button>
    );
};

export const Input = ({ label, error, className, ...props }) => {
    return (
        <div className={clsx('input-group', className)}>
            {label && <label>{label}</label>}
            <input {...props} />
            {error && <span style={{ color: 'var(--color-danger)', fontSize: '0.75rem' }}>{error}</span>}
        </div>
    );
};

export const Checkbox = ({ label, ...props }) => {
    return (
        <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem' }}>
            <input type="checkbox" style={{ width: 'auto', margin: 0 }} {...props} />
            {label && <label style={{ margin: 0, cursor: 'pointer' }}>{label}</label>}
        </div>
    );
};

export const Card = ({ children, className, title }) => {
    return (
        <div className={clsx('glass-panel', className)} style={{ padding: '1.5rem' }}>
            {title && <h3 style={{ marginBottom: '1rem', color: 'var(--color-text-primary)' }}>{title}</h3>}
            {children}
        </div>
    );
};

export const Layout = ({ children }) => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: FaChartPie },
        { path: '/invoices', label: 'Invoices', icon: FaFileInvoice },
        { path: '/new', label: 'New Invoice', icon: FaPlus },
    ];

    return (
        <div style={{ minHeight: '100vh', paddingBottom: '2rem' }}>
            <nav className="glass-panel" style={{
                position: 'sticky', top: '1rem', margin: '1rem auto', padding: '1rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                zIndex: 50, maxWidth: '1200px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 'bold', fontSize: '1.25rem' }}>
                    <FaCar style={{ color: 'var(--color-accent)' }} />
                    <span>Korauto<span style={{ color: 'var(--color-accent)' }}>.internal</span></span>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    {navItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={clsx('btn', location.pathname === item.path ? 'btn-primary' : 'btn-secondary')}
                        >
                            <item.icon /> {item.label}
                        </Link>
                    ))}
                </div>
            </nav>

            <main className="container">
                {children}
            </main>
        </div>
    );
};
