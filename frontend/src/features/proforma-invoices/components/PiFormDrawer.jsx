import { useEffect, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useDocument } from '../../../hooks/useDocument';
import { useForm } from '../../../hooks/useForm';
import { useOptions } from '../../../hooks/useOptions';
import { purchaseOrderApi } from '../../../services/api/purchaseOrderApi';
import { addDaysISO, formatCurrency, formatDate } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import { billablePos, emptyPiForm, piToForm, validatePiForm } from '../utils/piForm';

const Auto = ({ label, value }) => (
  <div>
    <small>{label}</small>
    <strong>{value || '—'}</strong>
  </div>
);

/**
 * Create / edit a Proforma Invoice: pick the PO, the sales order fills in, pick a
 * pending milestone and its %, amount and GST are calculated from the PO.
 */
export default function PiFormDrawer({ pi, preset, busy, onSave, onClose }) {
  const isEdit = Boolean(pi);
  const form = useForm(pi ? piToForm(pi) : emptyPiForm(preset.poId, preset.milestoneId));
  const { values, errors, setField, patch, clearError } = form;

  const options = useOptions(purchaseOrderApi, { status: 'In Progress' }, []);
  const editPo = useDocument(purchaseOrderApi, isEdit ? pi.poId : undefined);
  const pos = useMemo(() => (isEdit ? (editPo.doc ? [editPo.doc] : []) : billablePos(options.items)), [isEdit, editPo.doc, options.items]);

  const po = pos.find((p) => p.id === values.poId) || null;
  const milestones = (po?.milestones || []).filter((m) => m.stage === 'Pending' || m.id === pi?.milestoneId);
  const milestone = milestones.find((m) => m.id === values.milestoneId) || null;
  const money = (v) => formatCurrency(v, po?.currency);

  // Default payment due date = PI date + the customer's credit days.
  useEffect(() => {
    if (!isEdit && po?.creditDays !== undefined) patch({ dueDate: addDaysISO(values.piDate, po.creditDays) });
  }, [isEdit, po?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectPo = (poId) => {
    const next = pos.find((p) => p.id === poId);
    const firstPending = next?.milestones.find((m) => m.stage === 'Pending');
    patch({ poId, milestoneId: firstPending?.id || '' });
    clearError('poId');
    clearError('milestoneId');
  };

  const submit = async (action) => {
    if (!form.validate(validatePiForm)) return;
    await onSave(pi?.id, { ...values, action }, form.setErrors);
  };

  return (
    <Drawer
      width={700}
      title={isEdit ? `Edit ${pi.code}` : 'Add Proforma Invoice'}
      subtitle="Bill one milestone of a confirmed sales order"
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          {milestone && <span className="drawer-total">Total <b className="num">{money(milestone.amount)}</b></span>}
          <Button loading={busy} icon="file" onClick={() => submit('draft')}>Save Draft</Button>
          <Button variant="primary" loading={busy} icon="check" onClick={() => submit('submit')}>Submit PI</Button>
        </>
      }
    >
      <div className="dform">
        <div className="fsection">
          <div className="fsection__title"><h3>Order & Milestone</h3><span>Only POs with a confirmed sales order and pending milestones</span></div>
          <FormGrid cols={2}>
            <SelectInput
              label="Select Customer PO"
              required
              value={values.poId}
              error={errors.poId}
              disabled={isEdit}
              onChange={(e) => selectPo(e.target.value)}
              placeholder={options.loading ? 'Loading…' : pos.length ? 'Select customer PO' : 'No POs ready for billing'}
              options={pos.map((p) => ({ value: p.id, label: `${p.code} · ${p.customerPoNumber} · ${p.customerName}` }))}
            />
            <TextInput label="Sales Order" value={po?.salesOrder?.code || ''} placeholder="Auto-filled from the PO" disabled />
            <SelectInput
              label="Select Pending Milestone"
              required
              span={2}
              value={values.milestoneId}
              error={errors.milestoneId}
              onChange={(e) => setField('milestoneId', e.target.value)}
              placeholder={po ? 'Select milestone' : 'Select a PO first'}
              options={milestones.map((m) => ({ value: m.id, label: `${m.name} · ${m.percent}% · ${money(m.amount)} · due ${formatDate(m.dueDate)}` }))}
            />
          </FormGrid>

          <div className="autofill">
            {po ? (
              <>
                <Auto label="Customer" value={po.customerName} />
                <Auto label="Customer PO No." value={po.customerPoNumber} />
                <Auto label="Payment Terms" value={po.paymentTermName} />
                <Auto label="Milestone %" value={milestone ? `${milestone.percent}%` : null} />
                <Auto label="Milestone Due" value={milestone ? formatDate(milestone.dueDate) : null} />
                <Auto label="PO Total" value={money(po.total)} />
              </>
            ) : (
              <span className="autofill__empty">Customer details and milestone amounts fill in automatically.</span>
            )}
          </div>
        </div>

        <div className="fsection">
          <div className="fsection__title"><h3>Invoice Details</h3></div>
          <div className="form-split">
            <FormGrid cols={2}>
              <TextInput label="PI Date" required type="date" value={values.piDate} error={errors.piDate} onChange={(e) => setField('piDate', e.target.value)} />
              <TextInput label="Payment Due Date" required type="date" min={values.piDate} value={values.dueDate} error={errors.dueDate} onChange={(e) => setField('dueDate', e.target.value)} />
              <TextArea label="Terms & Conditions" span={2} rows={3} value={values.terms} onChange={(e) => setField('terms', e.target.value)} />
              <TextArea label="Notes" span={2} rows={2} value={values.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Shown on the PI" />
            </FormGrid>
            <AmountSummary
              rows={[
                { label: 'Milestone Amount', value: money(milestone?.taxableAmount || 0) },
                { label: 'Tax / GST', value: money(milestone?.taxAmount || 0) },
                { label: 'Total Amount', value: money(milestone?.amount || 0), grand: true },
              ]}
            />
          </div>
        </div>
      </div>
    </Drawer>
  );
}
