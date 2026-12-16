import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { Field, FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useForm } from '../../../hooks/useForm';
import { formatCurrency } from '../../../utils/format';
import { ENGAGEMENT_TYPES, SERVICE_UNITS, TAX_RATES } from '../../purchase-orders/constants';
import { SERVICE_KINDS, emptyService, kindDefaults, serviceToForm, validateService } from '../utils/serviceForm';

/**
 * Add / edit a catalogue service. Mount only when open.
 * onSave(id, values, onFieldErrors) — id is null for a new service.
 */
export default function ServiceFormDrawer({ service, categories, defaultCategory, busy, onSave, onClose }) {
  const { values, errors, setField, patch, setErrors, validate } = useForm(service ? serviceToForm(service) : emptyService(defaultCategory));
  const product = values.kind === 'product';
  const text = (name) => ({ value: values[name], error: errors[name], onChange: (e) => setField(name, e.target.value) });
  const options = (list) => list.map((x) => ({ value: x, label: x }));
  const total = product ? Number(values.rate || 0) + Number(values.otc || 0) + Number(values.support || 0) : Number(values.rate || 0);

  const submit = () => {
    if (!validate(validateService)) return;
    onSave(service?.id || null, values, setErrors);
  };

  return (
    <Drawer
      width={640}
      title={service ? `Edit ${service.name}` : 'Add Service'}
      subtitle={service ? `${service.code} · ${service.category}` : 'New service or product for Customer PO lines'}
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          <span className="drawer-total">
            {product ? 'A + B + C' : 'Rate'} <b className="num">{formatCurrency(total, 'INR')}</b>
          </span>
          <Button variant="primary" icon="check" loading={busy} onClick={submit}>{service ? 'Save Changes' : 'Add Service'}</Button>
        </>
      }
    >
      <div className="dform">
        <div className="field">
          <span className="field__label">Type</span>
          <div className="segmented" role="radiogroup" aria-label="Type">
            {SERVICE_KINDS.map((k) => (
              <button key={k.value} type="button" role="radio" aria-checked={values.kind === k.value} className={values.kind === k.value ? 'is-active' : ''} onClick={() => patch(kindDefaults(k.value))}>
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <FormGrid cols={2}>
          <TextInput label="Service / Product Name" required span={2} placeholder={product ? 'e.g. Privileged Access Management (PAM)' : 'e.g. Web Application VAPT'} {...text('name')} />
          <Field label="Category / Practice Area" required error={errors.category} hint="Pick one or type a new category">
            <input className="control" list="svc-categories" placeholder="e.g. Cybersecurity Services" value={values.category} onChange={(e) => setField('category', e.target.value)} />
            <datalist id="svc-categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </Field>
          {product ? (
            <TextInput label="OEM / Brand" placeholder="e.g. Sectona PAM, ManageEngine…" {...text('oem')} />
          ) : (
            <span />
          )}
          <SelectInput label="Engagement / Billing" required options={options(ENGAGEMENT_TYPES)} {...text('billing')} />
          <SelectInput label="Unit" required options={options(SERVICE_UNITS)} {...text('unit')} />
          <TextInput label="SAC Code" required inputMode="numeric" maxLength={6} hint="997331 licences · 998313 consulting · 998316 managed · 999293 training" {...text('sac')} />
          <SelectInput label="GST" options={TAX_RATES.map((t) => ({ value: t, label: `${t}%` }))} {...text('taxPercent')} />
        </FormGrid>

        <div className="fsection__title">
          <div>
            <h3>Default Pricing</h3>
            <span>Filled into the PO line when this item is picked; always editable on the PO.</span>
          </div>
        </div>
        <FormGrid cols={3}>
          <TextInput label={product ? 'Product / Licence Cost (A)' : 'Rate per Unit'} required type="number" min="0" step="any" {...text('rate')} />
          {product && (
            <>
              <TextInput label="OTC / Implementation (B)" type="number" min="0" step="any" {...text('otc')} />
              <TextInput label="Management & Support (C)" type="number" min="0" step="any" {...text('support')} />
            </>
          )}
        </FormGrid>

        <TextArea label="Scope / Description (optional)" rows={4} placeholder="Features, deliverables, SLA…" {...text('description')} />
      </div>
    </Drawer>
  );
}
