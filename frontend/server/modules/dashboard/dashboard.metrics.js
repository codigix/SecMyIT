import { addDays } from '../../common/utils/dates.js';
import { round2, sumBy as sum } from '../../common/utils/money.js';
import { DUE_SOON_DAYS, MILESTONE_STAGE as STAGE, isIssued } from '../sales-workflow/workflow.constants.js';

/** Pure aggregation helpers for the Account Dashboard. No I/O. */

const stat = (list, pick) => ({ count: list.length, amount: sum(list, pick) });

/* ---------- Indian financial year (1 April – 31 March) ---------- */

export function financialYear(iso, offset = 0) {
  const year = Number(iso.slice(0, 4));
  const startYear = (Number(iso.slice(5, 7)) >= 4 ? year : year - 1) + offset;
  return {
    start: `${startYear}-04-01`,
    end: `${startYear + 1}-03-31`,
    label: `FY ${startYear}-${String(startYear + 1).slice(2)}`,
  };
}
const within = (date, fy) => date >= fy.start && date <= fy.end;

/* ---------- Receivables: proforma raised, money not yet in ---------- */

const RECEIVABLE_STAGES = [STAGE.PI_RAISED, STAGE.PART_PAID, STAGE.INVOICED];

/** Flattens every billable milestone with its PO for the figures below. */
export const milestoneRows = (pos) =>
  pos.flatMap((po) => po.milestones.map((m) => ({ po, m, due: m.pi?.dueDate || m.dueDate })));

export function receivables(rows, today) {
  const open = rows.filter(({ m }) => RECEIVABLE_STAGES.includes(m.stage) && m.balance > 0);
  const soon = addDays(today, DUE_SOON_DAYS);
  return {
    total: stat(open, (r) => r.m.balance),
    overdue: stat(open.filter((r) => r.due < today), (r) => r.m.balance),
    upcoming: stat(open.filter((r) => r.due >= today && r.due <= soon), (r) => r.m.balance),
  };
}

/** Next documents to raise: proforma for milestones due now, sales invoice for paid milestones. */
export function invoicesToRaise(rows, today) {
  const soon = addDays(today, DUE_SOON_DAYS);
  const pi = rows.filter(({ m }) => (m.stage === STAGE.PENDING || m.stage === STAGE.PI_DRAFT) && m.dueDate <= soon);
  const salesInvoice = rows.filter(({ m }) => m.stage === STAGE.PAID);
  return {
    count: pi.length + salesInvoice.length,
    amount: round2(sum(pi, (r) => r.m.amount) + sum(salesInvoice, (r) => r.m.amount)),
    pi: stat(pi, (r) => r.m.amount),
    salesInvoice: stat(salesInvoice, (r) => r.m.amount),
  };
}

/* ---------- Payables: vendor bills ---------- */

export function payables(bills) {
  const open = bills.filter((b) => b.balance > 0);
  return {
    totalPurchase: stat(bills, (b) => b.total),
    total: stat(open, (b) => b.balance),
    overdue: stat(open.filter((b) => b.overdue), (b) => b.balance),
    upcoming: stat(open.filter((b) => b.dueSoon), (b) => b.balance),
  };
}

/* ---------- Turnover: issued sales invoices, taxable value (excl. GST) ---------- */

export function turnover(invoices, fy) {
  const list = invoices.filter((i) => isIssued(i) && within(i.invoiceDate, fy));
  return { label: fy.label, count: list.length, amount: sum(list, (i) => i.amount), withTax: sum(list, (i) => i.total) };
}

/* ---------- Workflow pipeline: where every milestone stands ---------- */

export function pipeline(allPos, rows, reminders, today) {
  const soon = addDays(today, DUE_SOON_DAYS);
  const by = (...stages) => rows.filter(({ m }) => stages.includes(m.stage));
  const live = allPos.filter((p) => p.status !== 'Cancelled');
  const urgent = reminders.filter((r) => r.type === 'overdue' || r.type === 'due' || r.type === 'to-invoice');
  return {
    received: { count: live.length, amount: sum(live, (p) => p.total) },
    entry: {
      draft: allPos.filter((p) => p.status === 'Draft').length,
      registered: live.filter((p) => p.status !== 'Draft').length,
    },
    piToRaise: stat(by(STAGE.PENDING, STAGE.PI_DRAFT).filter(({ m }) => m.dueDate <= soon), (r) => r.m.amount),
    awaitingPayment: stat(by(...RECEIVABLE_STAGES), (r) => r.m.balance),
    toInvoice: stat(by(STAGE.PAID), (r) => r.m.amount),
    reminders: { count: urgent.length },
    nextMilestones: stat(by(STAGE.PENDING).filter(({ m }) => m.dueDate > soon), (r) => r.m.amount),
    completed: stat(by(STAGE.COMPLETED), (r) => r.m.amount),
  };
}

/* ---------- PO-wise billing & outstanding ---------- */

const NEXT_ACTION = {
  [STAGE.PENDING]: 'Raise PI',
  [STAGE.PI_DRAFT]: 'Submit PI',
  [STAGE.PI_RAISED]: 'Record Payment',
  [STAGE.PART_PAID]: 'Record Payment',
  [STAGE.INVOICED]: 'Record Payment',
  [STAGE.PAID]: 'Create Sales Invoice',
};

export function poBilling(pos, today) {
  return pos
    .map((po) => {
      const ms = po.milestones;
      const billed = sum(ms.filter((m) => m.pi && m.stage !== STAGE.PI_DRAFT), (m) => m.amount);
      const receivable = sum(ms.filter((m) => RECEIVABLE_STAGES.includes(m.stage)), (m) => m.balance);
      const next = ms.find((m) => m.stage !== STAGE.COMPLETED) || null;
      const nextDue = next ? next.pi?.dueDate || next.dueDate : null;
      return {
        id: po.id,
        code: po.code,
        customerPoNumber: po.customerPoNumber,
        customerName: po.customerName,
        engagementName: po.engagementName,
        status: po.status,
        currency: po.currency,
        total: po.total,
        billed,
        invoiced: po.invoicedAmount,
        received: po.amountReceived,
        receivable,
        toBill: round2(Math.max(po.total - billed, 0)),
        outstanding: po.balanceAmount,
        overdue: po.overdueAmount,
        milestonesDone: ms.filter((m) => m.stage === STAGE.COMPLETED).length,
        milestonesTotal: ms.length,
        billingPercent: po.billingPercent,
        next: next
          ? {
              id: next.id,
              name: next.name,
              stage: next.stage,
              piId: next.pi?.id || null,
              dueDate: nextDue,
              daysLeft: Math.round((Date.parse(nextDue) - Date.parse(today)) / 86400000),
              action: NEXT_ACTION[next.stage] || null,
            }
          : null,
      };
    })
    .sort((a, b) => b.overdue - a.overdue || (a.next?.dueDate || '9999').localeCompare(b.next?.dueDate || '9999'));
}

/* ---------- Month-wise trend for the current financial year ---------- */

const monthLabel = (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
const inMonth = (date, ym) => (date || '').startsWith(ym);

/** The 12 months (YYYY-MM) of a financial year, April first. */
function fyMonths(fy) {
  const months = [];
  for (let d = fy.start.slice(0, 7); d <= fy.end.slice(0, 7); ) {
    months.push(d);
    const [y, m] = d.split('-').map(Number);
    d = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
  }
  return months;
}

/** Sales, money in, purchases and money out per month, April to the current month. */
export function monthlyTrend({ invoices, receipts, bills }, fy, today) {
  const payments = bills.flatMap((b) => b.payments || []);
  return fyMonths(fy)
    .filter((ym) => ym <= today.slice(0, 7))
    .map((ym) => ({
      label: monthLabel(ym),
      sales: sum(invoices.filter((i) => isIssued(i) && inMonth(i.invoiceDate, ym)), (i) => i.total),
      received: sum(receipts.filter((r) => r.status === 'Confirmed' && inMonth(r.receiptDate, ym)), (r) => r.amount),
      purchase: sum(bills.filter((b) => inMonth(b.billDate, ym)), (b) => b.total),
      paid: sum(payments.filter((p) => inMonth(p.paymentDate, ym)), (p) => p.amount),
    }));
}

/** Cumulative turnover (excl. GST) month by month: this FY to date vs the whole of last FY. */
export function turnoverCompare(invoices, currentFy, lastFy, today) {
  const issued = invoices.filter(isIssued);
  const cur = fyMonths(currentFy);
  const prev = fyMonths(lastFy);
  let runCur = 0;
  let runPrev = 0;
  return cur.map((ym, i) => {
    runPrev += sum(issued.filter((x) => inMonth(x.invoiceDate, prev[i])), (x) => x.amount);
    const future = ym > today.slice(0, 7);
    if (!future) runCur += sum(issued.filter((x) => inMonth(x.invoiceDate, ym)), (x) => x.amount);
    return { label: monthLabel(ym), current: future ? null : round2(runCur), last: round2(runPrev) };
  });
}

/* ---------- Ageing: how late the open money is ---------- */

const AGE_BUCKETS = [
  { key: 'notDue', label: 'Not yet due', test: (d) => d <= 0 },
  { key: 'd30', label: '1–30 days', test: (d) => d >= 1 && d <= 30 },
  { key: 'd60', label: '31–60 days', test: (d) => d >= 31 && d <= 60 },
  { key: 'd90', label: '61–90 days', test: (d) => d >= 61 && d <= 90 },
  { key: 'd90plus', label: '90+ days', test: (d) => d > 90 },
];

/** items: [{ due, amount }] → amount per overdue-days bucket. */
export function ageing(items, today) {
  const late = (due) => Math.round((Date.parse(today) - Date.parse(due)) / 86400000);
  return AGE_BUCKETS.map((b) => {
    const list = items.filter((x) => b.test(late(x.due)));
    return { key: b.key, label: b.label, count: list.length, amount: sum(list, (x) => x.amount) };
  });
}

export const receivableItems = (rows) =>
  rows.filter(({ m }) => RECEIVABLE_STAGES.includes(m.stage) && m.balance > 0).map(({ m, due }) => ({ due, amount: m.balance }));

/* ---------- Where the PO value stands (milestone value by stage) ---------- */

export function billingMix(rows, today) {
  const soon = addDays(today, DUE_SOON_DAYS);
  const groups = [
    { key: 'completed', label: 'Completed', test: (m) => m.stage === STAGE.COMPLETED },
    { key: 'toInvoice', label: 'Paid, invoice pending', test: (m) => m.stage === STAGE.PAID },
    { key: 'awaiting', label: 'Awaiting payment', test: (m) => RECEIVABLE_STAGES.includes(m.stage) },
    { key: 'piDue', label: 'PI to raise (15 days)', test: (m) => [STAGE.PENDING, STAGE.PI_DRAFT].includes(m.stage) && m.dueDate <= soon },
    { key: 'upcoming', label: 'Upcoming milestones', test: (m) => [STAGE.PENDING, STAGE.PI_DRAFT].includes(m.stage) && m.dueDate > soon },
  ];
  return groups.map((g) => {
    const list = rows.filter(({ m }) => g.test(m));
    return { key: g.key, label: g.label, count: list.length, amount: sum(list, (r) => r.m.amount) };
  });
}

/* ---------- Customer-wise billing (largest PO value first) ---------- */

export function customerBilling(poRows, limit = 6) {
  const map = new Map();
  poRows.forEach((r) => {
    const c = map.get(r.customerName) || { name: r.customerName, total: 0, received: 0, receivable: 0, toBill: 0, overdue: 0, pos: 0 };
    c.total += r.total;
    c.received += r.received;
    c.receivable += r.receivable;
    c.toBill += Math.max(r.total - r.received - r.receivable, 0);
    c.overdue += r.overdue;
    c.pos += 1;
    map.set(r.customerName, c);
  });
  return [...map.values()]
    .map((c) => ({ ...c, total: round2(c.total), received: round2(c.received), receivable: round2(c.receivable), toBill: round2(c.toBill), overdue: round2(c.overdue) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export function recentActivities(pos, limit = 6) {
  return pos
    .flatMap((po) =>
      po.tracking.map((t) => ({
        poId: po.id,
        code: po.code,
        customerName: po.customerName,
        status: t.status,
        note: t.note,
        at: t.at,
      })),
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
}
