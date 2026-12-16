import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { useDocumentList } from '../../../hooks/useDocumentList';
import { proformaInvoiceApi } from '../../../services/api/proformaInvoiceApi';
import { formatCompact } from '../../../utils/format';
import DocFilters from '../../sales-shared/components/DocFilters';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import SalesListLayout from '../../sales-shared/components/SalesListLayout';
import { SALES_PATHS } from '../../sales-shared/constants';
import { useDrawerRoute } from '../../sales-shared/hooks/useDrawerRoute';
import { openPrint } from '../../sales-shared/utils/print';
import PiFormDrawer from '../components/PiFormDrawer';
import PiTable from '../components/PiTable';
import { PI_STATUSES } from '../utils/piForm';

export default function PiListPage() {
  const navigate = useNavigate();
  const drawer = useDrawerRoute(SALES_PATHS.pi);
  const list = useDocumentList(proformaInvoiceApi);
  const editing = useDocument(proformaInvoiceApi, drawer.editId);
  const { busy, run } = useActionRunner(list.reload);
  const [toDelete, setToDelete] = useState(null);
  const s = list.summary;
  const money = (v) => (s ? formatCompact(v) : '—');

  const onSave = async (id, payload, onFieldErrors) => {
    const message = payload.action === 'submit' ? 'Proforma invoice submitted' : 'Proforma invoice saved as draft';
    const saved = await run(() => (id ? proformaInvoiceApi.update(id, payload) : proformaInvoiceApi.create(payload)), message, onFieldErrors);
    if (saved) navigate(`${SALES_PATHS.pi}/${saved.id}`);
  };

  const handlers = {
    view: (pi) => drawer.openView(pi.id),
    edit: (pi) => drawer.openEdit(pi.id),
    submit: (pi) => run(() => proformaInvoiceApi.submit(pi.id), `${pi.code} submitted`),
    send: (pi) => run(() => proformaInvoiceApi.send(pi.id), `${pi.code} marked as sent to ${pi.customerName}`),
    print: (pi) => openPrint('proforma', pi.id),
    pay: (pi) => navigate(`${SALES_PATHS.payment}/new?piId=${pi.id}`),
    remove: setToDelete,
  };

  return (
    <SalesListLayout
      step="pi"
      title="Proforma Invoice"
      description="Proforma invoices raised per billing milestone, with payment status"
      actions={<Button variant="primary" icon="plus" onClick={() => drawer.openCreate()}>Add Proforma Invoice</Button>}
      kpis={
        <KpiStrip
          items={[
            { icon: 'receipt', tone: 'purple', label: 'Proforma Invoices', value: s?.total ?? '—' },
            { icon: 'money', tone: 'blue', label: 'Billed', value: money(s?.billed) },
            { icon: 'wallet', tone: 'teal', label: 'Received', value: money(s?.received) },
            { icon: 'clock', tone: 'coral', label: 'Pending', value: money(s?.pending) },
            { icon: 'file', tone: 'orange', label: 'Drafts', value: s?.drafts ?? '—' },
          ]}
        />
      }
      filters={<DocFilters list={list} statuses={PI_STATUSES} searchPlaceholder="Search PI no., PO, SO, customer, milestone…" dateLabel="PI Date" />}
      list={list}
      errorTitle="Could not load proforma invoices"
      overlays={
        <>
          {(drawer.isCreate || (drawer.editId && editing.doc)) && (
            <PiFormDrawer
              key={drawer.editId || 'new'}
              pi={drawer.isCreate ? null : editing.doc}
              preset={{ poId: drawer.params.get('poId') || '', milestoneId: drawer.params.get('milestoneId') || '' }}
              busy={busy}
              onSave={onSave}
              onClose={drawer.close}
            />
          )}
          {toDelete && (
            <ConfirmDialog
              open
              title="Delete proforma invoice?"
              message={`${toDelete.code} is a draft and will be removed. The milestone becomes pending again.`}
              confirmLabel="Delete"
              loading={busy}
              onConfirm={async () => (await run(() => proformaInvoiceApi.remove(toDelete.id), 'Proforma invoice deleted')) && setToDelete(null)}
              onCancel={() => setToDelete(null)}
            />
          )}
        </>
      }
    >
      <PiTable list={list} handlers={handlers} onCreate={() => drawer.openCreate()} />
    </SalesListLayout>
  );
}
