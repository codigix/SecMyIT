import { calculateTotals } from './po.calculations.js';

/** One entry of the PO timeline. `status` is the stage label shown in the UI. */
export const trackingEvent = (status, note = '') => ({ status, note, at: new Date().toISOString() });

/**
 * Builds the persisted PO shape from a validated DTO + resolved lookups.
 * Pure function: no I/O.
 */
export function buildPurchaseOrder(dto, { customer, paymentTerm }) {
  return {
    customerId: customer.id,
    customerName: customer.name,
    customerPoNumber: dto.customerPoNumber,
    engagementName: dto.engagementName,
    engagementType: dto.engagementType,
    subject: dto.subject,
    references: dto.references,
    customerContact: dto.customerContact,
    pricingMode: dto.pricingMode,
    milestoneBasis: dto.milestoneBasis,
    poDate: dto.poDate,
    validityDate: dto.validityDate,
    startDate: dto.startDate,
    deliveryDate: dto.deliveryDate,
    currency: dto.currency,
    paymentTermId: paymentTerm.id,
    paymentTermName: paymentTerm.name,
    creditDays: paymentTerm.creditDays,
    terms: dto.terms,
    notes: dto.notes,
    attachment: dto.attachment,
    ...calculateTotals(dto),
  };
}
