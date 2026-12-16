import { sumBy } from '../../common/utils/money.js';
import { bankAccountService } from '../bank-accounts/bankAccount.service.js';
import { PO_STATUS } from '../purchase-orders/po.constants.js';
import { presentPurchaseOrder } from '../purchase-orders/po.presenter.js';
import { presentPurchaseInvoice } from '../purchase-invoices/purchaseInvoice.presenter.js';
import { purchaseInvoiceRepository } from '../purchase-invoices/purchaseInvoice.repository.js';
import { collectReminders } from '../sales-workflow/reminders.service.js';
import { isIssued } from '../sales-workflow/workflow.constants.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import {
  ageing,
  billingMix,
  customerBilling,
  receivableItems,
  turnoverCompare,
  financialYear,
  invoicesToRaise,
  milestoneRows,
  monthlyTrend,
  payables,
  pipeline,
  poBilling,
  receivables,
  recentActivities,
  turnover,
} from './dashboard.metrics.js';

export const dashboardService = {
  /** Account Dashboard: one call, everything as of today. */
  async overview({ today }) {
    const [data, rawBills, banks] = await Promise.all([loadSalesData(), purchaseInvoiceRepository.findAll(), bankAccountService.list()]);

    const allPos = data.pos.map((po) => presentPurchaseOrder(po, data, today));
    // Registered POs are the ones being billed (stored status Submitted; shown as Submitted / In Progress / Completed).
    const registered = data.pos
      .map((po, i) => (po.status === PO_STATUS.SUBMITTED ? allPos[i] : null))
      .filter(Boolean);
    const rows = milestoneRows(registered);
    const bills = rawBills.map((b) => presentPurchaseInvoice(b, today));
    const reminders = collectReminders(data, today);
    const currentFy = financialYear(today);
    const lastFy = financialYear(today, -1);
    const issuedInvoices = data.invoices.filter(isIssued);

    const poRows = poBilling(registered, today);
    const recv = receivables(rows, today);
    const pay = payables(bills);

    return {
      today,
      financialYear: currentFy,
      kpis: {
        totalPoAmount: { count: registered.length, amount: sumBy(registered, (p) => p.total) },
        totalSalesInvoice: { count: issuedInvoices.length, amount: sumBy(issuedInvoices, (i) => i.total) },
        totalPurchaseInvoice: pay.totalPurchase,
        amountPayable: pay.total,
        amountReceivable: recv.total,
        overduePayment: pay.overdue,
        upcomingOverduePayment: pay.upcoming,
        overdueReceivable: recv.overdue,
        upcomingOverdueReceivable: recv.upcoming,
        invoiceToBeRaised: invoicesToRaise(rows, today),
        lastYearTurnover: turnover(data.invoices, lastFy),
        currentYearTurnover: turnover(data.invoices, currentFy),
        bankBalance: { count: banks.length, amount: sumBy(banks, (b) => b.currentBalance), accounts: banks.map(({ id, bankName, accountMasked, currentBalance, openingDate }) => ({ id, bankName, accountMasked, currentBalance, openingDate })) },
      },
      pipeline: pipeline(allPos, rows, reminders, today),
      alerts: reminders.filter((r) => r.type !== 'upcoming' && r.type !== 'awaiting').slice(0, 8),
      payableAlerts: bills
        .filter((b) => b.overdue || b.dueSoon)
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, 5)
        .map(({ id, code, vendorName, billNo, balance, dueDate, daysLeft }) => ({ id, code, vendorName, billNo, balance, dueDate, daysLeft })),
      poBilling: poRows,
      trend: monthlyTrend({ invoices: data.invoices, receipts: data.receipts, bills }, currentFy, today),
      turnoverCompare: turnoverCompare(data.invoices, currentFy, lastFy, today),
      ageing: {
        receivable: ageing(receivableItems(rows), today),
        payable: ageing(bills.filter((b) => b.balance > 0).map((b) => ({ due: b.dueDate, amount: b.balance })), today),
      },
      billingMix: billingMix(rows, today),
      customerBilling: customerBilling(poRows),
      recentActivities: recentActivities(allPos),
    };
  },
};
