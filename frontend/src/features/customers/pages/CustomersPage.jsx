import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import SearchInput from '../../../components/ui/SearchInput';
import { formatMoney } from '../../../utils/format';
import '../../purchase-invoices/purchaseInvoices.css';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import { SALES_PATHS } from '../../sales-shared/constants';
import '../../sales-shared/sales.css';
import CustomerFormDrawer from '../components/CustomerFormDrawer';
import CustomerTable from '../components/CustomerTable';
import '../customers.css';
import { useCustomers } from '../hooks/useCustomers';

const CHIPS = [
  { key: '', label: 'All' },
  { key: 'Active', label: 'Active' },
  { key: 'Inactive', label: 'Inactive' },
];

/** Customer master: billing parties for Customer POs and invoices. */
export default function CustomersPage() {
  const c = useCustomers();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(null); // null · 'new' · customer
  const [deleting, setDeleting] = useState(null);

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Master Data' }, { label: 'Customers' }]}
        title="Customers"
        description="Customer master: contact, GSTIN, billing address and credit days used on Customer POs and invoices"
        actions={
          <>
            <Button icon="refresh" onClick={c.reload}>Refresh</Button>
            <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>Add Customer</Button>
          </>
        }
      />

      <KpiStrip
        items={[
          { label: 'Active Customers', value: c.totals.active, icon: 'users', tone: 'blue', hint: `${c.all.length} in total` },
          { label: 'Customers with POs', value: c.totals.withPo, icon: 'file', tone: 'purple' },
          { label: 'Outstanding', value: formatMoney(c.totals.outstanding), icon: 'wallet', tone: 'teal' },
          { label: 'Overdue', value: formatMoney(c.totals.overdue), icon: 'alert', tone: 'coral' },
        ]}
      />

      <div className="pinv-chips">
        {CHIPS.map((x) => (
          <button key={x.label} type="button" className={`pinv-chip ${c.status === x.key ? 'is-active' : ''}`} onClick={() => c.setStatus(x.key)}>
            {x.label} <b>{x.key ? c.all.filter((r) => (r.status || 'Active') === x.key).length : c.all.length}</b>
          </button>
        ))}
      </div>

      <Card
        flush
        className="list-card"
        title={c.status ? `${c.status} Customers` : 'All Customers'}
        subtitle={`${c.rows.length} customer(s)`}
        actions={<div style={{ width: 300 }}><SearchInput value={c.search} onChange={c.setSearch} placeholder="Search name, code, city, GSTIN, contact…" /></div>}
      >
        {c.error ? (
          <EmptyState icon="alert" title="Could not load customers" message={c.error} action={<Button icon="refresh" onClick={c.reload}>Retry</Button>} />
        ) : (
          <CustomerTable
            rows={c.rows}
            loading={c.loading}
            filtered={Boolean(c.status || c.search)}
            onEdit={setEditing}
            onToggle={(x) => c.setActive(x, x.status === 'Inactive')}
            onDelete={setDeleting}
            onCreate={() => setEditing('new')}
            onNewPo={(x) => navigate(`${SALES_PATHS.po}/new?customerId=${x.id}`)}
          />
        )}
      </Card>

      {editing && (
        <CustomerFormDrawer
          key={editing === 'new' ? 'new' : editing.id}
          customer={editing === 'new' ? null : editing}
          industries={c.industries}
          busy={c.busy}
          onSave={async (id, values, onFieldErrors) => (await c.save(id, values, onFieldErrors)) && setEditing(null)}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete customer?"
          message={`${deleting.name} will be removed from the customer master.`}
          confirmLabel="Delete"
          loading={c.busy}
          onConfirm={async () => (await c.remove(deleting)) && setDeleting(null)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
