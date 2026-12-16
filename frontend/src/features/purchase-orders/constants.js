/** Draft · Submitted are set by the user; In Progress · Completed follow the sales order. */
export const PO_STATUSES = ['Draft', 'Submitted', 'In Progress', 'Completed', 'Cancelled'];

export const CURRENCIES = ['INR', 'USD', 'EUR', 'AED'];

/** How an engagement is delivered and billed (same list as the backend). */
export const ENGAGEMENT_TYPES = [
  'Product + Managed Service (Multi-year)',
  'One-time Project',
  'Managed Service (Recurring)',
  'Retainer / Advisory',
  'Training & Awareness',
  'Time & Material',
];

/** Line pricing, as printed on the customer's PO. */
export const PRICING_MODES = [
  { value: 'breakup', label: 'Product + OTC + Support' },
  { value: 'rate', label: 'Qty × Rate' },
];

/** Milestones as fixed amounts printed on the PO (before GST), or as % of the PO value. */
export const MILESTONE_BASES = [
  { value: 'amount', label: 'Fixed amounts' },
  { value: 'percent', label: 'Percentage' },
];

/** Repeat frequency for generated instalments, in months. */
export const INSTALMENT_EVERY = [
  { value: 1, label: 'Monthly' },
  { value: 3, label: 'Quarterly' },
  { value: 6, label: 'Half-yearly' },
  { value: 12, label: 'Yearly' },
];

export const SERVICE_UNITS = ['Licence', 'Lot', 'Device', 'Project', 'Application', 'IP / Host', 'Endpoint', 'User', 'Month', 'Quarter', 'Year', 'Man-day', 'Seat', 'Campaign', 'Audit'];
export const TAX_RATES = [0, 5, 12, 18, 28];
export const MAX_MILESTONES = 40;
export const AMOUNT_TOLERANCE = 1;
export const PO_VALIDITY_DAYS = 90;

export const DEFAULT_TERMS =
  'GST extra as applicable.\nPayment as per the agreed billing milestones.\nSLA & NDA to be signed before implementation.';
