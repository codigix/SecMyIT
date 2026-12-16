import { calculateTotals } from './po.calculations.js';

/** One entry of the PO timeline. `status` is the stage label shown in the UI. */
export const trackingEvent = (status, note = '') => ({ status, note, at: new Date().toISOString() });

/**
 * Builds the persisted PO shape from a validated DTO + resolved lookups.
 * Pure function: no I/O.
 */
/** Days allowed to pay a proforma; used to pre-fill its due date. */
export const DEFAULT_CREDIT_DAYS = 15;

export function buildPurchaseOrder(dto, { customer }) {
  return {
    customerId: customer.id,
    customerName: customer.name,
    customerPoNumber: dto.customerPoNumber,
    engagementName: dto.engagementName,
    engagementType: dto.engagementType,
    subject: dto.subject,
    references: dto.references,
    customerContact: dto.customerContact,
    customerPhone: dto.customerPhone,
    customerEmail: dto.customerEmail,
    pricingMode: dto.pricingMode,
    milestoneBasis: dto.milestoneBasis,
    poDate: dto.poDate,
    receivedDate: dto.receivedDate,
    validityDate: dto.validityDate,
    startDate: dto.startDate,
    deliveryDate: dto.deliveryDate,
    currency: dto.currency,
    // Payment terms are typed as printed on the customer's PO (free text).
    paymentTermName: dto.paymentTermName,
    // Proforma payment due date = PI date + the customer's credit days (customer master).
    creditDays: Number.isInteger(customer?.creditDays) ? customer.creditDays : DEFAULT_CREDIT_DAYS,
    terms: dto.terms,
    notes: dto.notes,
    attachment: dto.attachment,
    ...calculateTotals(dto),
  };
}
