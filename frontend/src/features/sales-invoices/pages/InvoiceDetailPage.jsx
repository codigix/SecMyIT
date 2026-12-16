import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { salesInvoiceApi } from '../../../services/api/salesInvoiceApi';
import { formatCurrency, formatDateTime } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import { AttachmentLink } from '../../sales-shared/components/AttachmentField';
import DocumentDetailShell from '../../sales-shared/components/DocumentDetailShell';
import DocumentPreview from '../../sales-shared/components/DocumentPreview';
import LinkedDocs from '../../sales-shared/components/LinkedDocs';
import ProgressBar from '../../sales-shared/components/ProgressBar';
import { SALES_PATHS } from '../../sales-shared/constants';
import { openPrint } from '../../sales-shared/utils/print';
import { toInvoiceDocument } from '../utils/invoiceDocument';

function nextStep(inv, submit) {
  if (inv.status === 'Draft') return { tone: 'orange', icon: 'file', text: 'Draft invoice. Submit it to complete this milestone.', action: { label: 'Submit Invoice', icon: 'check', onClick: submit } };
  if (inv.status === 'Cancelled') return null;
  if (inv.outstandingAmount > 0) return { tone: 'blue', icon: 'wallet', text: `${formatCurrency(inv.outstandingAmount, inv.currency)} outstanding on this invoice.`, action: { label: 'Record Payment', icon: 'wallet', to: `${SALES_PATHS.payment}/new?piId=${inv.piId}` } };
  return { tone: 'green', icon: 'check', text: 'Milestone completed — invoiced and fully paid. Check reminders for the next milestone.', action: { label: 'Invoice Reminders', icon: 'bell', to: SALES_PATHS.reminders } };
}

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doc: inv, loading, error, reload } = useDocument(salesInvoiceApi, id);
  const { busy, run } = useActionRunner(reload);
  const [dialog, setDialog] = useState(null);

  if (error) return <EmptyState icon="alert" title="Sales invoice not found" message={error} />;
  if (loading && !inv) return <Spinner />;
  if (!inv) return null;

  const can = inv.permissions;
  const money = (v) => formatCurrency(v, inv.currency);
  const submit = () => run(() => salesInvoiceApi.submit(inv.id), `${inv.code} submitted`);

  return (
    <DocumentDetailShell
      step="invoice"
      section={{ label: 'Sales Invoice', to: SALES_PATHS.invoice }}
      doc={inv}
      description={`${inv.customerName} · ${inv.milestoneName} (${inv.milestonePercent}%) · ${inv.soCode}`}
      banner={nextStep(inv, submit)}
      actions={
        <>
          {can.canDelete && <Button variant="ghost" icon="trash" onClick={() => setDialog('delete')}>Delete</Button>}
          {can.canCancel && <Button variant="ghost" icon="close" onClick={() => setDialog('cancel')}>Cancel Invoice</Button>}
          {can.canEdit && <Button icon="edit" onClick={() => navigate(`${SALES_PATHS.invoice}/${inv.id}/edit`, { state: { from: `${SALES_PATHS.invoice}/${inv.id}` } })}>Edit</Button>}
          <Button icon="printer" onClick={() => openPrint('invoice', inv.id)}>Generate Invoice PDF</Button>
          {can.canSubmit && <Button variant="primary" icon="check" loading={busy} onClick={submit}>Submit Invoice</Button>}
          {can.canSend && <Button variant="primary" icon="send" loading={busy} onClick={() => run(() => salesInvoiceApi.send(inv.id), `Marked as sent to ${inv.customerName}`)}>Send to Customer</Button>}
        </>
      }
      preview={<DocumentPreview doc={toInvoiceDocument(inv)} />}
      aside={
        <>
          <Card title="Payment">
            <AmountSummary
              rows={[
                { label: 'Total Invoice', value: money(inv.total) },
                { label: 'Paid', value: money(inv.paidAmount), tone: 'green' },
                { label: 'Outstanding', value: money(inv.outstandingAmount), grand: true },
              ]}
            />
            <div className="summary-progress">
              <span className="muted">{inv.paymentStatus}</span>
              <ProgressBar percent={inv.total ? (inv.paidAmount / inv.total) * 100 : 0} />
            </div>
          </Card>
          <Card title="Document Chain">
            <LinkedDocs
              items={[
                { icon: 'file', label: 'Customer PO', code: inv.poCode, to: `${SALES_PATHS.po}/${inv.poId}` },
                { icon: 'cart', label: 'Sales Order', code: inv.soCode, to: `${SALES_PATHS.so}/${inv.salesOrderId}` },
                { icon: 'receipt', label: 'Proforma Invoice', code: inv.piCode, to: `${SALES_PATHS.pi}/${inv.piId}` },
                { icon: 'tax', label: 'Sales Invoice', code: inv.code, status: inv.status },
              ]}
            />
          </Card>
          <Card title="Attachments">
            <div className="side-actions">
              <AttachmentLink file={inv.attachment} />
              {inv.sentAt && <span className="muted">Sent {formatDateTime(inv.sentAt)}</span>}
            </div>
          </Card>
        </>
      }
    >
      {dialog && (
        <ConfirmDialog
          open
          title={dialog === 'delete' ? 'Delete sales invoice?' : 'Cancel sales invoice?'}
          message={dialog === 'delete' ? `${inv.code} will be removed.` : `${inv.code} will be cancelled. If the order was closed it reopens automatically.`}
          confirmLabel={dialog === 'delete' ? 'Delete' : 'Cancel Invoice'}
          loading={busy}
          onConfirm={async () => {
            const ok = await run(() => (dialog === 'delete' ? salesInvoiceApi.remove(inv.id) : salesInvoiceApi.cancel(inv.id)), dialog === 'delete' ? 'Sales invoice deleted' : 'Sales invoice cancelled');
            if (ok) (dialog === 'delete' ? navigate(SALES_PATHS.invoice) : setDialog(null));
          }}
          onCancel={() => setDialog(null)}
        />
      )}
    </DocumentDetailShell>
  );
}
