import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { useDocumentList } from '../../../hooks/useDocumentList';
import { salesInvoiceApi } from '../../../services/api/salesInvoiceApi';
import { formatCompact } from '../../../utils/format';
import DocFilters from '../../sales-shared/components/DocFilters';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import SalesListLayout from '../../sales-shared/components/SalesListLayout';
import { SALES_PATHS } from '../../sales-shared/constants';
import { useDrawerRoute } from '../../sales-shared/hooks/useDrawerRoute';
import { openPrint } from '../../sales-shared/utils/print';
import InvoiceFormDrawer from '../components/InvoiceFormDrawer';
import InvoiceTable from '../components/InvoiceTable';
import { INVOICE_STATUSES } from '../utils/invoiceForm';

export default function InvoiceListPage() {
  const navigate = useNavigate();
  const drawer = useDrawerRoute(SALES_PATHS.invoice);
  const list = useDocumentList(salesInvoiceApi);
  const editing = useDocument(salesInvoiceApi, drawer.editId);
  const { busy, run } = useActionRunner(list.reload);
  const [toDelete, setToDelete] = useState(null);
  const s = list.summary;
  const money = (v) => (s ? formatCompact(v) : '—');

  const onSave = async (id, payload, onFieldErrors) => {
    const message = payload.action === 'submit' ? 'Sales invoice submitted' : 'Sales invoice saved as draft';
    const saved = await run(() => (id ? salesInvoiceApi.update(id, payload) : salesInvoiceApi.create(payload)), message, onFieldErrors);
    if (saved) navigate(`${SALES_PATHS.invoice}/${saved.id}`);
  };

  const handlers = {
    view: (i) => drawer.openView(i.id),
    edit: (i) => drawer.openEdit(i.id),
    submit: (i) => run(() => salesInvoiceApi.submit(i.id), `${i.code} submitted`),
    send: (i) => run(() => salesInvoiceApi.send(i.id), `${i.code} marked as sent to ${i.customerName}`),
    print: (i) => openPrint('invoice', i.id),
    remove: setToDelete,
  };

  return (
    <SalesListLayout
      step="invoice"
      title="Sales Invoice"
      description="Final tax invoices linked to the customer PO, sales order and proforma"
      actions={<Button variant="primary" icon="plus" onClick={() => drawer.openCreate()}>Add Sales Invoice</Button>}
      kpis={
        <KpiStrip
          items={[
            { icon: 'tax', tone: 'purple', label: 'Invoices', value: s?.total ?? '—' },
            { icon: 'money', tone: 'blue', label: 'Invoiced', value: money(s?.invoiced) },
            { icon: 'receipt', tone: 'orange', label: 'Tax / GST', value: money(s?.tax) },
            { icon: 'wallet', tone: 'teal', label: 'Paid', value: money(s?.paid) },
            { icon: 'clock', tone: 'coral', label: 'Outstanding', value: money(s?.outstanding) },
          ]}
        />
      }
      filters={<DocFilters list={list} statuses={INVOICE_STATUSES} searchPlaceholder="Search invoice, PI, PO, SO, customer…" dateLabel="Invoice Date" />}
      list={list}
      errorTitle="Could not load sales invoices"
      overlays={
        <>
          {(drawer.isCreate || (drawer.editId && editing.doc)) && (
            <InvoiceFormDrawer
              key={drawer.editId || 'new'}
              invoice={drawer.isCreate ? null : editing.doc}
              presetPiId={drawer.params.get('piId')}
              busy={busy}
              onSave={onSave}
              onClose={drawer.close}
            />
          )}
          {toDelete && (
            <ConfirmDialog
              open
              title="Delete sales invoice?"
              message={`${toDelete.code} is a draft and will be removed.`}
              confirmLabel="Delete"
              loading={busy}
              onConfirm={async () => (await run(() => salesInvoiceApi.remove(toDelete.id), 'Sales invoice deleted')) && setToDelete(null)}
              onCancel={() => setToDelete(null)}
            />
          )}
        </>
      }
    >
      <InvoiceTable list={list} handlers={handlers} onCreate={() => drawer.openCreate()} />
    </SalesListLayout>
  );
}
