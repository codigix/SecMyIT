import { useMemo, useState } from 'react';
import { MAX_MILESTONES } from '../constants';
import { calculateTotals } from '../utils/poCalculations';
import { emptyItem, emptyMilestone, formToPayload, instalmentRows, itemFromService, milestonesFromTerm, validatePoForm } from '../utils/poFormMapper';

/** All form state + rules for the Customer PO drawer. Components only render. */
export function usePoForm(initialValues, { customers, paymentTerms, services = [] }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const totals = useMemo(() => calculateTotals(values), [values]);

  const clearError = (key) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    clearError(name);
  };

  /** A term with a milestone template fills the schedule as percentages; "custom" terms keep what is there. */
  const selectPaymentTerm = (termId) => {
    const term = paymentTerms.find((t) => t.id === termId);
    const template = term?.milestones?.length ? milestonesFromTerm(term, values.startDate || values.poDate) : null;
    setValues((v) => (template ? { ...v, paymentTermId: termId, milestoneBasis: 'percent', milestones: template } : { ...v, paymentTermId: termId }));
    clearError('paymentTermId');
    clearError('milestones');
  };

  const selectCustomer = (customerId) => {
    setField('customerId', customerId);
    const customer = customers.find((c) => c.id === customerId);
    if (customer?.defaultPaymentTermId && !values.paymentTermId) selectPaymentTerm(customer.defaultPaymentTermId);
  };

  const listOps = (key, factory, max = Infinity) => ({
    update: (index, field, value) => {
      setValues((v) => ({ ...v, [key]: v[key].map((row, i) => (i === index ? { ...row, [field]: value } : row)) }));
      clearError(`${key}.${index}.${field}`);
      clearError(key);
    },
    add: () => setValues((v) => (v[key].length >= max ? v : { ...v, [key]: [...v[key], factory()] })),
    remove: (index) => setValues((v) => ({ ...v, [key]: v[key].filter((_, i) => i !== index) })),
  });

  const items = listOps('items', emptyItem);
  const milestones = listOps('milestones', () => emptyMilestone(), MAX_MILESTONES);

  /** Picking a catalogue item fills the line (incl. A / B / C in breakup pricing); the first also suggests the engagement type. */
  const selectService = (index, serviceId) => {
    const service = services.find((s) => s.id === serviceId);
    setValues((v) => ({
      ...v,
      engagementType: v.engagementType || service?.billing || '',
      items: v.items.map((row, i) => {
        if (i !== index) return row;
        return service ? { ...row, ...itemFromService(service, v.pricingMode, row.termYears) } : { ...row, serviceId: '', category: '' };
      }),
    }));
    ['description', 'unitPrice', 'sac', 'productCost'].forEach((f) => clearError(`items.${index}.${f}`));
    clearError('engagementType');
    clearError('items');
  };

  /** Switching fixed amounts ⇄ percentages keeps the current split. */
  const setMilestoneBasis = (basis) => {
    if (basis === values.milestoneBasis) return;
    setValues((v) => ({
      ...v,
      milestoneBasis: basis,
      milestones: v.milestones.map((m, i) => ({
        ...m,
        taxableAmount: totals.milestoneSplit[i]?.taxable ?? m.taxableAmount,
        percent: totals.milestoneSplit[i]?.percent ?? m.percent,
      })),
    }));
    clearError('milestones');
  };

  /** Appends equal instalments covering what is still unallocated (e.g. 12 quarterly support payments). */
  const addInstalments = ({ label, count, everyMonths, firstDue }) => {
    const byAmount = values.milestoneBasis === 'amount';
    const share = byAmount ? totals.unallocated : Math.round((100 - totals.percentSum) * 100) / 100;
    const room = MAX_MILESTONES - values.milestones.length;
    const n = Math.min(Number(count) || 0, room);
    if (n <= 0 || share <= 0 || !firstDue) return false;
    const rows = instalmentRows({ label: label || 'Instalment', count: n, everyMonths: Number(everyMonths), firstDue, share }).map((r) =>
      emptyMilestone(r.name, byAmount ? '' : r.value, r.dueDate, byAmount ? r.value : ''),
    );
    setValues((v) => ({ ...v, milestones: [...v.milestones, ...rows] }));
    clearError('milestones');
    return true;
  };

  const resetMilestonesFromTerm = () => {
    const term = paymentTerms.find((t) => t.id === values.paymentTermId);
    if (term?.milestones?.length) setValues((v) => ({ ...v, milestoneBasis: 'percent', milestones: milestonesFromTerm(term, v.startDate || v.poDate) }));
    clearError('milestones');
  };

  /** Returns { payload, errors }. payload is null when invalid (errors are then shown). */
  const validate = (action) => {
    const next = validatePoForm(values, totals);
    setErrors(next);
    return { errors: next, payload: Object.keys(next).length ? null : formToPayload(values, action) };
  };

  return {
    values,
    errors,
    totals,
    setErrors,
    setField,
    selectCustomer,
    selectPaymentTerm,
    selectService,
    updateItem: items.update,
    addItem: items.add,
    removeItem: (i) => values.items.length > 1 && items.remove(i),
    updateMilestone: milestones.update,
    addMilestone: milestones.add,
    removeMilestone: milestones.remove,
    clearMilestones: () => setValues((v) => ({ ...v, milestones: [] })),
    setMilestoneBasis,
    addInstalments,
    resetMilestonesFromTerm,
    canUseTemplate: Boolean(paymentTerms.find((t) => t.id === values.paymentTermId)?.milestones?.length),
    validate,
  };
}
