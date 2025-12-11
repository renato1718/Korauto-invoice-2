import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout, Button, Card, Input } from '../components/UI';
import InvoiceService from '../services/invoiceService';
import { FaDownload, FaArrowLeft, FaPrint } from 'react-icons/fa';
import html2pdf from 'html2pdf.js';

const InvoiceView = () => {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const elementRef = useRef(null);

    const [isDownloading, setIsDownloading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({});

    useEffect(() => {
        const inv = InvoiceService.getById(id);
        if (inv) {
            setInvoice(inv);
            setEditForm({
                cash_amount: inv.cash_amount,
                cash_amount_paid: inv.cash_amount_paid,
                transport_fee_paid: inv.transport_fee_paid,
                invoice_paid: inv.invoice_paid
            });
        }
    }, [id]);

    const handleDownloadPdf = () => {
        window.print();
    };

    const handleEditChange = (e) => {
        const { name, value, type, checked } = e.target;
        setEditForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSaveUpdate = (e) => {
        e.preventDefault();
        const updated = InvoiceService.update(invoice.id, {
            ...editForm,
            cash_amount: parseFloat(editForm.cash_amount) || 0
        });
        setInvoice(updated);
        setIsEditing(false);
    };

    if (!invoice) return (
        <Layout>
            <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
                <p>Invoice not found or loading... (ID: {id})</p>
                <Link to="/invoices">Back to list</Link>
            </div>
        </Layout>
    );

    return (
        <Layout>
            {/* Payment Update Modal */}
            {isEditing && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', zIndex: 100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }} className="no-print">
                    <Card style={{ width: '400px', maxWidth: '90%', background: '#1e293b' }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Update Payment Status</h3>
                        <form onSubmit={handleSaveUpdate}>
                            <div style={{ marginBottom: '1rem' }}>
                                <Input
                                    label="Cash Amount Paid (€)"
                                    type="number"
                                    name="cash_amount"
                                    value={editForm.cash_amount}
                                    onChange={handleEditChange}
                                />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        name="cash_amount_paid"
                                        checked={editForm.cash_amount_paid}
                                        onChange={handleEditChange}
                                    />
                                    <span>Cash Amount Received?</span>
                                </label>

                                {invoice.transport_fee > 0 && (
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            name="transport_fee_paid"
                                            checked={editForm.transport_fee_paid}
                                            onChange={handleEditChange}
                                        />
                                        <span>Transport Fee Paid?</span>
                                    </label>
                                )}

                                <div style={{ height: '1px', background: 'var(--color-border)', margin: '0.5rem 0' }}></div>

                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-success)' }}>
                                    <input
                                        type="checkbox"
                                        name="invoice_paid"
                                        checked={editForm.invoice_paid}
                                        onChange={handleEditChange}
                                    />
                                    <span style={{ fontWeight: 'bold' }}>Mark Entire Invoice as FULLY PAID</span>
                                </label>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <Button type="button" variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
                                <Button type="submit">Save Changes</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', '@media print': { display: 'none' } }} className="no-print">
                    <Link to="/invoices" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
                        <FaArrowLeft /> Back
                    </Link>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <Button variant="secondary" onClick={() => setIsEditing(true)}>
                            Edit Payment Status
                        </Button>
                        <Button onClick={handleDownloadPdf}>
                            <FaPrint /> Print / Save as PDF
                        </Button>
                    </div>
                </div>

                {/* Invoice Container - A4 Paper Style - Flexbox Logic */}
                <div id="invoice-container" ref={elementRef} style={{
                    background: 'white',
                    color: 'black',
                    width: '100%',
                    minHeight: '270mm', // Reduced to ensure single page fits
                    padding: '20mm', // Padding to simulate safe area
                    boxSizing: 'border-box',
                    display: 'flex', // Flexbox for vertical spacing
                    flexDirection: 'column',
                    position: 'relative',
                    fontFamily: 'Helvetica, Arial, sans-serif'
                }}>
                    <style>
                        {`
               @media print {
                  .no-print { display: none !important; }
                  nav { display: none !important; } /* Hide the Layout Component Navbar */
                  
                  @page { margin: 0; size: A4; } 
                  body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; background: white; }
                  
                  #invoice-container { 
                      width: 210mm; 
                      min-height: 270mm; /* Reduced height to avoid spillover */
                      height: 290mm; /* Force absolute single page height context */
                      padding: 20mm; 
                      margin: 0; 
                      border: none; 
                      box-shadow: none !important; 
                      box-sizing: border-box;
                      display: flex;
                      flex-direction: column;
                      justify-content: space-between; /* Ensure footer pushes down */
                  }
               }
            `}
                    </style>

                    {/* Content Wrapper that expands */}
                    <div style={{ flex: 1 }}>
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #333', paddingBottom: '20px', marginBottom: '30px' }}>
                            <div>
                                {/* Logo */}
                                <img src="/logo.png" alt="KORAUTO" style={{ maxWidth: '140px', marginBottom: '15px', marginTop: '-10px', display: 'block' }} />

                                <div style={{ fontSize: '12px', lineHeight: '1.6', color: '#555', marginTop: '10px' }}>
                                    <strong>RG SHPK</strong><br />
                                    <strong>Nr Biznesit :</strong> 810062092<br />
                                    <strong>Rr. Dardania nr 191</strong><br />
                                    <strong>Phone:</strong> +383 48 181 116<br />
                                    <strong>Raiffeisen Bank :</strong> 1501080002435404
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333', letterSpacing: '2px' }}>INVOICE</div>
                                <div style={{ fontSize: '14px', marginTop: '10px' }}>
                                    #{invoice.invoice_number}
                                </div>
                                <div style={{ fontSize: '14px' }}>
                                    Date: {new Date(invoice.invoice_date).toLocaleDateString('de-DE')}
                                </div>
                                <div style={{ fontSize: '12px', marginTop: '5px', color: '#666' }}>
                                    Cust ID: {invoice.customer_id}
                                </div>
                            </div>
                        </div>

                        {/* Bill To */}
                        <div style={{ marginBottom: '40px' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', color: '#666', marginBottom: '5px' }}>Bill To:</h3>
                            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{invoice.customer_full_name}</div>
                            <div>{invoice.customer_address}</div>
                            <div>ID: {invoice.customer_personal_number}</div>
                        </div>

                        {/* Items Table */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #ddd', textAlign: 'left' }}>
                                    <th style={{ padding: '10px', textTransform: 'uppercase', fontSize: '12px', color: '#666' }}>Description</th>
                                    <th style={{ padding: '10px', textAlign: 'right', textTransform: 'uppercase', fontSize: '12px', color: '#666' }}>Qty</th>
                                    <th style={{ padding: '10px', textAlign: 'right', textTransform: 'uppercase', fontSize: '12px', color: '#666' }}>Unit Price</th>
                                    <th style={{ padding: '10px', textAlign: 'right', textTransform: 'uppercase', fontSize: '12px', color: '#666' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* Car Logic */}
                                <tr style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '12px 10px' }}>
                                        <strong>{invoice.car_model}</strong>
                                        <div style={{ fontSize: '12px', color: '#666' }}>VIN: {invoice.body_car_number}</div>
                                    </td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right' }}>1</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right' }}>{InvoiceService.formatCurrency(invoice.car_price - (invoice.cash_amount || 0))}</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right', fontWeight: 'bold' }}>{InvoiceService.formatCurrency(invoice.car_price - (invoice.cash_amount || 0))}</td>
                                </tr>

                                {/* Service Fee */}
                                <tr style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '12px 10px' }}>Processing & Service Fee</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right' }}>1</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right' }}>{InvoiceService.formatCurrency(invoice.service_fee)}</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right', fontWeight: 'bold' }}>{InvoiceService.formatCurrency(invoice.service_fee)}</td>
                                </tr>

                                {/* Transport Fee - Conditional */}
                                {invoice.transport_fee > 0 && (
                                    <tr style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '12px 10px' }}>Transport Fee</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right' }}>1</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right' }}>{InvoiceService.formatCurrency(invoice.transport_fee)}</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontWeight: 'bold' }}>{InvoiceService.formatCurrency(invoice.transport_fee)}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {/* Totals */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                            <div style={{ minWidth: '250px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderTop: '2px solid #333', fontSize: '18px', fontWeight: 'bold' }}>
                                    <span>Total:</span>
                                    <span>{InvoiceService.formatCurrency(invoice.total_amount - (invoice.cash_amount || 0))}</span>
                                </div>
                            </div>
                        </div>

                        {/* Notes */}
                        {invoice.notes && (
                            <div style={{ marginTop: '50px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                                <div style={{ fontSize: '13px', color: '#777', fontStyle: 'italic' }}>
                                    Notes: {invoice.notes}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer - Signatures (Pushed to bottom by Flex) */}
                    <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '10px' }}>
                            {/* Company Stamp/Signature (Left) */}
                            <div style={{ textAlign: 'center', position: 'relative' }}>
                                <img src="/stamp.png" alt="Stamp" style={{ width: '200px', display: 'block', marginBottom: '-40px', marginLeft: 'auto', marginRight: 'auto', opacity: 0.9 }} />
                                <div style={{ borderTop: '2px solid #333', width: '250px', marginTop: '5px' }}></div>
                                <div style={{ fontSize: '14px', fontWeight: 'bold', marginTop: '5px' }}>KORAUTO</div>
                            </div>

                            {/* Client Signature (Right) */}
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ borderTop: '2px solid #333', width: '250px', marginTop: '10px' }}></div>
                                <div style={{ fontSize: '14px', fontWeight: 'bold', marginTop: '5px' }}>Client Signature</div>
                            </div>
                        </div>

                        <div style={{ textAlign: 'center', fontSize: '12px', color: '#aaa', marginTop: '20px' }}>
                            Thank you for your business!
                        </div>
                    </div>
                </div>
            </div>
        </Layout >
    );
};

export default InvoiceView;
