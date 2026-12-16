import { useMemo, useState } from 'react';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useAsync } from '../../../hooks/useAsync';
import { purchaseInvoiceApi } from '../../../services/api/purchaseInvoiceApi';

const sum = (list, pick) => list.reduce((s, x) => s + (Number(pick(x)) || 0), 0);

/** All vendor bills, filtered locally by status chip and search text. */
export function usePurchaseInvoices() {
  const result = useAsync(() => purchaseInvoiceApi.list(), []);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const all = result.data || [];

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter((b) => {
      if (status === 'overdue' && !b.overdue) return false;
      if (status === 'due' && !b.dueSoon) return false;
      if (status && status !== 'overdue' && status !== 'due' && b.paymentStatus !== status) return false;
      return !q || `${b.code} ${b.vendorName} ${b.billNo} ${b.category}`.toLowerCase().includes(q);
    });
  }, [all, status, search]);

  const totals = useMemo(() => {
    const open = all.filter((b) => b.balance > 0);
    return {
      total: sum(all, (b) => b.total),
      payable: sum(open, (b) => b.balance),
      overdue: sum(open.filter((b) => b.overdue), (b) => b.balance),
      overdueCount: open.filter((b) => b.overdue).length,
      upcoming: sum(open.filter((b) => b.dueSoon), (b) => b.balance),
      upcomingCount: open.filter((b) => b.dueSoon).length,
    };
  }, [all]);

  const vendors = useMemo(() => [...new Set(all.map((b) => b.vendorName))].sort(), [all]);
  const categories = useMemo(() => [...new Set(all.map((b) => b.category).filter(Boolean))], [all]);

  const { busy, run } = useActionRunner(result.reload);
  const save = (id, values, onFieldErrors) =>
    run(() => (id ? purchaseInvoiceApi.update(id, values) : purchaseInvoiceApi.create(values)), id ? 'Purchase invoice updated' : 'Purchase invoice added', onFieldErrors);
  const remove = (bill) => run(() => purchaseInvoiceApi.remove(bill.id), `${bill.code} deleted`);
  const pay = (bill, values, onFieldErrors) => run(() => purchaseInvoiceApi.addPayment(bill.id, values), `Payment recorded against ${bill.code}`, onFieldErrors);
  const removePayment = (bill, payment) => run(() => purchaseInvoiceApi.removePayment(bill.id, payment.id), 'Payment removed');

  return { ...result, all, rows, totals, vendors, categories, status, setStatus, search, setSearch, busy, save, remove, pay, removePayment };
}
