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

/** Numbered step card; `locked` greys it out until the previous step is done. */
const Step = ({ n, title, desc, locked, children }) => (
  <section className={`pi-step ${locked ? 'is-locked' : ''}`}>
    <header className="pi-step__head">
      <span className="pi-step__num">{n}</span>
      <div>
        <h3>{title}</h3>
        <p>{desc}</p>
      </div>
    </header>
    <div className="pi-step__body">{children}</div>
  </section>
);

/**
 * Proforma Invoice creation in two steps:
 *  1. Select the registered Customer PO.
 *  2. Create the Proforma Invoice — the first pending milestone is pre-selected.
 */
export default function PiFormDrawer({ pi, preset, busy, onSave, onClose }) {
  const isEdit = Boolean(pi);
  const form = useForm(pi ? piToForm(pi) : emptyPiForm(preset.poId, preset.milestoneId));
  const { values, errors, setField, patch, clearError } = form;

  const options = useOptions(purchaseOrderApi, {}, []);
  const editPo = useDocument(purchaseOrderApi, isEdit ? pi.poId : undefined);
  const pos = useMemo(() => (isEdit ? (editPo.doc ? [editPo.doc] : []) : billablePos(options.items)), [isEdit, editPo.doc, options.items]);

  const po = pos.find((p) => p.id === values.poId) || null;
  const milestones = (po?.milestones || []).filter((m) => m.stage === 'Pending' || m.id === pi?.milestoneId);
  const milestone = milestones.find((m) => m.id === values.milestoneId) || null;
  const money = (v) => formatCurrency(v, po?.currency);
  const isFirst = po && !po.milestones.some((m) => m.pi);

  // A PO preset from a link (e.g. "Create Proforma Invoice" on the PO) gets its first pending milestone.
  useEffect(() => {
    if (!isEdit && po && !values.milestoneId) {
      const firstPending = po.milestones.find((m) => m.stage === 'Pending');
      if (firstPending) patch({ milestoneId: firstPending.id });
    }
  }, [isEdit, po?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Default payment due date = PI date + the PO's credit days.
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
      width={780}
      title={isEdit ? `Edit ${pi.code}` : 'Proforma Invoice Creation'}
      subtitle="Select the registered Customer PO and create the Proforma Invoice."
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          {milestone && <span className="drawer-total">Total <b className="num">{money(milestone.amount)}</b></span>}
          <Button loading={busy} icon="file" disabled={!po} onClick={() => submit('draft')}>Save Draft</Button>
          <Button variant="primary" loading={busy} icon="check" disabled={!po} onClick={() => submit('submit')}>Submit PI</Button>
        </>
      }
    >
      <div className="dform pi-steps">
        <Step n={1} title="Select Customer PO" desc="Pick the registered (submitted) Customer PO to bill.">
          <SelectInput
            label="Registered Customer PO"
            required
            value={values.poId}
            error={errors.poId}
            disabled={isEdit}
            onChange={(e) => selectPo(e.target.value)}
            placeholder={options.loading ? 'Loading…' : pos.length ? 'Search PO number, customer PO no. or customer' : 'No registered POs with pending milestones'}
            options={pos.map((p) => ({ value: p.id, label: [p.code, p.customerPoNumber, p.customerName].filter(Boolean).join(' · ') }))}
          />
          <div className="autofill">
            {po ? (
              <>
                <Auto label="Customer" value={po.customerName} />
                <Auto label="Customer PO No." value={po.customerPoNumber} />
                <Auto label="PO Date" value={formatDate(po.poDate)} />
                <Auto label="PO Total" value={money(po.total)} />
                <Auto label="Payment Terms" value={po.paymentTermName} />
                <Auto label="Pending Milestones" value={`${po.milestones.filter((m) => m.stage === 'Pending').length} of ${po.milestones.length}`} />
              </>
            ) : (
              <span className="autofill__empty">Customer, PO and payment details fill in automatically.</span>
            )}
          </div>
        </Step>

        <Step
          n={2}
          title={isFirst && !isEdit ? 'Create First Proforma Invoice' : 'Create Proforma Invoice'}
          desc={po ? 'The next pending milestone is selected; amount and GST come from the PO.' : 'Select a Customer PO in step 1 first.'}
          locked={!po}
        >
          <FormGrid cols={2}>
            <SelectInput
              label="Billing Milestone"
              required
              span={2}
              value={values.milestoneId}
              error={errors.milestoneId}
              disabled={!po}
              onChange={(e) => setField('milestoneId', e.target.value)}
              placeholder={po ? 'Select milestone' : 'Select a PO first'}
              options={milestones.map((m) => ({ value: m.id, label: `${m.name} · ${m.percent}% · ${money(m.amount)} · due ${formatDate(m.dueDate)}` }))}
            />
          </FormGrid>
          <div className="form-split">
            <FormGrid cols={2}>
              <TextInput label="PI Date" required type="date" disabled={!po} value={values.piDate} error={errors.piDate} onChange={(e) => setField('piDate', e.target.value)} />
              <TextInput label="Payment Due Date" required type="date" disabled={!po} min={values.piDate} value={values.dueDate} error={errors.dueDate} onChange={(e) => setField('dueDate', e.target.value)} />
              <TextArea label="Terms & Conditions" span={2} rows={3} disabled={!po} value={values.terms} onChange={(e) => setField('terms', e.target.value)} />
              <TextArea label="Notes" span={2} rows={2} disabled={!po} value={values.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Shown on the PI" />
            </FormGrid>
            <AmountSummary
              rows={[
                { label: 'Milestone Amount', value: money(milestone?.taxableAmount || 0) },
                { label: 'Tax / GST', value: money(milestone?.taxAmount || 0) },
                { label: 'Total Amount', value: money(milestone?.amount || 0), grand: true },
              ]}
            />
          </div>
        </Step>
      </div>
    </Drawer>
  );
}
