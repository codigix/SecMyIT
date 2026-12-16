import { addDays } from '../../common/utils/dates.js';
import { presentPurchaseOrder } from '../purchase-orders/po.presenter.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import {
  buildTrend,
  daysBetween,
  inRange,
  paymentStatus,
  percentChange,
  periodTotals,
  recentActivities,
  upcomingDeliveries,
  valueByCustomer,
} from './dashboard.metrics.js';

const KPI_KEYS = ['orderValue', 'openOrders', 'received', 'outstanding', 'overdue'];

export const dashboardService = {
  /** One call powers the whole dashboard page. */
  async overview({ from, to, today }) {
    const data = await loadSalesData();
    // Same live billing figures (received, pending, overdue) the PO list shows.
    const all = data.pos.map((po) => presentPurchaseOrder(po, data, today));

    const days = daysBetween(from, to);
    const prevTo = addDays(from, -1);
    const prevFrom = addDays(prevTo, -(days - 1));

    const current = all.filter((po) => inRange(po, from, to));
    const previous = all.filter((po) => inRange(po, prevFrom, prevTo));

    const now = periodTotals(current);
    const before = periodTotals(previous);
    const kpis = Object.fromEntries(
      KPI_KEYS.map((key) => [key, { value: now[key], change: percentChange(now[key], before[key]) }]),
    );

    return {
      range: { from, to, days, previous: { from: prevFrom, to: prevTo } },
      kpis,
      trend: buildTrend(current, from, to),
      byCustomer: valueByCustomer(current),
      paymentStatus: paymentStatus(current),
      // Live views: independent of the selected period.
      upcomingDeliveries: upcomingDeliveries(all, today),
      recentActivities: recentActivities(all),
    };
  },
};
