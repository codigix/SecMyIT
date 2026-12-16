/**
 * Rebuilds the JSON data with a realistic sales workflow.
 * Documents are created through the real services (same validation and automation
 * as the UI), then their timestamps are back-dated to match the document dates.
 */
import { addDays, todayISO } from '../common/utils/dates.js';
import { parsePaymentReceivedDto } from '../modules/payments-received/paymentReceived.dto.js';
import { paymentReceivedService } from '../modules/payments-received/paymentReceived.service.js';
import { parseProformaInvoiceDto } from '../modules/proforma-invoices/proformaInvoice.dto.js';
import { proformaInvoiceService } from '../modules/proforma-invoices/proformaInvoice.service.js';
import { parsePurchaseOrderDto } from '../modules/purchase-orders/po.dto.js';
import { purchaseOrderService } from '../modules/purchase-orders/po.service.js';
import { parseSalesInvoiceDto } from '../modules/sales-invoices/salesInvoice.dto.js';
import { salesInvoiceService } from '../modules/sales-invoices/salesInvoice.service.js';
import { parseSalesOrderDto } from '../modules/sales-orders/salesOrder.dto.js';
import { salesOrderService } from '../modules/sales-orders/salesOrder.service.js';
import { jsonStore } from './jsonStore.js';
import { bankAccounts, customers, paymentTerms } from './seed-data/masters.js';
import { preranaPo, vishwasPo } from './seed-data/receivedPos.js';
import { serviceCatalogue } from './seed-data/serviceCatalogue.js';

const today = todayISO();
const day = (offset) => addDays(today, offset);

// ---------- master data (seed-data/) ----------
const PO_TERMS = 'Fees are fixed for the PO validity. GST @18% extra. Out-of-scope work billed on man-day rates. Reports are confidential to the client. Disputes subject to Pune jurisdiction.';
const PI_TERMS = 'Payment by NEFT/RTGS to the account below. Quote the PI number in the transfer remarks. Work for the milestone starts on receipt of payment.';

// ---------- helpers ----------
const catalogueById = new Map(serviceCatalogue.map((s) => [s.id, s]));
/** Service line from the catalogue; quantity and rate can be overridden per engagement. */
const line = (serviceId, quantity, { rate, description } = {}) => {
  const s = catalogueById.get(serviceId);
  return { serviceId, category: s.category, description: description || s.name, sac: s.sac, quantity, unit: s.unit, unitPrice: rate ?? s.rate, taxPercent: s.taxPercent };
};
const termOf = (id) => paymentTerms.find((t) => t.id === id);

const createPo = ({ customerId, ref, name, type, at, startIn = 3, termId, items, months = 2, action = 'submit', notes = '' }) =>
  purchaseOrderService.create(
    parsePurchaseOrderDto({
      customerId,
      customerPoNumber: ref,
      engagementName: name,
      engagementType: type,
      poDate: day(at),
      validityDate: day(at + 90),
      startDate: day(at + startIn),
      deliveryDate: day(at + startIn + months * 30),
      currency: 'INR',
      items,
      paymentTermId: termId,
      milestones: termOf(termId).milestones.map((m) => ({ name: m.name, percent: m.percent, dueDate: day(at + startIn + m.dueDays) })),
      terms: PO_TERMS,
      notes,
      action,
    }),
  );

const createOrder = (po, at) =>
  salesOrderService.create(parseSalesOrderDto({ poId: po.id, orderDate: day(at), expectedDate: po.deliveryDate, remarks: '', action: 'confirm' }));

async function raisePi(po, index, at, { dueIn = 15, send = true } = {}) {
  const pi = await proformaInvoiceService.create(
    parseProformaInvoiceDto({ poId: po.id, milestoneId: po.milestones[index].id, piDate: day(at), dueDate: day(at + dueIn), terms: PI_TERMS, action: 'submit' }),
  );
  return send ? proformaInvoiceService.send(pi.id) : pi;
}

const receive = (pi, amount, at, mode = 'Bank', referenceNo = `NEFT${String(900000 + Math.abs(at) * 37).slice(0, 6)}`) =>
  paymentReceivedService.create(
    parsePaymentReceivedDto({ piId: pi.id, receiptDate: day(at), amount, mode, bankAccountId: mode === 'Cash' ? '' : 'ba-hdfc', referenceNo, action: 'confirm' }),
  );

const invoice = (pi, at, dueIn = 15) =>
  salesInvoiceService.create(
    parseSalesInvoiceDto({ piId: pi.id, invoiceDate: day(at), dueDate: day(at + dueIn), description: `${pi.engagementName} — ${pi.milestoneName} (${pi.milestonePercent}%)`, action: 'submit' }),
  );

// ---------- reset ----------
const DOCS = ['purchase-orders', 'sales-orders', 'proforma-invoices', 'payments-received', 'sales-invoices'];
await Promise.all(DOCS.map((c) => jsonStore.writeAll(c, [])));
await jsonStore.writeAll('payment-terms', paymentTerms);
await jsonStore.writeAll('customers', customers);
await jsonStore.writeAll('bank-accounts', bankAccounts);
await jsonStore.writeAll('service-catalogue', serviceCatalogue);

// ---------- scenario ----------
// ---------- received customer POs (seed-data/receivedPos.js) ----------
/** Day offset of an absolute date, for the relative helpers above. */
const off = (iso) => Math.round((Date.parse(iso) - Date.parse(today)) / 86400000);
const isPast = (iso) => iso <= today;

// Prerana Co-op Bank: advance + implementation + quarterly support billed and paid so far.
const prerana = await purchaseOrderService.create(parsePurchaseOrderDto({ ...preranaPo, action: 'submit' }));
await createOrder(prerana, off('2025-06-25'));
// Every milestone already due is billed; the latest one is part-paid so its balance shows as pending.
const preranaDue = prerana.milestones.map((m, i) => ({ m, i })).filter(({ m }) => isPast(m.dueDate));
for (const [n, { m, i }] of preranaDue.entries()) {
  const raisedOn = Math.max(off(m.dueDate) - 6, off('2025-06-26'));
  const pi = await raisePi(prerana, i, raisedOn, { dueIn: 15 });
  const ref = `RTGS/PCB/${String(i + 1).padStart(3, '0')}`;
  if (n === preranaDue.length - 1) {
    await receive(pi, 100000, Math.min(raisedOn + 12, -1), 'Bank', ref);
  } else {
    await receive(pi, pi.total, raisedOn + 12, 'Bank', ref);
    await invoice(pi, raisedOn + 12);
  }
}
// Vishwas Co-op Bank: implementation + Year 1 support paid and invoiced, Year 2 support PI sent and unpaid.
const vishwas = await purchaseOrderService.create(parsePurchaseOrderDto({ ...vishwasPo, action: 'submit' }));
await createOrder(vishwas, off('2025-10-29'));
for (const i of [0, 1]) {
  const pi = await raisePi(vishwas, i, off('2025-12-10'), { dueIn: 30 });
  await receive(pi, pi.total, off('2026-01-20'), 'Bank', `RTGS/VCB/${i + 1}`);
  await invoice(pi, off('2026-01-21'));
}
await raisePi(vishwas, 2, off('2026-10-20'), { dueIn: 15 });

const PROJECT = 'One-time Project';
const MANAGED = 'Managed Service (Recurring)';
const RETAINER = 'Retainer / Advisory';
const TRAINING = 'Training & Awareness';

// 1. Awareness training delivered, paid and invoiced → sales order closes automatically.
const po1 = await createPo({
  customerId: 'c-evergreen', ref: 'EVG/IT/26/0412', name: 'Security Awareness Training & Phishing Simulation', type: TRAINING,
  at: -95, termId: 'pt-training', months: 1,
  items: [line('svc-awareness', 250), line('svc-phishing', 1)],
});
await createOrder(po1, -94);
const pi1 = await raisePi(po1, 0, -78, { dueIn: 15 });
await receive(pi1, pi1.total, -64);
await invoice(pi1, -63);

// 2. Annual VAPT: kick-off done, draft-report milestone part-paid and overdue, retest due.
const po2 = await createPo({
  customerId: 'c-northbridge', ref: 'NBF/ISG/PO/2231', name: 'Annual VAPT FY 2026-27 – Web, Mobile, API & Network', type: PROJECT,
  at: -62, termId: 'pt-vapt', months: 2,
  items: [line('svc-vapt-web', 3), line('svc-vapt-mobile', 1), line('svc-vapt-api', 2), line('svc-vapt-network', 120)],
  notes: 'Testing window: weekends only. Retest within 30 days of the fix confirmation.',
});
await createOrder(po2, -61);
const pi2a = await raisePi(po2, 0, -59);
await receive(pi2a, pi2a.total, -50);
await invoice(pi2a, -49);
const pi2b = await raisePi(po2, 1, -36);
await receive(pi2b, 150000, -20, 'UPI', 'UPI/4410/883012');

// 3. SOC 2 readiness: advance received, sales invoice still to be raised.
const po3 = await createPo({
  customerId: 'c-cloudnest', ref: 'CN-PO-1048', name: 'SOC 2 Type II Readiness & AWS Security Review', type: PROJECT,
  at: -28, termId: 'pt-50-50', months: 3,
  items: [line('svc-soc2', 1), line('svc-policy', 1), line('svc-cloud-review', 1)],
});
await createOrder(po3, -27);
const pi3 = await raisePi(po3, 0, -26, { dueIn: 10 });
await receive(pi3, pi3.total, -18, 'Cheque', 'CHQ 004512');

// 4. SOC-as-a-Service: order confirmed, Q1 service-fee PI not raised yet (overdue).
const po4 = await createPo({
  customerId: 'c-medicore', ref: 'MCH/IT/PO/3320', name: 'SOC-as-a-Service 24x7 with EDR Management (12 months)', type: MANAGED,
  at: -14, startIn: 1, termId: 'pt-quarterly', months: 12,
  items: [line('svc-soc', 12), line('svc-edr', 4800, { description: 'EDR / XDR Management – 400 endpoints × 12 months' })],
  notes: 'Service start after log-source onboarding. Monthly SOC report and quarterly service review.',
});
await createOrder(po4, -13);

// 5. TISAX + OT security: gap-assessment PI raised, awaiting payment.
const po5 = await createPo({
  customerId: 'c-kestrel', ref: 'KAC/PUR/26/1102', name: 'TISAX Compliance & OT / ICS Security Assessment', type: PROJECT,
  at: -20, startIn: 0, termId: 'pt-cert', months: 5,
  items: [line('svc-tisax', 1), line('svc-ot', 1)],
});
await createOrder(po5, -19);
await raisePi(po5, 0, -6, { dueIn: 10, send: false });

// 6. DPDP readiness: PO submitted, sales order pending.
await createPo({
  customerId: 'c-evergreen', ref: 'EVG/LEGAL/26/0097', name: 'DPDP Act Readiness & DPO-as-a-Service', type: PROJECT,
  at: -6, termId: 'pt-50-50', months: 6,
  items: [line('svc-dpdp-gap', 1), line('svc-dpdp-impl', 1), line('svc-dpo', 6)],
});

// 7. Draft: vCISO retainer under negotiation.
await createPo({
  customerId: 'c-vistara', ref: 'VTL/SEC/PO/7812', name: 'Virtual CISO Retainer (12 months)', type: RETAINER,
  at: -2, termId: 'pt-monthly', months: 12, action: 'draft',
  items: [line('svc-vciso', 12)],
});

// 8. Cancelled by the customer.
const po8 = await createPo({
  customerId: 'c-cloudnest', ref: 'CN-PO-1061', name: 'Red Team Exercise – Production Environment', type: PROJECT,
  at: -40, termId: 'pt-vapt', months: 2,
  items: [line('svc-redteam', 1)],
});
await purchaseOrderService.cancel(po8.id, { note: 'Customer postponed the exercise to the next financial year' });
// ---------- back-date timestamps to the document dates ----------
const stamp = (date, i = 0) => `${date}T${String(9 + Math.min(i, 9)).padStart(2, '0')}:30:00.000Z`;
const DATE_FIELD = {
  'purchase-orders': 'poDate',
  'sales-orders': 'orderDate',
  'proforma-invoices': 'piDate',
  'payments-received': 'receiptDate',
  'sales-invoices': 'invoiceDate',
};

const dateOfCode = new Map();
for (const name of DOCS) {
  const rows = await jsonStore.readAll(name);
  rows.forEach((r) => dateOfCode.set(r.code, r[DATE_FIELD[name]]));
  const restamped = rows.map((r) => ({ ...r, createdAt: stamp(r[DATE_FIELD[name]]), updatedAt: stamp(r[DATE_FIELD[name]]) }));
  await jsonStore.writeAll(name, restamped);
}

const pos = await jsonStore.readAll('purchase-orders');
const timeline = pos.map((po) => {
  let last = po.poDate;
  const tracking = po.tracking.map((e, i) => {
    const code = e.note.match(/(SO|PI|RCPT|INV)-\d{4}-\d{4}/)?.[0];
    let date = code ? dateOfCode.get(code) || last : last;
    if (/sent to/.test(e.note)) date = addDays(date, 1);
    if (date < last) date = last;
    if (date > today) date = today;
    last = date;
    return { ...e, at: stamp(date, i) };
  });
  return { ...po, tracking };
});
await jsonStore.writeAll('purchase-orders', timeline);

const counts = await Promise.all(DOCS.map(async (c) => `${(await jsonStore.readAll(c)).length} ${c}`));
console.log(`Seeded ${serviceCatalogue.length} services, ${customers.length} customers, ${paymentTerms.length} payment terms, ${bankAccounts.length} bank accounts, ${counts.join(', ')}.`);
