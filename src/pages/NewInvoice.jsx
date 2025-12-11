import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Input, Button, Checkbox } from '../components/UI';
import InvoiceService from '../services/invoiceService';

const NewInvoice = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        invoice_date: new Date().toISOString().split('T')[0],
        customer_full_name: '',
        customer_personal_number: '',
        customer_address: '',
        car_model: '',
        car_price: '',
        body_car_number: '',
        service_fee: 200,
        transport_included: false,
        transport_fee: 350, // default value for input
        cash_amount: '',
        cash_amount_paid: false,
        transport_fee_paid: false,
        notes: '',
        created_by: '' // New field
    });

    const [totals, setTotals] = useState({
        total: 0,
        transport_fee_final: 0
    });

    // Calculate totals for live preview
    useEffect(() => {
        const carPrice = parseFloat(formData.car_price) || 0;
        const serviceFee = parseFloat(formData.service_fee) || 0;

        // Logic: If included, use the transport_fee value (350 or user edit). If not, 0.
        const transportFee = formData.transport_included ? (parseFloat(formData.transport_fee) || 0) : 0;

        setTotals({
            transport_fee_final: transportFee,
            total: carPrice + serviceFee + transportFee
        });
    }, [formData.car_price, formData.service_fee, formData.transport_included, formData.transport_fee]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.customer_full_name || !formData.car_model || !formData.car_price) {
            alert('Please fill in required fields');
            return;
        }

        const newInvoice = InvoiceService.create({
            ...formData,
            car_price: parseFloat(formData.car_price),
            service_fee: parseFloat(formData.service_fee),
            transport_fee: parseFloat(formData.transport_fee),
            cash_amount: parseFloat(formData.cash_amount) || 0
        });

        // Navigate to view
        navigate(`/invoices/${newInvoice.id}`);
    };

    return (
        <Layout>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>New Invoice</h1>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Customer Details */}
                    <Card title="Customer Details" className="mb-6" style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Input
                                label="Full Name (First & Last) *"
                                name="customer_full_name"
                                value={formData.customer_full_name}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Personal ID Number"
                                name="customer_personal_number"
                                value={formData.customer_personal_number}
                                onChange={handleChange}
                                placeholder="e.g. 1234567890"
                            />
                        </div>
                        <Input
                            label="Address"
                            name="customer_address"
                            value={formData.customer_address}
                            onChange={handleChange}
                            style={{ marginTop: '0.5rem' }}
                        />
                    </Card>

                    {/* Car Details */}
                    <Card title="Car Details" className="mb-6" style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Input
                                label="Car Model *"
                                name="car_model"
                                value={formData.car_model}
                                onChange={handleChange}
                                placeholder="e.g. Audi Q5"
                                required
                            />
                            <Input
                                label="VIN / Body Number"
                                name="body_car_number"
                                value={formData.body_car_number}
                                onChange={handleChange}
                            />
                        </div>
                        <div style={{ marginTop: '1rem' }}>
                            <Input
                                label="Car Price (€) *"
                                type="number"
                                name="car_price"
                                value={formData.car_price}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </Card>

                    {/* Payment & Computed */}
                    <Card title="Fees & Payment" className="mb-6" style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'start' }}>
                            <div>
                                <Input
                                    label="Service Fee (€)"
                                    type="number"
                                    name="service_fee"
                                    value={formData.service_fee}
                                    onChange={handleChange}
                                    readOnly
                                    style={{ opacity: 0.7 }}
                                />

                                <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <Checkbox
                                        label="Include Transport Fee?"
                                        name="transport_included"
                                        checked={formData.transport_included}
                                        onChange={handleChange}
                                    />

                                    {formData.transport_included && (
                                        <Input
                                            label="Transport Fee Check (€)"
                                            type="number"
                                            name="transport_fee"
                                            value={formData.transport_fee}
                                            onChange={handleChange}
                                            style={{ marginTop: '0.5rem' }}
                                        />
                                    )}
                                </div>
                            </div>

                            <div style={{ background: 'var(--color-bg-card)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                                <h4 style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Estimated Total</h4>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-accent)', margin: '0.5rem 0' }}>
                                    {InvoiceService.formatCurrency(totals.total)}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                    Includes Car + Service {totals.transport_fee_final > 0 && `+ Transport (${totals.transport_fee_final}€)`}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
                            <Input
                                label="Cash Amount Paid (€)"
                                type="number"
                                name="cash_amount"
                                value={formData.cash_amount}
                                onChange={handleChange}
                                placeholder="Amount paid in cash"
                            />

                            <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
                                <Checkbox
                                    label="Cash Received?"
                                    name="cash_amount_paid"
                                    checked={formData.cash_amount_paid}
                                    onChange={handleChange}
                                />
                                <Checkbox
                                    label="Transport Paid?"
                                    name="transport_fee_paid"
                                    checked={formData.transport_fee_paid}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div style={{ marginTop: '1rem' }}>
                            <Input
                                label="Internal Notes"
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                placeholder="Optional notes..."
                            />
                            <Input
                                label="Invoice Date"
                                type="date"
                                name="invoice_date"
                                value={formData.invoice_date}
                                onChange={handleChange}
                                style={{ marginTop: '1rem' }}
                            />
                            <Input
                                label="Created By (Internal)"
                                name="created_by"
                                value={formData.created_by}
                                onChange={handleChange}
                                placeholder="Your Name"
                                style={{ marginTop: '1rem' }}
                            />
                        </div>
                    </Card>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        <Button type="button" variant="secondary" onClick={() => navigate('/invoices')}>Cancel</Button>
                        <Button type="submit" style={{ minWidth: '150px' }}>Create Invoice</Button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default NewInvoice;
