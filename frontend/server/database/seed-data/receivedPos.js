/**
 * Purchase orders actually received from customers, entered exactly as printed.
 *  - Prerana Co-op Bank, Pune  — Ref. Prerana Bank/Head office/IT/25-26/27-371, 24/06/2025, ₹52,84,000 + GST
 *  - Vishwas Co-op Bank, Nashik — Ref. HO/IT/159/2025-26, 27/10/2025, ₹48,36,000 + GST ₹8,70,480 = ₹57,06,480
 * Both use the "breakup" pricing (Product A + OTC B + Management & Support C) and amount-based milestones.
 */

const line = ({ description, oem = '', coverage, qty = 1, unit = 'Licence', product = 0, otc = 0, support = 0, sac = '997331', serviceId = '', category = '' }) => ({
  serviceId, category, description, oem, coverage, sac, quantity: qty, unit, termYears: 3, unitPrice: 0,
  productCost: product, otcCost: otc, supportCost: support, taxPercent: 18,
});
const PRODUCTS = 'Security Products (Licence + Support)';
const MANAGED = 'Managed Security Services';
const MANAGED_IT = 'Managed IT Infrastructure';

/** Adds months to an ISO date (day kept; used for quarterly / yearly instalments). */
const addMonths = (iso, months) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
};

// ---------------------------------------------------------------- Prerana
const PRERANA_QUARTER = 171083.33; // ₹20,53,000 ÷ 12, as printed on the PO

export const preranaPo = {
  customerId: 'c-prerana',
  customerPoNumber: 'Prerana Bank/Head office/IT/25-26/27-371',
  engagementName: 'Cybersecurity Products – Implementation, Configuration & Support (3 Years)',
  engagementType: 'Product + Managed Service (Multi-year)',
  subject: 'Purchase Order for Cybersecurity Product implementation configuration and support',
  references: 'Revised proposal mail dated 21/06/2025.\nSanction in Board of Directors meeting dated 24/06/2025.',
  customerContact: 'Chief Executive Officer, Prerana Co-op Bank Ltd · Head Office, Thergaon, Pune · 9075028001 / 02',
  poDate: '2025-06-24',
  validityDate: '',
  startDate: '2025-06-24',
  deliveryDate: '2028-06-23',
  currency: 'INR',
  pricingMode: 'breakup',
  items: [
    line({ description: 'Email Phishing Simulation', oem: 'Sophos Phish Threat', coverage: '75 Email Addresses', qty: 75, unit: 'User', product: 245000, serviceId: 'prd-phish', category: PRODUCTS }),
    line({ description: 'PAM (Privileged Access Management)', oem: 'Sectona PAM', coverage: 'Firewalls - 17, Servers - 10, Users - 5 (35 devices, 5 users)', product: 710000, serviceId: 'prd-pam', category: PRODUCTS }),
    line({ description: 'Anti-Phishing Anti-Rogue Monitoring Service', oem: 'TIKAJ Essential Guard', coverage: '1 Website, 2 Mobile Apps, 1 BIN', product: 710000, serviceId: 'prd-antiphishing', category: PRODUCTS }),
    line({ description: 'SOC Monitoring Service (24x7)', coverage: '17 Firewalls, 10 Servers (35 devices)', unit: 'Lot', support: 1565000, sac: '998316', serviceId: 'svc-soc', category: MANAGED }),
    line({ description: 'NOC Monitoring Service (24x7)', coverage: '17 Firewalls, 10 Servers · single user dashboard', unit: 'Lot', support: 863000, sac: '998316', serviceId: 'mit-noc', category: MANAGED_IT }),
    line({ description: 'Active Directory (ADDS Service)', coverage: '10 Servers / 150 Users · non-comprehensive AD management SLA', unit: 'Lot', sac: '998316', serviceId: 'mit-ad', category: MANAGED_IT }),
    line({ description: 'Service Management', coverage: '170 End Users', unit: 'Lot', support: 562000, sac: '998316', serviceId: 'prd-servicedesk', category: PRODUCTS }),
    line({ description: 'Network Management', coverage: '17 Firewalls', unit: 'Lot', support: 629000, sac: '998316', serviceId: 'mit-network', category: MANAGED_IT }),
  ],
  paymentTermId: 'pt-custom',
  milestoneBasis: 'amount',
  milestones: [
    { name: 'Advance along with PO', taxableAmount: 2841000, dueDate: '2025-06-24' },
    { name: 'After successful product implementation', taxableAmount: 390000, dueDate: '2025-09-30' },
    ...Array.from({ length: 12 }, (_, i) => ({ name: `Quarterly support in advance – Q${i + 1} of 12`, taxableAmount: PRERANA_QUARTER, dueDate: addMonths('2025-07-01', i * 3) })),
  ],
  terms: [
    '1. License validity: 3 years.',
    '2. GST extra as applicable.',
    '3. Payment: Rs. 28,41,000 advance along with PO; Rs. 3,90,000 after successful product implementation; remaining Rs. 20,53,000 paid in advance quarterly, Rs. 1,71,083.33 for 3 years.',
    '4. SLA & NDA (Right to Audit) agreement required before implementation.',
    '5. The PO number must be quoted on all delivery challans, invoices & correspondence. Original invoice to be submitted at the Head Office address.',
    '6. Commitments: overview presentation in IT Committee / RBI / BOM meetings; compliance support; compliance documentation (configurations, logs, implementation records, hardening reports, cyber security policies); product training to bank staff and cyber security awareness training to staff & directors.',
  ].join('\n'),
  notes: 'Encl: Scope of Product, Services & Work. SOC log retention 180 days as per RBI CSF.',
};

// ---------------------------------------------------------------- Vishwas
const vishwasLine = (description, oem, coverage, product, extra = {}) =>
  line({ description, oem, coverage, product, otc: 25000, support: 25000, category: PRODUCTS, ...extra });

export const vishwasPo = {
  customerId: 'c-vishwas',
  customerPoNumber: 'HO/IT/159/2025-26',
  engagementName: 'IT Products with OTC and 3-Year Management & Support',
  engagementType: 'Product + Managed Service (Multi-year)',
  subject: 'P.O. For IT Products',
  references: '1) As per your revised quotation dt. 20.10.2025.\n2) Meeting held in head office on 18.10.2025 regarding Information Technology Services of your firm to the bank.',
  customerContact: 'Swapnil Subhash Yeola, IT Manager · 8380010880 · swapnil.yeola@vishwasbank.com\nSachin Omkar Makode, Sr. Manager IT · 8380016407 · sachin.makode@vishwasbank.com',
  poDate: '2025-10-27',
  validityDate: '',
  startDate: '2025-10-27',
  deliveryDate: '2028-10-26',
  currency: 'INR',
  pricingMode: 'breakup',
  items: [
    vishwasLine('Anti-Phishing & Anti-Rogue Protection', 'TIKAJ Essential Guard', 'Web - 1, Domain - 1, BIN - 1, Mobile App - 1 Android + 1 iOS', 700000, { serviceId: 'prd-antiphishing' }),
    vishwasLine('Patch Management System', 'ManageEngine Patch Manager Plus', 'Server - 5, Endpoint - 130', 549998, { serviceId: 'prd-patch' }),
    vishwasLine('Asset Management System', 'ManageEngine IT Asset Management', 'Users - 5, Endpoint - 150', 570449, { serviceId: 'prd-asset' }),
    vishwasLine('Incident Management', 'ManageEngine ServiceDesk Plus', 'Users - 5, 150 Endpoints', 530149, { serviceId: 'prd-servicedesk' }),
    vishwasLine('Data Loss Prevention (DLP)', 'ManageEngine Endpoint DLP Plus', 'Server - 5, Endpoint - 130', 545897, { serviceId: 'prd-dlp' }),
    vishwasLine('Data Classification & Tagging (DCT)', 'Klassify Data Classification Suite', 'Endpoint - 130', 553507, { serviceId: 'prd-dct', qty: 130, unit: 'Endpoint' }),
    vishwasLine('Email Phishing Simulation (60 Emails)', 'Sophos Phish Threat', 'Email - 60', 150000, { serviceId: 'prd-phish', qty: 60, unit: 'User' }),
    vishwasLine('Privileged Access Management (PAM)', 'Sectona PAM', 'Firewall - 19, Server - 5 (3 AWS, 2 New), IT User Count - 5', 836000, { serviceId: 'prd-pam' }),
  ],
  paymentTermId: 'pt-custom',
  milestoneBasis: 'amount',
  // The PO states the total only; this schedule is the working assumption (edit as agreed with the bank).
  milestones: [
    { name: 'Product licences + OTC on implementation', taxableAmount: 4636000, dueDate: '2025-12-15' },
    { name: 'Management & Support – Year 1', taxableAmount: 66666.67, dueDate: '2025-12-15' },
    { name: 'Management & Support – Year 2', taxableAmount: 66666.67, dueDate: '2026-10-27' },
    { name: 'Management & Support – Year 3', taxableAmount: 66666.66, dueDate: '2027-10-27' },
  ],
  terms: [
    '1. Bank will transfer Rs. 48,36,000 + GST 18% Rs. 8,70,480 = Rs. 57,06,480 (Rupees Fifty Seven Lakhs Six Thousand Four Hundred Eighty only) for IT services maintenance for 3 years.',
    '2. Comply with vendor risk management under RBI CSF (Graded Approach circular 31/12/2019, DCBS.CO.PCB.Cir.No1/18.01.000/2018-19); future RBI updates to be provided free of cost.',
    '3-6. Services delivered in time with assured service levels; periodic reports; monthly review reports; resources deployed when necessary.',
    '7. Sign NDA and Service Level Agreement (SLA); police verification for all deployed resources.',
    '8-10. Resources abide by the code of conduct, no claim of permanency; maintenance of deployed servers, services and products is the vendor\'s responsibility.',
    '11-12. Governed by the laws of India; amendments in writing; acceptance of the work order in writing.',
    '13-16. Submit bank details for RTGS. No travelling, stay, food or other allowances; no additional charges for any delay.',
  ].join('\n'),
  notes: 'Scope: Managed cyber security (SOC, email security & anti-phishing, endpoint & server security, DLP & DCT, PAM, incident management) and managed IT infrastructure (NOC, managed server & network, AD & file server, patch & asset management, backup & DR). Payment schedule is not specified in the PO — milestones set as agreed.',
};
