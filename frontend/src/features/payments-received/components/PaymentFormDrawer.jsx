import { useEffect, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useAsync } from '../../../hooks/useAsync';
import { useDocument } from '../../../hooks/useDocument';
import { useForm } from '../../../hooks/useForm';
import { useOptions } from '../../../hooks/useOptions';
import { bankAccountApi } from '../../../services/api/lookupApi';
import { proformaInvoiceApi } from '../../../services/api/proformaInvoiceApi';
import { formatCurrency, formatDate } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import AttachmentField from '../../sales-shared/components/AttachmentField';
import { emptyPaymentForm, paymentPayload, paymentToForm, validatePaymentForm } from '../utils/paymentForm';
import ModePicker from './ModePicker';

const unique = (list, key, label) => [...new Map(list.map((x) => [x[key], { value: x[key], label: label(x) }])).values()];

/**
 * Record money received against a proforma invoice.
 * Customer → Customer PO → Proforma Invoice narrow each other; amounts auto-fill.
 */
export default function PaymentFormDrawer({ receipt, presetPiId, busy, onSave, onClose }) {
  const isEdit = Boolean(receipt);
  const form = useForm(receipt ? paymentToForm(receipt) : emptyPaymentForm(presetPiId || ''));
  const { values, errors, setField, patch, clearError } = form;

  const open = useOptions(proformaInvoiceApi, {}, []);
  const editPi = useDocument(proformaInvoiceApi, isEdit ? receipt.piId : undefined);
  const banks = useAsync(() => bankAccountApi.list(), []);

  const pis = useMemo(() => {
    const payable = open.items.filter((p) => p.permissions.canRecordPayment);
    return editPi.doc && !payable.some((p) => p.id === editPi.doc.id) ? [editPi.doc, ...payable] : payable;
  }, [open.items, editPi.doc]);

  const pi = pis.find((p) => p.id === values.piId) || null;

  // Preset PI (from "Record Payment") → fill customer + PO selects once loaded.
  useEffect(() => {
    if (pi && (values.customerId !== pi.customerId || values.poId !== pi.poId)) patch({ customerId: pi.customerId, poId: pi.poId });
  }, [pi?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const customers = unique(pis, 'customerId', (p) => p.customerName);
  const pos = unique(pis.filter((p) => !values.customerId || p.customerId === values.customerId), 'poId', (p) => [p.poCode, p.customerPoNumber].filter(Boolean).join(' · '));
  const piOptions = pis.filter((p) => (!values.customerId || p.customerId === values.customerId) && (!values.poId || p.poId === values.poId));

  const previous = pi ? pi.receivedAmount : 0;
  const maxAmount = pi ? Math.max(pi.total - previous, 0) : undefined;
  const current = Number(values.amount) || 0;
  const remaining = pi ? Math.max(pi.total - previous - current, 0) : 0;
  const money = (v) => formatCurrency(v, pi?.currency);

  const pickCustomer = (customerId) => patch({ customerId, poId: '', piId: '' });
  const pickPo = (poId) => patch({ poId, piId: '' });
  const pickPi = (piId) => {
    const next = pis.find((p) => p.id === piId);
    patch({ piId, customerId: next?.customerId || values.customerId, poId: next?.poId || values.poId });
    clearError('piId');
  };

  const submit = async (action) => {
    if (!form.validate((v) => validatePaymentForm(v, maxAmount))) return;
    await onSave(receipt?.id, paymentPayload(values, action), form.setErrors);
  };

  return (
    <Drawer
      width={720}
      title={isEdit ? `Edit ${receipt.code}` : 'Add Payment Received'}
      subtitle="Record a full or partial payment against a proforma invoice"
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          {pi && <span className="drawer-total">Receiving <b className="num">{money(current)}</b></span>}
          <Button loading={busy} icon="file" onClick={() => submit('draft')}>Save</Button>
          <Button variant="primary" loading={busy} icon="check" onClick={() => submit('confirm')}>Confirm Receipt</Button>
        </>
      }
    >
      <div className="dform">
        <div className="fsection">
          <div className="fsection__title"><h3>Against Invoice</h3><span>Only submitted proforma invoices with a balance are listed</span></div>
          <FormGrid cols={3}>
            <SelectInput label="Select Customer" value={values.customerId} onChange={(e) => pickCustomer(e.target.value)} placeholder="All customers" options={customers} disabled={isEdit} />
            <SelectInput label="Select Customer PO" value={values.poId} onChange={(e) => pickPo(e.target.value)} placeholder="All POs" options={pos} disabled={isEdit} />
            <SelectInput
              label="Select Proforma Invoice"
              required
              value={values.piId}
              error={errors.piId}
              disabled={isEdit}
              onChange={(e) => pickPi(e.target.value)}
              placeholder={open.loading ? 'Loading…' : piOptions.length ? 'Select PI' : 'No open proforma invoices'}
              options={piOptions.map((p) => ({ value: p.id, label: `${p.code} · ${p.milestoneName} · ${formatCurrency(p.balanceAmount, p.currency)} due` }))}
            />
          </FormGrid>
        </div>

        <div className="fsection">
          <div className="fsection__title">
            <h3>Amount</h3>
            {pi && maxAmount > 0 && (
              <Button size="sm" variant="ghost" icon="check" onClick={() => setField('amount', maxAmount)}>Receive full balance</Button>
            )}
          </div>
          <div className="form-split">
            <FormGrid cols={2}>
              <TextInput label="Invoice Amount" value={pi ? money(pi.total) : ''} placeholder="Auto-filled" disabled />
              <TextInput label="Previous Received Amount" value={pi ? money(previous) : ''} placeholder="Auto-filled" disabled />
              <TextInput
                label="Current Received Amount"
                required
                type="number"
                min="0"
                step="0.01"
                value={values.amount}
                error={errors.amount}
                hint={pi ? `Up to ${money(maxAmount)}` : undefined}
                onChange={(e) => setField('amount', e.target.value)}
              />
              <TextInput label="Payment Date" required type="date" value={values.receiptDate} error={errors.receiptDate} onChange={(e) => setField('receiptDate', e.target.value)} />
            </FormGrid>
            <AmountSummary
              rows={[
                { label: 'Invoice Amount', value: money(pi?.total || 0) },
                { label: 'Previously Received', value: money(previous) },
                { label: 'This Payment', value: money(current), tone: 'green' },
                { label: 'Remaining Amount', value: money(remaining), grand: true },
              ]}
            />
          </div>
          {pi && <p className="form-note form-note--info">{current > 0 && remaining === 0 ? 'Full payment — this milestone will be fully paid.' : `Partial payment — ${money(remaining)} will stay pending on ${pi.code} (due ${formatDate(pi.dueDate)}).`}</p>}
        </div>

        <div className="fsection">
          <div className="fsection__title"><h3>Payment Details</h3></div>
          <ModePicker value={values.mode} onChange={(mode) => patch({ mode, ...(mode === 'Cash' ? { bankAccountId: '' } : {}) })} />
          <FormGrid cols={2}>
            {values.mode !== 'Cash' && (
              <>
                <SelectInput
                  label="Bank Account"
                  required
                  value={values.bankAccountId}
                  error={errors.bankAccountId}
                  onChange={(e) => setField('bankAccountId', e.target.value)}
                  placeholder="Select account credited"
                  options={(banks.data || []).filter((b) => b.status !== 'Inactive').map((b) => ({ value: b.id, label: `${b.bankName} · ${b.accountMasked}` }))}
                />
                <TextInput
                  label="Transaction Reference Number"
                  required
                  value={values.referenceNo}
                  error={errors.referenceNo}
                  onChange={(e) => setField('referenceNo', e.target.value)}
                  placeholder={values.mode === 'Cheque' ? 'Cheque no.' : values.mode === 'UPI' ? 'UPI ref / UTR' : 'NEFT / RTGS UTR'}
                />
              </>
            )}
            <AttachmentField label="Attach Payment Proof" value={values.proof} error={errors.proof} onChange={(file) => setField('proof', file)} />
            <TextArea label="Remarks" rows={2} value={values.remarks} onChange={(e) => setField('remarks', e.target.value)} />
          </FormGrid>
        </div>
      </div>
    </Drawer>
  );
}
