import { round2, sumBy } from '../../common/utils/money.js';
import { DOC_STATUS, isIssued } from '../sales-workflow/workflow.constants.js';

const MAX_STATEMENTS = 3;

/**
 * Customer balance statement for the Payment Received list, shown when the search
 * matches a customer name. Read-only figures for the period chosen in the date filter:
 *   Opening      = invoiced (issued PIs) − received (confirmed receipts) before `from`
 *   Invoiced     = issued PIs dated inside the period
 *   Received     = confirmed receipts dated inside the period
 *   Outstanding  = Opening + Invoiced − Received
 */
export function customerStatements(data, { search, from, to }) {
  const text = (search || '').trim().toLowerCase();
  if (text.length < 2) return [];

  const customers = new Map();
  for (const doc of [...data.pis, ...data.receipts]) {
    if (doc.customerId && doc.customerName?.toLowerCase().includes(text) && !customers.has(doc.customerId)) {
      customers.set(doc.customerId, doc.customerName);
    }
  }

  const before = (d) => Boolean(from) && d < from;
  const inPeriod = (d) => (!from || d >= from) && (!to || d <= to);

  return [...customers].slice(0, MAX_STATEMENTS).map(([customerId, customerName]) => {
    const pis = data.pis.filter((p) => p.customerId === customerId && isIssued(p));
    const receipts = data.receipts.filter((r) => r.customerId === customerId && r.status === DOC_STATUS.CONFIRMED);

    const opening = round2(sumBy(pis.filter((p) => before(p.piDate)), (p) => p.total) - sumBy(receipts.filter((r) => before(r.receiptDate)), (r) => r.amount));
    const invoiced = round2(sumBy(pis.filter((p) => inPeriod(p.piDate)), (p) => p.total));
    const received = round2(sumBy(receipts.filter((r) => inPeriod(r.receiptDate)), (r) => r.amount));

    return {
      customerId,
      customerName,
      currency: pis[0]?.currency || receipts[0]?.currency || 'INR',
      from: from || '',
      to: to || '',
      opening,
      invoiced,
      received,
      receiptCount: receipts.filter((r) => inPeriod(r.receiptDate)).length,
      outstanding: round2(opening + invoiced - received),
    };
  });
}
