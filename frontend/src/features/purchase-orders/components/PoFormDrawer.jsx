import { useEffect, useRef, useState } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Icon from '../../../components/ui/Icon';
import { formatCurrency } from '../../../utils/format';
import { usePoForm } from '../hooks/usePoForm';
import { emptyPoForm, poToForm, sectionOfField } from '../utils/poFormMapper';
import { PoEngagementSection, PoLetterSection } from './PoDetailsSection';
import PoLineItemsEditor from './PoLineItemsEditor';
import PoMilestonesEditor from './PoMilestonesEditor';
import PoRemarksSummary from './PoRemarksSummary';
import PoTermsSection from './PoTermsSection';
import '../poForm.css';

const filled = (...vals) => vals.every((v) => v !== undefined && v !== null && String(v).trim() !== '');

/** The form's sections, in the order they are filled. */
const SECTIONS = [
  { key: 'letter', label: 'Customer PO Information', done: (v) => filled(v.customerId, v.customerPoNumber, v.poDate) },
  { key: 'engagement', label: 'Engagement & Contract', done: (v) => filled(v.engagementName, v.engagementType, v.startDate, v.deliveryDate, v.paymentTermId) },
  { key: 'items', label: 'Items & Pricing', count: (v) => v.items.length, done: (v) => v.items.length > 0 && v.items.every((i) => filled(i.description)) },
  { key: 'milestones', label: 'Billing Milestones', count: (v) => v.milestones.length, done: (v, t) => v.milestones.length > 0 && t.balanced },
  { key: 'terms', label: 'Terms & Attachment', done: (v) => filled(v.terms) || Boolean(v.attachment) },
];

/**
 * Create / edit a Customer PO: a full-screen, single-page form in numbered sections.
 * Mount only when open. onSave(id, payload, onFieldErrors) — payload.action is 'draft' or 'submit'.
 */
export default function PoFormDrawer({ po, lookups, busy, onSave, onClose }) {
  const form = usePoForm(po ? poToForm(po) : emptyPoForm(), lookups);
  const [active, setActive] = useState('letter');
  const rootRef = useRef(null);
  const isEdit = Boolean(po);
  const isDraft = !po || po.status === 'Draft';

  const sectionEl = (key) => rootRef.current?.querySelector(`[data-section="${key}"]`);
  const goTo = (key) => {
    setActive(key);
    sectionEl(key)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Highlight the section currently in view.
  useEffect(() => {
    const scroller = rootRef.current?.closest('.drawer__body');
    if (!scroller) return undefined;
    const onScroll = () => {
      const top = scroller.getBoundingClientRect().top + 90;
      const current = SECTIONS.filter((s) => sectionEl(s.key)?.getBoundingClientRect().top <= top).pop();
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
      setActive(atEnd ? SECTIONS[SECTIONS.length - 1].key : current?.key || SECTIONS[0].key);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  const errorSections = new Set(Object.keys(form.errors).filter((k) => form.errors[k]).map(sectionOfField));
  const showFirstError = (errors) => {
    const first = Object.keys(errors).find((k) => errors[k]);
    if (first) goTo(sectionOfField(first));
  };

  const submit = async (action) => {
    const { payload, errors } = form.validate(action);
    if (!payload) return showFirstError(errors);
    await onSave(po?.id, payload, (serverErrors) => {
      form.setErrors(serverErrors);
      showFirstError(serverErrors);
    });
    return undefined;
  };

  const doneCount = SECTIONS.filter((s) => s.done(form.values, form.totals)).length;

  return (
    <Drawer
      width="100%"
      className="drawer--full"
      title={isEdit ? `Edit ${po.code}` : 'Add Customer PO'}
      subtitle={isEdit ? `${po.customerName} · ${po.status}` : 'Enter the customer’s purchase order exactly as received: items, values and payment schedule'}
      onClose={onClose}
      footer={
        <div className="po-foot">
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          <span className="drawer-total">
            Total <b className="num">{formatCurrency(form.totals.total, form.values.currency)}</b>
          </span>
          {isDraft ? (
            <>
              <Button loading={busy} icon="file" onClick={() => submit('draft')}>Save Draft</Button>
              <Button variant="primary" loading={busy} icon="check" onClick={() => submit('submit')}>Submit PO</Button>
            </>
          ) : (
            <Button variant="primary" loading={busy} icon="check" onClick={() => submit('draft')}>Save Changes</Button>
          )}
        </div>
      }
    >
      <div className="po-form" ref={rootRef}>
        <nav className="po-nav" aria-label="Form sections">
          <p className="po-nav__progress">
            <b>{doneCount}</b> of {SECTIONS.length} sections complete
          </p>
          <div className="po-nav__bar"><span style={{ width: `${(doneCount / SECTIONS.length) * 100}%` }} /></div>
          {SECTIONS.map((s, i) => {
            const hasError = errorSections.has(s.key);
            const done = s.done(form.values, form.totals);
            const state = hasError ? 'is-error' : done ? 'is-done' : '';
            return (
              <button key={s.key} type="button" className={`po-nav__item ${state} ${active === s.key ? 'is-active' : ''}`} onClick={() => goTo(s.key)}>
                <span className="po-nav__num">{hasError ? <Icon name="alert" size={13} /> : done ? <Icon name="check" size={13} /> : i + 1}</span>
                <span className="po-nav__label">{s.label}</span>
                {s.count && <span className="po-nav__count">{s.count(form.values)}</span>}
              </button>
            );
          })}
        </nav>

        <div className="po-sections dform">
          <section className="po-card" data-section="letter">
            <PoLetterSection form={form} lookups={lookups} />
          </section>
          <section className="po-card" data-section="engagement">
            <PoEngagementSection form={form} lookups={lookups} />
          </section>
          <section className="po-card" data-section="items">
            <PoLineItemsEditor form={form} services={lookups.services || []} />
            <PoRemarksSummary form={form} />
          </section>
          <section className="po-card" data-section="milestones">
            <PoMilestonesEditor form={form} />
          </section>
          <section className="po-card" data-section="terms">
            <PoTermsSection form={form} />
          </section>
        </div>
      </div>
    </Drawer>
  );
}
