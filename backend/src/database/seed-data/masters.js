/** Master data for a cybersecurity services company: billing templates, customers, bank accounts. */

const ms = (name, percent, dueDays) => ({ name, percent, dueDays });

/** Equal instalments; the last one takes the rounding remainder so the total is exactly 100%. */
const instalments = (count, label, everyDays) => {
  const share = Math.floor((100 / count) * 100) / 100;
  return Array.from({ length: count }, (_, i) =>
    ms(`${label} ${i + 1}`, i === count - 1 ? Math.round((100 - share * (count - 1)) * 100) / 100 : share, i * everyDays));
};

export const paymentTerms = [
  { id: 'pt-custom', name: 'As per customer PO (custom schedule)', creditDays: 15, milestones: [] },
  { id: 'pt-vapt', name: 'Assessment · 50% Kick-off · 30% Draft Report · 20% Retest & Final Report', creditDays: 15,
    milestones: [ms('Kick-off & Scoping', 50, 0), ms('Draft Report Delivery', 30, 21), ms('Retest & Final Report', 20, 45)] },
  { id: 'pt-cert', name: 'Certification · 30% Gap Assessment · 40% Implementation · 30% Audit', creditDays: 30,
    milestones: [ms('Gap Assessment', 30, 15), ms('Implementation & Documentation', 40, 75), ms('Certification Audit Support', 30, 120)] },
  { id: 'pt-quarterly', name: 'Managed Service · Quarterly in Advance (12 months)', creditDays: 15,
    milestones: instalments(4, 'Quarter', 91).map((m) => ({ ...m, name: m.name.replace('Quarter ', 'Q') + ' Service Fee' })) },
  { id: 'pt-monthly', name: 'Retainer · Monthly in Advance (12 months)', creditDays: 10,
    milestones: instalments(12, 'Month', 30) },
  { id: 'pt-50-50', name: '50% Advance · 50% on Completion', creditDays: 15,
    milestones: [ms('Advance on Kick-off', 50, 0), ms('On Completion & Sign-off', 50, 45)] },
  { id: 'pt-training', name: '100% on Training Delivery · Net 15', creditDays: 15, milestones: [ms('Training Delivery', 100, 14)] },
  { id: 'pt-adv100', name: '100% Advance', creditDays: 7, milestones: [ms('Advance', 100, 0)] },
];

export const customers = [
  { id: 'c-prerana', name: 'Prerana Co-op Bank Ltd', code: 'PCB', industry: 'Banking & Financial Services (Co-operative Bank)', address: 'Head Office, Laxmannagar, Dange Chowk, Thergaon', city: 'Pune - 411033', gstin: '', email: 'preranabankho@preranabank.com', defaultPaymentTermId: 'pt-custom' },
  { id: 'c-vishwas', name: 'Vishwas Co-op Bank Ltd', code: 'VCB', industry: 'Banking & Financial Services (Co-operative Bank)', address: 'Admin Office, Swatantryaveer Savarkar Nagar, Gangapur Road', city: 'Nashik - 422013', gstin: '', email: 'vishwasbank@gmail.com', defaultPaymentTermId: 'pt-custom' },
  { id: 'c-northbridge', name: 'Northbridge Finance Ltd', code: 'NBF', industry: 'Banking & Financial Services', address: '9th Floor, One BKC, Bandra Kurla Complex', city: 'Mumbai', gstin: '27AABCN4821K1Z3', email: 'ap@northbridgefin.example', defaultPaymentTermId: 'pt-vapt' },
  { id: 'c-kestrel', name: 'Kestrel Auto Components', code: 'KAC', industry: 'Manufacturing & Automotive', address: 'Plot A-22, Chakan MIDC Phase II', city: 'Pune', gstin: '27AAFCK7310M1Z6', email: 'finance@kestrelauto.example', defaultPaymentTermId: 'pt-cert' },
  { id: 'c-cloudnest', name: 'CloudNest Software Pvt Ltd', code: 'CNS', industry: 'IT / SaaS', address: '4th Floor, Prestige Tech Park, Outer Ring Road', city: 'Bengaluru', gstin: '29AAGCC5096P1Z1', email: 'accounts@cloudnest.example', defaultPaymentTermId: 'pt-50-50' },
  { id: 'c-medicore', name: 'MediCore Hospitals', code: 'MCH', industry: 'Healthcare', address: 'Road No. 12, Banjara Hills', city: 'Hyderabad', gstin: '36AAECM2214Q1Z8', email: 'payables@medicore.example', defaultPaymentTermId: 'pt-quarterly' },
  { id: 'c-evergreen', name: 'Evergreen Pharma', code: 'EVG', industry: 'Pharmaceutical', address: 'Survey 88, Genome Valley', city: 'Hyderabad', gstin: '36AAECE7890Q1Z4', email: 'payables@evergreen.example', defaultPaymentTermId: 'pt-training' },
  { id: 'c-vistara', name: 'Vistara Telelink Ltd', code: 'VTL', industry: 'Telecom', address: 'Tower B, Cyber City', city: 'Gurugram', gstin: '06AACCV6620R1Z5', email: 'vendorpay@vistaratel.example', defaultPaymentTermId: 'pt-monthly' },
];

export const bankAccounts = [
  { id: 'ba-hdfc', bankName: 'HDFC Bank', accountName: 'SecMyIT – Current Account', accountMasked: 'XXXX 4821', ifsc: 'HDFC0001234' },
  { id: 'ba-icici', bankName: 'ICICI Bank', accountName: 'SecMyIT – Collections', accountMasked: 'XXXX 7730', ifsc: 'ICIC0005678' },
];
