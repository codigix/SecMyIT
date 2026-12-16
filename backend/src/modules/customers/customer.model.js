/** Billing party printed on PIs, receipts and invoices (snapshotted so old documents never change). */
export const toBillTo = (customer) => ({
  name: customer.name,
  address: customer.address || '',
  city: customer.city || '',
  gstin: customer.gstin || '',
  email: customer.email || '',
});
