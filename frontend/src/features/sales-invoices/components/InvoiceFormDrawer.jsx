import { useEffect, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useDocument } from '../../../hooks/useDocument';
import { useForm } from '../../../hooks/useForm';
import { useOptions } from '../../../hooks/useOptions';
import { proformaInvoiceApi } from '../../../services/api/proformaInvoiceApi';
import { formatCurrency } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import AttachmentField from '../../sales-shared/components/AttachmentField';
import { emptyInvoiceForm, invoicePayload, invoiceToForm, validateInvoiceForm } from '../utils/invoiceForm';

const unique = (list, key, label) => [...new Map(list.map((x) => [x[key], { value: x[key], label: label(x) }])).values()];
const Auto = ({ label, value }) => (
  <div>
    <small>{label}</small>
    <strong>{value || '—'}</strong>
  </div>
);

/** Final sales invoice for one milestone; everything is taken from its proforma invoice. */
export default function InvoiceFormDrawer({ invoice, presetPiId, busy, onSave, onClose }) {
  const isEdit = Boolean(invoice);
  const form = useForm(invoice ? invoiceToForm(invoice) : emptyInvoiceForm(presetPiId || ''));
  const { values, errors, setField, patch, clearError } = form;

  const open = useOptions(proformaInvoiceApi, {}, []);
  const editPi = useDocument(proformaInvoiceApi, isEdit ? invoice.piId : undefined);
  const pis = useMemo(() => {
    const ready = open.items.filter((p) => p.permissions.canCreateInvoice);
    return editPi.doc && !ready.some((p) => p.id === editPi.doc.id) ? [editPi.doc, ...ready] : ready;
  }, [open.items, editPi.doc]);
  const pi = pis.find((p) => p.id === values.piId) || null;
  const money = (v) => formatCurrency(v, pi?.currency);

  useEffect(() => {
    if (!pi) return;
    patch({
      customerId: pi.customerId,
      poId: pi.poId,
      ...(values.description ? {} : { description: `${pi.milestoneName} billing — ${pi.milestonePercent}% of customer PO ${pi.customerPoNumber}` }),
    });
  }, [pi?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const customers = unique(pis, 'customerId', (p) => p.customerName);
  const pos = unique(pis.filter((p) => !values.customerId || p.customerId === values.customerId), 'poId', (p) => `${p.poCode} · ${p.customerPoNumber}`);
  const piOptions = pis.filter((p) => (!values.customerId || p.customerId === values.customerId) && (!values.poId || p.poId === values.poId));

  const pickPi = (piId) => {
    const next = pis.find((p) => p.id === piId);
    patch({ piId, description: '', customerId: next?.customerId || values.customerId, poId: next?.poId || values.poId });
    clearError('piId');
  };

  const submit = async (action) => {
    if (!form.validate(validateInvoiceForm)) return;
    await onSave(invoice?.id, invoicePayload(values, action), form.setErrors);
  };

  return (
    <Drawer
      width={720}
      title={isEdit ? `Edit ${invoice.code}` : 'Add Sales Invoice'}
      subtitle="Generate the final invoice for a billed milestone"
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          {pi && <span className="drawer-total">Total <b className="num">{money(pi.total)}</b></span>}
          <Button loading={busy} icon="file" onClick={() => submit('draft')}>Save Draft</Button>
          <Button variant="primary" loading={busy} icon="check" onClick={() => submit('submit')}>Submit Invoice</Button>
        </>
      }
    >
      <div className="dform">
        <div className="fsection">
          <div className="fsection__title"><h3>Billing Reference</h3><span>Submitted proforma invoices without a sales invoice</span></div>
          <FormGrid cols={2}>
            <SelectInput label="Select Customer" value={values.customerId} disabled={isEdit} onChange={(e) => patch({ customerId: e.target.value, poId: '', piId: '' })} placeholder="All customers" options={customers} />
            <SelectInput label="Select Customer PO" value={values.poId} disabled={isEdit} onChange={(e) => patch({ poId: e.target.value, piId: '' })} placeholder="All POs" options={pos} />
            <TextInput label="Sales Order" value={pi?.soCode || ''} placeholder="Auto-filled" disabled />
            <SelectInput
              label="Select Proforma Invoice / Milestone"
              required
              value={values.piId}
              error={errors.piId}
              disabled={isEdit}
              onChange={(e) => pickPi(e.target.value)}
              placeholder={open.loading ? 'Loading…' : piOptions.length ? 'Select PI / milestone' : 'Nothing ready to invoice'}
              options={piOptions.map((p) => ({ value: p.id, label: `${p.code} · ${p.milestoneName} (${p.milestonePercent}%) · ${p.paymentStatus}` }))}
            />
          </FormGrid>
          <div className="autofill">
            {pi ? (
              <>
                <Auto label="Customer" value={pi.customerName} />
                <Auto label="GSTIN" value={pi.billTo?.gstin} />
                <Auto label="City" value={pi.billTo?.city} />
                <Auto label="Customer PO No." value={pi.customerPoNumber} />
                <Auto label="Payment Terms" value={pi.paymentTermName} />
                <Auto label="Received on PI" value={money(pi.receivedAmount)} />
              </>
            ) : (
              <span className="autofill__empty">Customer details, amount and GST fill in from the proforma invoice.</span>
            )}
          </div>
          {pi && pi.balanceAmount > 0 && (
            <p className="form-note">{money(pi.balanceAmount)} is still unpaid on {pi.code}. The invoice will show it as outstanding.</p>
          )}
        </div>

        <div className="fsection">
          <div className="fsection__title"><h3>Invoice Details</h3></div>
          <div className="form-split">
            <FormGrid cols={2}>
              <TextInput label="Invoice Date" required type="date" value={values.invoiceDate} error={errors.invoiceDate} onChange={(e) => setField('invoiceDate', e.target.value)} />
              <TextInput label="Due Date" required type="date" min={values.invoiceDate} value={values.dueDate} error={errors.dueDate} onChange={(e) => setField('dueDate', e.target.value)} />
              <TextArea label="Billing Description" span={2} rows={3} value={values.description} onChange={(e) => setField('description', e.target.value)} />
              <div style={{ gridColumn: 'span 2' }}>
                <AttachmentField label="Attachments" value={values.attachment} error={errors.attachment} onChange={(file) => setField('attachment', file)} hint="Client sign-off, final report acceptance, timesheet…" />
              </div>
            </FormGrid>
            <AmountSummary
              rows={[
                { label: 'Invoice Amount', value: money(pi?.taxableAmount || 0) },
                { label: `Tax / GST${pi ? ` (${pi.taxPercent}%)` : ''}`, value: money(pi?.taxAmount || 0) },
                { label: 'Total Invoice Amount', value: money(pi?.total || 0), grand: true },
              ]}
            />
          </div>
        </div>
      </div>
    </Drawer>
  );
}
