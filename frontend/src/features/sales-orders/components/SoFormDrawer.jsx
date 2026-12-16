import { useEffect, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useForm } from '../../../hooks/useForm';
import { useOptions } from '../../../hooks/useOptions';
import { purchaseOrderApi } from '../../../services/api/purchaseOrderApi';
import { formatCurrency, formatDate } from '../../../utils/format';
import { emptySoForm, soToForm, validateSoForm } from '../utils/soForm';
import MilestonePreview from './MilestonePreview';

const Auto = ({ label, value }) => (
  <div>
    <small>{label}</small>
    <strong>{value || '—'}</strong>
  </div>
);

/**
 * Create / edit a Sales Order. Selecting a Customer PO auto-fills customer,
 * PO amount, payment terms and billing milestones (read-only here).
 */
export default function SoFormDrawer({ so, presetPoId, busy, onSave, onClose }) {
  const isEdit = Boolean(so);
  const form = useForm(so ? soToForm(so) : emptySoForm(presetPoId || ''));
  const { values, errors, setField, patch } = form;

  // Submitted POs without a sales order (derived status "Submitted").
  const options = useOptions(purchaseOrderApi, { status: 'Submitted' }, []);
  const po = useMemo(() => {
    if (isEdit) return { ...so.po, customerName: so.customerName, paymentTermName: so.paymentTermName, currency: so.currency, milestones: so.milestones };
    return options.items.find((p) => p.id === values.poId) || null;
  }, [isEdit, so, options.items, values.poId]);

  const selectPo = (poId) => {
    const next = options.items.find((p) => p.id === poId);
    patch({ poId, expectedDate: next?.deliveryDate || values.expectedDate });
    form.clearError('poId');
  };

  // A preset PO (from "Create Sales Order") fills the completion date once options arrive.
  useEffect(() => {
    if (!isEdit && po?.deliveryDate && !values.expectedDate) patch({ expectedDate: po.deliveryDate });
  }, [isEdit, po, values.expectedDate, patch]);

  const submit = async (action) => {
    if (!form.validate(validateSoForm)) return;
    await onSave(so?.id, { ...values, action }, form.setErrors);
  };

  return (
    <Drawer
      width={680}
      title={isEdit ? `Edit ${so.code}` : 'Add Sales Order'}
      subtitle="Create a sales order linked to a submitted customer PO"
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          {po && <span className="drawer-total">Order <b className="num">{formatCurrency(po.total, po.currency)}</b></span>}
          <Button loading={busy} icon="file" onClick={() => submit('save')}>Save</Button>
          <Button variant="primary" loading={busy} icon="check" onClick={() => submit('confirm')}>Confirm Order</Button>
        </>
      }
    >
      <div className="dform">
        <div className="fsection">
          <div className="fsection__title"><h3>Customer PO</h3><span>Only submitted POs without a sales order are listed</span></div>
          {isEdit ? (
            <TextInput label="Customer PO" value={`${so.poCode} · ${so.customerPoNumber} · ${so.customerName}`} disabled />
          ) : (
            <SelectInput
              label="Select Customer PO"
              required
              value={values.poId}
              error={errors.poId}
              onChange={(e) => selectPo(e.target.value)}
              placeholder={options.loading ? 'Loading…' : options.items.length ? 'Select customer PO' : 'No POs waiting for a sales order'}
              options={options.items.map((p) => ({ value: p.id, label: `${p.code} · ${p.customerPoNumber} · ${p.customerName}` }))}
            />
          )}

          <div className="autofill">
            {po ? (
              <>
                <Auto label="Customer" value={po.customerName} />
                <Auto label="Customer PO No." value={po.customerPoNumber} />
                <Auto label="PO Date" value={formatDate(po.poDate)} />
                <Auto label="PO Amount" value={formatCurrency(po.total, po.currency)} />
                <Auto label="Payment Terms" value={po.paymentTermName} />
                <Auto label="PO Validity" value={formatDate(po.validityDate)} />
              </>
            ) : (
              <span className="autofill__empty">Customer details, PO amount, payment terms and milestones fill in automatically.</span>
            )}
          </div>
        </div>

        {po && (
          <div className="fsection">
            <div className="fsection__title"><h3>Billing Milestones</h3><span>From the customer PO</span></div>
            <MilestonePreview milestones={po.milestones} currency={po.currency} />
          </div>
        )}

        <div className="fsection">
          <div className="fsection__title"><h3>Order Details</h3></div>
          <FormGrid cols={2}>
            <TextInput label="Order Date" required type="date" value={values.orderDate} error={errors.orderDate} onChange={(e) => setField('orderDate', e.target.value)} />
            <TextInput
              label="Expected Completion Date"
              required
              type="date"
              min={values.orderDate}
              value={values.expectedDate}
              error={errors.expectedDate}
              onChange={(e) => setField('expectedDate', e.target.value)}
            />
            <TextArea label="Remarks" span={2} value={values.remarks} onChange={(e) => setField('remarks', e.target.value)} placeholder="Scope notes, site / project reference…" />
          </FormGrid>
        </div>
      </div>
    </Drawer>
  );
}
