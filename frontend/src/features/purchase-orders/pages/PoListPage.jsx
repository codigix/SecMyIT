import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { useDocumentList } from '../../../hooks/useDocumentList';
import { purchaseOrderApi } from '../../../services/api/purchaseOrderApi';
import DocFilters from '../../sales-shared/components/DocFilters';
import SalesListLayout from '../../sales-shared/components/SalesListLayout';
import { SALES_PATHS } from '../../sales-shared/constants';
import { useDrawerRoute } from '../../sales-shared/hooks/useDrawerRoute';
import PoDeleteDialog from '../components/PoDeleteDialog';
import PoFormDrawer from '../components/PoFormDrawer';
import PoKpiRow from '../components/PoKpiRow';
import PoTable from '../components/PoTable';
import { PO_STATUSES } from '../constants';
import { usePoLookups } from '../hooks/usePoLookups';
import '../purchaseOrders.css';

/** Customer PO list. /new and /:id/edit open the drawer on top (see useDrawerRoute). */
export default function PoListPage() {
  const navigate = useNavigate();
  const drawer = useDrawerRoute(SALES_PATHS.po);
  const list = useDocumentList(purchaseOrderApi);
  const lookups = usePoLookups();
  const editing = useDocument(purchaseOrderApi, drawer.editId);
  const { busy, run } = useActionRunner(list.reload);
  const [toDelete, setToDelete] = useState(null);

  const drawerReady = lookups.ready && (drawer.isCreate || (drawer.editId && editing.doc));

  const onSave = async (id, payload, onFieldErrors) => {
    const message = payload.action === 'submit' ? 'Customer PO submitted' : id ? 'Customer PO updated' : 'Customer PO saved as draft';
    const saved = await run(() => (id ? purchaseOrderApi.update(id, payload) : purchaseOrderApi.create(payload)), message, onFieldErrors);
    if (saved) drawer.close();
  };

  return (
    <SalesListLayout
      step="po"
      title="Customer PO"
      description="Receive and register customer purchase orders with their billing milestones"
      actions={<Button variant="primary" icon="plus" onClick={() => drawer.openCreate()}>Add Customer PO</Button>}
      kpis={<PoKpiRow summary={list.summary} />}
      filters={<DocFilters list={list} statuses={PO_STATUSES} searchPlaceholder="Search PO no., customer PO ref, customer…" dateLabel="PO Date" />}
      list={list}
      errorTitle="Could not load customer POs"
      overlays={
        <>
          {drawerReady && (
            <PoFormDrawer key={drawer.editId || 'new'} po={drawer.isCreate ? null : editing.doc} lookups={lookups} busy={busy} onSave={onSave} onClose={drawer.close} />
          )}
          {toDelete && (
            <PoDeleteDialog
              po={toDelete}
              busy={busy}
              onConfirm={async (id) => (await run(() => purchaseOrderApi.remove(id), 'Customer PO deleted')) && setToDelete(null)}
              onCancel={() => setToDelete(null)}
            />
          )}
        </>
      }
    >
      <PoTable
        list={list}
        onView={(po) => drawer.openView(po.id)}
        onEdit={(po) => drawer.openEdit(po.id)}
        onSubmit={(po) => run(() => purchaseOrderApi.submit(po.id), `${po.code} submitted`)}
        onCreateOrder={(po) => navigate(`${SALES_PATHS.so}/new?poId=${po.id}`)}
        onDelete={setToDelete}
        onCreate={() => drawer.openCreate()}
      />
    </SalesListLayout>
  );
}
