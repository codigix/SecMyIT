import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/ui/Icon';
import { formatCurrency } from '../../../utils/format';
import { INSTALMENT_EVERY, MAX_MILESTONES, MILESTONE_BASES } from '../constants';

/**
 * Billing schedule of the PO. Each milestone gets its own Proforma → Payment → Tax Invoice.
 * Fixed amounts match bank POs ("₹28,41,000 advance, ₹3,90,000 after implementation,
 * ₹1,71,083.33 quarterly for 3 years"); percentages suit template terms (50 / 30 / 20).
 */
export default function PoMilestonesEditor({ form }) {
  const { values, errors, totals, setMilestoneBasis, updateMilestone, addMilestone, removeMilestone, clearMilestones, addInstalments, resetMilestonesFromTerm, canUseTemplate } = form;
  const [plan, setPlan] = useState({ label: 'Quarterly support in advance –', count: 12, everyMonths: 3, firstDue: values.startDate });
  const money = (v) => formatCurrency(v, values.currency);
  const byAmount = values.milestoneBasis === 'amount';
  const valueField = byAmount ? 'taxableAmount' : 'percent';
  const bad = (i, f) => (errors[`milestones.${i}.${f}`] ? 'is-invalid' : '');
  const full = values.milestones.length >= MAX_MILESTONES;
  const remaining = byAmount ? totals.unallocated : Math.round((100 - totals.percentSum) * 100) / 100;

  return (
    <div className="fsection">
      <div className="fsection__title">
        <div>
          <h3>Billing Milestones</h3>
          <span>Amounts are before GST; GST is added per milestone in the same ratio as the PO.</span>
        </div>
        <div className="row">
          <div className="segmented segmented--sm" role="radiogroup" aria-label="Milestone basis">
            {MILESTONE_BASES.map((b) => (
              <button key={b.value} type="button" role="radio" aria-checked={values.milestoneBasis === b.value} className={values.milestoneBasis === b.value ? 'is-active' : ''} onClick={() => setMilestoneBasis(b.value)}>
                {b.label}
              </button>
            ))}
          </div>
          {canUseTemplate && <Button size="sm" variant="ghost" icon="refresh" onClick={resetMilestonesFromTerm}>From terms</Button>}
          {values.milestones.length > 0 && <Button size="sm" variant="ghost" icon="trash" onClick={clearMilestones}>Clear</Button>}
          <Button size="sm" variant="primary" icon="plus" disabled={full} onClick={addMilestone}>Add Milestone</Button>
        </div>
      </div>

      <div className="ms-balance">
        <div>
          <small>PO value (before GST)</small>
          <strong className="num">{money(totals.subtotal)}</strong>
        </div>
        <div>
          <small>Scheduled</small>
          <strong className="num">{byAmount ? money(totals.allocated) : `${totals.percentSum}%`}</strong>
        </div>
        <div className={totals.balanced ? 'is-ok' : 'is-off'}>
          <small>{remaining < 0 ? 'Over by' : 'Remaining to schedule'}</small>
          <strong className="num">{totals.balanced ? 'Balanced ✓' : byAmount ? money(Math.abs(remaining)) : `${Math.abs(remaining)}%`}</strong>
        </div>
      </div>

      <div className="ms-tools">
        <label className="ms-tools__field">
          Instalment name
          <input className="control ms-tools__label" value={plan.label} onChange={(e) => setPlan({ ...plan, label: e.target.value })} />
        </label>
        <label className="ms-tools__field">
          Count
          <input className="control ms-tools__count" type="number" min="1" max={MAX_MILESTONES} value={plan.count} onChange={(e) => setPlan({ ...plan, count: e.target.value })} />
        </label>
        <label className="ms-tools__field">
          Every
          <select className="control" value={plan.everyMonths} onChange={(e) => setPlan({ ...plan, everyMonths: e.target.value })}>
            {INSTALMENT_EVERY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <label className="ms-tools__field">
          First due
          <input className="control" type="date" value={plan.firstDue} onChange={(e) => setPlan({ ...plan, firstDue: e.target.value })} />
        </label>
        <Button size="sm" icon="layers" disabled={full || !(remaining > 0)} onClick={() => addInstalments(plan)}>
          Split remaining into instalments
        </Button>
        <span className="ms-tools__hint">
          Add fixed milestones first (e.g. advance, implementation), then split the rest
          {remaining > 0 ? ` (${byAmount ? money(remaining) : `${remaining}%`})` : ''} into equal instalments. The last one absorbs paise rounding.
        </span>
      </div>

      <div className="grid-table">
        <div className="grid-table__head ms-grid">
          <span>#</span>
          <span>Milestone</span>
          <span className="items__right">{byAmount ? 'Amount (excl. GST)' : 'Percentage'}</span>
          <span className="items__right">{byAmount ? 'Share' : 'Value'}</span>
          <span className="items__right">GST</span>
          <span className="items__right">Total incl. GST</span>
          <span>Due Date</span>
          <span />
        </div>

        <div className="ms-list">
          {values.milestones.length === 0 && (
            <p className="grid-table__empty">Add milestones as printed on the PO, e.g. Advance along with PO · After implementation · Quarterly support.</p>
          )}
          {values.milestones.map((m, i) => {
            const split = totals.milestoneSplit[i] || {};
            return (
              <div className="grid-table__row ms-grid" key={m._key}>
                <span className="items__no">{i + 1}</span>
                <input className={`control ${bad(i, 'name')}`} placeholder="e.g. Advance along with PO" value={m.name} onChange={(e) => updateMilestone(i, 'name', e.target.value)} />
                <div className="pct-input">
                  <input className={`control num-input ${bad(i, valueField)}`} type="number" min="0" step="any" value={m[valueField]} onChange={(e) => updateMilestone(i, valueField, e.target.value)} />
                  {!byAmount && <i>%</i>}
                </div>
                <span className="ms-share num">{byAmount ? `${split.percent ?? 0}%` : money(split.taxable || 0)}</span>
                <span className="items__right num">{money(split.tax || 0)}</span>
                <span className="items__right num">{money(split.amount || 0)}</span>
                <input className={`control ${bad(i, 'dueDate')}`} type="date" value={m.dueDate} onChange={(e) => updateMilestone(i, 'dueDate', e.target.value)} />
                <button type="button" className="items__del" aria-label="Remove milestone" onClick={() => removeMilestone(i)}>
                  <Icon name="trash" size={15} />
                </button>
              </div>
            );
          })}
        </div>

        <div className={`grid-table__foot ms-grid ${totals.balanced ? 'is-ok' : 'is-off'}`}>
          <span />
          <strong>Total ({values.milestones.length})</strong>
          <strong className="items__right num">{byAmount ? money(totals.allocated) : `${totals.percentSum}%`}</strong>
          <span />
          <strong className="items__right num">{money(totals.milestoneSplit.reduce((s, x) => s + x.tax, 0))}</strong>
          <strong className="items__right num">{money(totals.milestoneSplit.reduce((s, x) => s + x.amount, 0))}</strong>
          <span className="ms-status">
            <Icon name={totals.balanced ? 'check' : 'alert'} size={14} /> {totals.balanced ? `Matches ${money(totals.total)}` : 'Must equal PO value'}
          </span>
          <span />
        </div>
      </div>
      {errors.milestones && <p className="items__error">{errors.milestones}</p>}
    </div>
  );
}
