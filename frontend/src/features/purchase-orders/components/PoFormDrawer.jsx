import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { formatCurrency } from '../../../utils/format';
import { usePoForm } from '../hooks/usePoForm';
import { emptyPoForm, poToForm, sectionOfField } from '../utils/poFormMapper';
import { PoEngagementSection, PoLetterSection } from './PoDetailsSection';
import PoLineItemsEditor from './PoLineItemsEditor';
import PoMilestonesEditor from './PoMilestonesEditor';
import PoRemarksSummary from './PoRemarksSummary';
import PoTermsSection from './PoTermsSection';
import '../poForm.css';

/**
 * Create / edit a Customer PO: a full-screen, single-page form in numbered sections.
 * Mount only when open. onSave(id, payload, onFieldErrors) — payload.action is 'draft' or 'submit'.
 */
export default function PoFormDrawer({ po, lookups, busy, onSave, onClose }) {
  const form = usePoForm(po ? poToForm(po) : emptyPoForm(), lookups);
  const rootRef = useRef(null);
  const isEdit = Boolean(po);

  // "New Customer PO" from the customer master: /new?customerId=… pre-selects the customer (and its phone / email).
  const [params] = useSearchParams();
  const presetCustomer = params.get('customerId');
  const presetDone = useRef(false);
  useEffect(() => {
    if (isEdit || !presetCustomer || presetDone.current) return;
    if (lookups.customers.some((c) => c.id === presetCustomer)) {
      presetDone.current = true;
      form.selectCustomer(presetCustomer);
    }
  }, [isEdit, presetCustomer, lookups.customers]); // eslint-disable-line react-hooks/exhaustive-deps
  const isDraft = !po || po.status === 'Draft';

  /** Scrolls to the section holding a field with an error. */
  const goTo = (key) => rootRef.current?.querySelector(`[data-section="${key}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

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

  return (
    <Drawer
      width="100%"
      className="drawer--full"
      title={isEdit ? `Edit ${po.code}` : 'Add Customer PO'}
      subtitle={isEdit ? `${po.customerName} · ${po.status}` : 'PO Received → Upload Original PO → PO Details → Services → Billing Milestones → Submit PO'}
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
