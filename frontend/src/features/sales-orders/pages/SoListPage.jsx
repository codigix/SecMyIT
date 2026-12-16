import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { useDocumentList } from '../../../hooks/useDocumentList';
import { salesOrderApi } from '../../../services/api/salesOrderApi';
import { formatCompact } from '../../../utils/format';
import DocFilters from '../../sales-shared/components/DocFilters';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import SalesListLayout from '../../sales-shared/components/SalesListLayout';
import { SALES_PATHS } from '../../sales-shared/constants';
import { useDrawerRoute } from '../../sales-shared/hooks/useDrawerRoute';
import SoFormDrawer from '../components/SoFormDrawer';
import SoTable from '../components/SoTable';
import { SO_STATUSES } from '../utils/soForm';

export default function SoListPage() {
  const navigate = useNavigate();
  const drawer = useDrawerRoute(SALES_PATHS.so);
  const list = useDocumentList(salesOrderApi);
  const editing = useDocument(salesOrderApi, drawer.editId);
  const { busy, run } = useActionRunner(list.reload);
  const [toDelete, setToDelete] = useState(null);
  const s = list.summary;
  const money = (v) => (s ? formatCompact(v) : '—');

  const onSave = async (id, payload, onFieldErrors) => {
    const message = payload.action === 'confirm' ? 'Sales order confirmed' : 'Sales order saved';
    const saved = await run(() => (id ? salesOrderApi.update(id, payload) : salesOrderApi.create(payload)), message, onFieldErrors);
    if (saved) navigate(`${SALES_PATHS.so}/${saved.id}`);
  };

  return (
    <SalesListLayout
      step="so"
      title="Sales Order"
      description="Sales orders linked to customer POs, with invoicing and collection progress"
      actions={<Button variant="primary" icon="plus" onClick={() => drawer.openCreate()}>Add Sales Order</Button>}
      kpis={
        <KpiStrip
          items={[
            { icon: 'cart', tone: 'purple', label: 'Sales Orders', value: s?.totalOrders ?? '—' },
            { icon: 'money', tone: 'blue', label: 'Order Value', value: money(s?.orderValue) },
            { icon: 'receipt', tone: 'orange', label: 'Invoiced', value: money(s?.invoiced) },
            { icon: 'wallet', tone: 'teal', label: 'Received', value: money(s?.received) },
            { icon: 'clock', tone: 'coral', label: 'Balance', value: money(s?.balance) },
          ]}
        />
      }
      filters={<DocFilters list={list} statuses={SO_STATUSES} searchPlaceholder="Search SO no., PO no., customer…" dateLabel="Order Date" />}
      list={list}
      errorTitle="Could not load sales orders"
      overlays={
        <>
          {(drawer.isCreate || (drawer.editId && editing.doc)) && (
            <SoFormDrawer
              key={drawer.editId || 'new'}
              so={drawer.isCreate ? null : editing.doc}
              presetPoId={drawer.params.get('poId')}
              busy={busy}
              onSave={onSave}
              onClose={drawer.close}
            />
          )}
          {toDelete && (
            <ConfirmDialog
              open
              title="Delete sales order?"
              message={`${toDelete.code} (${toDelete.customerName}) is a draft and will be removed. The customer PO stays.`}
              confirmLabel="Delete"
              loading={busy}
              onConfirm={async () => (await run(() => salesOrderApi.remove(toDelete.id), 'Sales order deleted')) && setToDelete(null)}
              onCancel={() => setToDelete(null)}
            />
          )}
        </>
      }
    >
      <SoTable
        list={list}
        onView={(so) => drawer.openView(so.id)}
        onEdit={(so) => drawer.openEdit(so.id)}
        onConfirm={(so) => run(() => salesOrderApi.confirm(so.id), `${so.code} confirmed`)}
        onRaisePi={(so) => {
          const m = so.milestones.find((x) => x.stage === 'Pending');
          navigate(`${SALES_PATHS.pi}/new?poId=${so.poId}&milestoneId=${m.id}`);
        }}
        onDelete={setToDelete}
        onCreate={() => drawer.openCreate()}
      />
    </SalesListLayout>
  );
}
