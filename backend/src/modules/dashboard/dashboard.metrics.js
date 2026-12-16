import { addDays } from '../../common/utils/dates.js';
import { round2, sumBy as sum } from '../../common/utils/money.js';
import { PO_STATUS } from '../purchase-orders/po.constants.js';

/** Pure aggregation helpers for the dashboard. Input: presented POs (see po.presenter). No I/O. */

const isActive = (po) => po.status !== PO_STATUS.CANCELLED;
const isOpen = (po) => po.status === PO_STATUS.SUBMITTED || po.status === PO_STATUS.IN_PROGRESS;
const isOverdue = (po) => po.overdueAmount > 0;

export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
export const inRange = (po, from, to) => po.poDate >= from && po.poDate <= to;

export const percentChange = (current, previous) =>
  previous > 0 ? round2(((current - previous) / previous) * 100) : null;

export function periodTotals(pos) {
  const active = pos.filter(isActive);
  return {
    orderValue: sum(active, (p) => p.total),
    openOrders: pos.filter(isOpen).length,
    received: sum(active, (p) => p.amountReceived),
    outstanding: sum(active, (p) => p.balanceAmount),
    overdue: sum(active, (p) => p.overdueAmount),
  };
}

const shortDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const shortMonth = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });

function buildBuckets(from, to, granularity) {
  const buckets = [];
  if (granularity === 'month') {
    let cursor = `${from.slice(0, 7)}-01`;
    while (cursor <= to) {
      const d = new Date(`${cursor}T00:00:00Z`);
      const monthEnd = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
      buckets.push({ start: cursor < from ? from : cursor, end: monthEnd > to ? to : monthEnd, label: shortMonth(cursor) });
      cursor = addDays(monthEnd, 1);
    }
    return buckets;
  }
  const step = granularity === 'week' ? 7 : 1;
  for (let start = from; start <= to; start = addDays(start, step)) {
    const end = step === 1 ? start : addDays(start, step - 1) > to ? to : addDays(start, step - 1);
    buckets.push({ start, end, label: shortDate(start) });
  }
  return buckets;
}

/** PO value vs money received, bucketed by PO date. Granularity follows range length. */
export function buildTrend(pos, from, to) {
  const days = daysBetween(from, to);
  const granularity = days <= 31 ? 'day' : days <= 120 ? 'week' : 'month';
  const active = pos.filter(isActive);
  const points = buildBuckets(from, to, granularity).map(({ start, end, label }) => {
    const inBucket = active.filter((po) => po.poDate >= start && po.poDate <= end);
    return {
      label,
      orderValue: sum(inBucket, (p) => p.total),
      received: sum(inBucket, (p) => p.amountReceived),
    };
  });
  return { granularity, points };
}

/** Order value per customer: top N plus an "Others" slice. */
export function valueByCustomer(pos, topN = 4) {
  const totals = new Map();
  pos.filter(isActive).forEach((po) => {
    const row = totals.get(po.customerId) || { customerId: po.customerId, name: po.customerName, value: 0 };
    row.value = round2(row.value + po.total);
    totals.set(po.customerId, row);
  });
  const sorted = [...totals.values()].sort((a, b) => b.value - a.value);
  const top = sorted.slice(0, topN);
  const rest = sorted.slice(topN);
  if (rest.length) top.push({ customerId: 'others', name: 'Others', value: sum(rest, (r) => r.value) });
  return top;
}

export function paymentStatus(pos) {
  const active = pos.filter(isActive);
  const overdue = active.filter(isOverdue);
  const row = (key, label, list, pick = (p) => p.total) => ({ key, label, count: list.length, amount: sum(list, pick) });
  return [
    row('all', 'Total purchase orders', active),
    row('paid', 'Fully paid', active.filter((p) => p.balanceAmount === 0)),
    row('partial', 'Partially paid', active.filter((p) => p.amountReceived > 0 && p.balanceAmount > 0)),
    row('unpaid', 'Unpaid', active.filter((p) => p.amountReceived === 0)),
    row('overdue', 'Overdue milestones', overdue, (p) => p.overdueAmount),
  ];
}

/** Open engagements ordered by completion / service end date; negative daysLeft means it is past the end date. */
export function upcomingDeliveries(pos, today, limit = 5) {
  return pos
    .filter(isOpen)
    .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate))
    .slice(0, limit)
    .map((po) => ({
      id: po.id,
      code: po.code,
      customerName: po.customerName,
      engagementName: po.engagementName,
      deliveryDate: po.deliveryDate,
      status: po.status,
      daysLeft: Math.round((Date.parse(po.deliveryDate) - Date.parse(today)) / 86400000),
    }));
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
