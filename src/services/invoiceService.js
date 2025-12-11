const STORAGE_KEY = 'korauto_invoices';

// Helper to get raw data
const getStore = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

// Helper to save raw data
const setStore = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// Auto-increment logic
const generateIds = (currentStore) => {
    const count = currentStore.length + 1;
    const numStr = String(count).padStart(4, '0');
    return {
        invoice_number: `INV-${numStr}`,
        customer_id: `CUST-${numStr}`
    };
};

// Calculation logic
const calculateInvoiceTotals = (invoice) => {
    const serviceFee = 200; // Fixed

    let transportFee = 0;
    if (invoice.transport_included || invoice.transport_fee > 0) {
        // If checklist is checked OR user manually had a specific transport fee kept
        // Requirement says: "If transport_included is true, default to 350. If false, default to 0."
        // But we also need to respect if data is already there. Let's recalculate based strictly on rules.
        transportFee = invoice.transport_included ? 350 : 0;
    }

    const carPrice = parseFloat(invoice.car_price) || 0;
    const totalAmount = carPrice + serviceFee + transportFee;

    const cashAmount = parseFloat(invoice.cash_amount) || 0;

    // Payment Status Logic
    let invoicePaid = false;
    let paymentStatus = 'Open';

    // "computed as true when cash_amount_paid is true AND (total_amount - cash_amount) is assumed transferred, plus transport_fee_paid is true"
    // Actually, easier logic from req:
    // If invoice_paid is true -> Paid
    // Else if cash_amount_paid OR transport_fee_paid -> Partially Paid
    // Else -> Open

    // However, we need to support the "Computed" logic for invoice_paid.
    // "Better: computed as true when cash_amount_paid is true AND (total_amount - cash_amount) is assumed transferred, plus transport_fee_paid is true"
    // Wait, the requirement says "assumed transferred". This implies we don't track the bank transfer explicitly, just the cash part?
    // Let's stick to the checkboxes:
    // If `invoice_paid` (manual override) is true, then 'Paid'.
    // Otherwise, let's look at the partial checkboxes.

    // Refined Logic based on "Better: computed as true when..."
    const isCashPaid = Boolean(invoice.cash_amount_paid);
    const isTransportPaid = Boolean(invoice.transport_fee_paid);

    // Check if fully paid
    // Let's assume if cash is paid (if any) and transport is paid (if any), and the rest is transfer... 
    // Actually, let's keep it simple as per "Payment details" section options.
    // We will expose a manual 'invoice_paid' toggle BUT also auto-set it if all conditions meet? 
    // Let's just calculate status string.

    if (invoice.invoice_paid) {
        paymentStatus = 'Paid';
        invoicePaid = true;
    } else {
        // Check auto-complete conditions
        // If cash amount is defined and paid, AND transport is paid (or 0), maybe we consider it paid?
        // The prompt says: "computed as true when cash_amount_paid is true AND ... plus transport_fee_paid is true"
        // Let's implement that auto-toggle.
        if (isCashPaid && isTransportPaid) {
            // We assume the rest (transfer) is done? The prompt is slightly ambiguous on "assumed transferred".
            // Let's TRUST the manual `invoice_paid` flag primarily, but maybe default it to true if IsCashPaid && IsTransportPaid?
            // No, safety first. only set status to Partial if checking boxes.

            // Actually, the prompt says: "If invoice_paid is true -> Paid. Else if cash... -> Partially Paid".
            // So I will only set 'Paid' if `invoice_paid` is explicitly true.
            paymentStatus = 'Partially Paid';
        } else if (isCashPaid || isTransportPaid) {
            paymentStatus = 'Partially Paid';
        } else {
            paymentStatus = 'Open';
        }
    }

    return {
        ...invoice,
        service_fee: serviceFee,
        transport_fee: transportFee,
        total_amount: totalAmount,
        invoice_paid: invoicePaid,
        payment_status: paymentStatus
    };
};

const InvoiceService = {
    getAll: () => {
        return getStore().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    getById: (id) => {
        const store = getStore();
        return store.find(inv => inv.id === id);
    },

    create: (formData) => {
        const store = getStore();
        const ids = generateIds(store);

        const now = new Date().toISOString();

        let newInvoice = {
            id: crypto.randomUUID(), // Internal ID
            ...ids, // invoice_number, customer_id
            ...formData,
            created_at: now,
            invoice_date: formData.invoice_date || new Date().toISOString().split('T')[0],
            service_fee: 200, // Explicit default
        };

        // Calculate computed fields
        newInvoice = calculateInvoiceTotals(newInvoice);

        store.push(newInvoice);
        setStore(store);
        return newInvoice;
    },

    update: (id, formData) => {
        const store = getStore();
        const index = store.findIndex(inv => inv.id === id);
        if (index === -1) return null;

        let updatedInvoice = {
            ...store[index],
            ...formData
        };

        // Recalculate
        updatedInvoice = calculateInvoiceTotals(updatedInvoice);

        store[index] = updatedInvoice;
        setStore(store);
        return updatedInvoice;
    },

    delete: (id) => {
        const store = getStore();
        const filtered = store.filter(inv => inv.id !== id);
        setStore(filtered);
    },

    // Format currency helper
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
    }
};

export default InvoiceService;
