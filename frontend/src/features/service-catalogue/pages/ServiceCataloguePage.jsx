import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import SearchInput from '../../../components/ui/SearchInput';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import '../../sales-shared/sales.css';
import ServiceFormDrawer from '../components/ServiceFormDrawer';
import ServiceTable from '../components/ServiceTable';
import { useServiceCatalogue } from '../hooks/useServiceCatalogue';
import '../serviceCatalogue.css';

/** SecMyIT services that can be added to a Customer PO, grouped by practice area. */
export default function ServiceCataloguePage() {
  const c = useServiceCatalogue();
  // editing: null (closed) · 'new' · a service object
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const save = async (id, values, onFieldErrors) => {
    if (await c.save(id, values, onFieldErrors)) setEditing(null);
  };
  const confirmDelete = async () => {
    if (await c.remove(deleting)) setDeleting(null);
  };

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Master Data' }, { label: 'Service Catalogue' }]}
        title="Service Catalogue"
        description="SecMyIT cybersecurity, compliance and managed services: default SAC, billing unit and indicative rate for Customer PO lines"
        actions={
          <>
            <Button icon="refresh" onClick={c.reload}>Refresh</Button>
            <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>Add Service</Button>
          </>
        }
      />

      <KpiStrip
        items={[
          { label: 'Services', value: c.all.length, icon: 'shield', tone: 'blue' },
          { label: 'Practice Areas', value: c.categories.length, icon: 'layers', tone: 'purple' },
          { label: 'Recurring / Retainer', value: c.recurring, icon: 'refresh', tone: 'teal' },
          { label: 'One-time & Training', value: c.all.length - c.recurring, icon: 'file', tone: 'orange' },
        ]}
      />

      <div className="cat-chips">
        <button type="button" className={`cat-chip ${!c.category ? 'is-active' : ''}`} onClick={() => c.setCategory('')}>
          All <b>{c.all.length}</b>
        </button>
        {c.categories.map((cat) => (
          <button type="button" key={cat.name} className={`cat-chip ${c.category === cat.name ? 'is-active' : ''}`} onClick={() => c.setCategory(cat.name)}>
            {cat.name} <b>{cat.count}</b>
          </button>
        ))}
      </div>

      <Card
        flush
        className="list-card"
        title={c.category || 'All Services'}
        subtitle={`${c.rows.length} service(s) · rates are indicative and editable on each PO`}
        actions={<div style={{ width: 280 }}><SearchInput value={c.search} onChange={c.setSearch} placeholder="Search service, SAC, billing…" /></div>}
      >
        {c.error ? (
          <EmptyState icon="alert" title="Could not load services" message={c.error} action={<Button icon="refresh" onClick={c.reload}>Retry</Button>} />
        ) : (
          <ServiceTable
            rows={c.rows}
            loading={c.loading}
            filtered={Boolean(c.category || c.search)}
            onEdit={setEditing}
            onDelete={setDeleting}
            onCreate={() => setEditing('new')}
          />
        )}
      </Card>

      {editing && (
        <ServiceFormDrawer
          service={editing === 'new' ? null : editing}
          categories={c.categories.map((x) => x.name)}
          defaultCategory={c.category}
          busy={c.busy}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete service?"
          message={` will be removed from the catalogue. Existing POs keep their own copy of this line.`}
          confirmLabel="Delete"
          loading={c.busy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
