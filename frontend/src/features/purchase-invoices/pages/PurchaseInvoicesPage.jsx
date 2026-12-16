import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import SearchInput from '../../../components/ui/SearchInput';
import { formatMoney } from '../../../utils/format';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import '../../sales-shared/sales.css';
import BillPaymentModal from '../components/BillPaymentModal';
import PurchaseInvoiceFormDrawer from '../components/PurchaseInvoiceFormDrawer';
import PurchaseInvoiceTable from '../components/PurchaseInvoiceTable';
import { usePurchaseInvoices } from '../hooks/usePurchaseInvoices';
import '../purchaseInvoices.css';

const CHIPS = [
  { key: '', label: 'All' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'due', label: 'Due in 15 days' },
  { key: 'Unpaid', label: 'Unpaid' },
  { key: 'Partially Paid', label: 'Partially Paid' },
  { key: 'Paid', label: 'Paid' },
];

const countFor = (all, key) => {
  if (!key) return all.length;
  if (key === 'overdue') return all.filter((b) => b.overdue).length;
  if (key === 'due') return all.filter((b) => b.dueSoon).length;
  return all.filter((b) => b.paymentStatus === key).length;
};

/** Vendor / supplier bills: Total Purchase Invoice, Amount Payable and overdue payments. */
export default function PurchaseInvoicesPage() {
  const p = usePurchaseInvoices();
  const [editing, setEditing] = useState(null); // null · 'new' · bill
  const [paying, setPaying] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // Keep the open drawer in sync after a payment is removed.
  const editingBill = editing && editing !== 'new' ? p.all.find((b) => b.id === editing.id) || editing : null;

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Accounts' }, { label: 'Purchase Invoice' }]}
        title="Purchase Invoice"
        description="Vendor / supplier bills and the payments made against them: Amount Payable, overdue and upcoming payments"
        actions={
          <>
            <Button icon="refresh" onClick={p.reload}>Refresh</Button>
            <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>Add Purchase Invoice</Button>
          </>
        }
      />

      <KpiStrip
        items={[
          { label: 'Total Purchase Invoice', value: formatMoney(p.totals.total), icon: 'receipt', tone: 'blue', hint: `${p.all.length} invoice(s)` },
          { label: 'Amount Payable', value: formatMoney(p.totals.payable), icon: 'wallet', tone: 'purple' },
          { label: 'Overdue Payment', value: formatMoney(p.totals.overdue), icon: 'alert', tone: 'coral', hint: `${p.totals.overdueCount} invoice(s)` },
          { label: 'Upcoming Overdue Payment', value: formatMoney(p.totals.upcoming), icon: 'clock', tone: 'orange', hint: `${p.totals.upcomingCount} due in 15 days` },
        ]}
      />

      <div className="pinv-chips">
        {CHIPS.map((c) => (
          <button key={c.label} type="button" className={`pinv-chip ${p.status === c.key ? 'is-active' : ''}`} onClick={() => p.setStatus(c.key)}>
            {c.label} <b>{countFor(p.all, c.key)}</b>
          </button>
        ))}
      </div>

      <Card
        flush
        className="list-card"
        title={CHIPS.find((c) => c.key === p.status)?.label === 'All' ? 'All Purchase Invoices' : CHIPS.find((c) => c.key === p.status)?.label}
        subtitle={`${p.rows.length} invoice(s)`}
        actions={<div style={{ width: 280 }}><SearchInput value={p.search} onChange={p.setSearch} placeholder="Search vendor, invoice no., category…" /></div>}
      >
        {p.error ? (
          <EmptyState icon="alert" title="Could not load purchase invoices" message={p.error} action={<Button icon="refresh" onClick={p.reload}>Retry</Button>} />
        ) : (
          <PurchaseInvoiceTable
            rows={p.rows}
            loading={p.loading}
            filtered={Boolean(p.status || p.search)}
            onEdit={setEditing}
            onPay={setPaying}
            onDelete={setDeleting}
            onCreate={() => setEditing('new')}
          />
        )}
      </Card>

      {editing && (
        <PurchaseInvoiceFormDrawer
          key={editing === 'new' ? 'new' : editing.id}
          bill={editingBill}
          vendors={p.vendors}
          categories={p.categories}
          busy={p.busy}
          onSave={async (id, values, onFieldErrors) => (await p.save(id, values, onFieldErrors)) && setEditing(null)}
          onRemovePayment={p.removePayment}
          onClose={() => setEditing(null)}
        />
      )}

      {paying && (
        <BillPaymentModal
          bill={paying}
          busy={p.busy}
          onSave={async (bill, values, onFieldErrors) => (await p.pay(bill, values, onFieldErrors)) && setPaying(null)}
          onClose={() => setPaying(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete purchase invoice?"
          message={`${deleting.code} (${deleting.vendorName}, inv. ${deleting.billNo}) will be removed.`}
          confirmLabel="Delete"
          loading={p.busy}
          onConfirm={async () => (await p.remove(deleting)) && setDeleting(null)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
