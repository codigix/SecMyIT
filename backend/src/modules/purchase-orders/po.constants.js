/** Stored statuses: Draft · Submitted · Cancelled. The rest are derived from the sales order. */
export const PO_STATUS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};
export const PO_STATUSES = Object.values(PO_STATUS);

export const CURRENCIES = ['INR', 'USD', 'EUR', 'AED'];

/** How an engagement is delivered and billed. */
export const ENGAGEMENT_TYPES = [
  'Product + Managed Service (Multi-year)',
  'One-time Project',
  'Managed Service (Recurring)',
  'Retainer / Advisory',
  'Training & Awareness',
  'Time & Material',
];

/**
 * Line pricing.
 *  breakup: Product / Licence (A) + OTC / Implementation (B) + Management & Support (C) — as on bank POs
 *  rate:    Quantity × Rate — consulting / testing services
 */
export const PRICING_MODE = { BREAKUP: 'breakup', RATE: 'rate' };

/** Milestones are entered as % of the PO value, or as fixed amounts (e.g. ₹28,41,000 advance). */
export const MILESTONE_BASIS = { PERCENT: 'percent', AMOUNT: 'amount' };

/** Billing units for service lines. */
export const SERVICE_UNITS = ['Licence', 'Lot', 'Device', 'Project', 'Application', 'IP / Host', 'Endpoint', 'User', 'Month', 'Quarter', 'Year', 'Man-day', 'Seat', 'Campaign', 'Audit'];

/** Enough for 3 years billed quarterly plus advance / implementation, or 3 years monthly. */
export const MAX_MILESTONES = 40;

/** Amount-based milestones may differ from the PO value by paise rounding (e.g. 12 × 1,71,083.33). */
export const AMOUNT_TOLERANCE = 1;
