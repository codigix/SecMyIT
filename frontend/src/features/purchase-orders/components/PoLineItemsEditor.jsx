import { useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/ui/Icon';
import { formatCurrency } from '../../../utils/format';
import { PRICING_MODES, SERVICE_UNITS, TAX_RATES } from '../constants';

/** Catalogue grouped by category for <optgroup>s. */
const groupByCategory = (services) =>
  services.reduce((groups, s) => {
    (groups[s.category] ||= []).push(s);
    return groups;
  }, {});

/**
 * Items of the customer's PO.
 *  Product + OTC + Support: Item · OEM · Device count · Qty · Term · Product (A) · OTC (B) · Support (C) · GST · Total
 *  Qty × Rate:              Item · OEM · Coverage · Qty · Term · Rate · GST · Amount
 */
export default function PoLineItemsEditor({ form, services }) {
  const { values, errors, totals, setField, selectService, updateItem, addItem, removeItem } = form;
  const groups = useMemo(() => Object.entries(groupByCategory(services)), [services]);
  const breakup = values.pricingMode === 'breakup';
  const money = (v) => formatCurrency(v, values.currency);
  const bad = (i, f) => (errors[`items.${i}.${f}`] ? 'is-invalid' : '');
  const units = (unit) => (SERVICE_UNITS.includes(unit) || !unit ? SERVICE_UNITS : [unit, ...SERVICE_UNITS]);
  const numInput = (i, item, field, placeholder = '0') => (
    <input className={`control num-input ${bad(i, field)}`} type="number" min="0" step="any" placeholder={placeholder} value={item[field]} onChange={(e) => updateItem(i, field, e.target.value)} />
  );
  const grid = breakup ? 'items-grid items-grid--breakup' : 'items-grid items-grid--rate';

  return (
    <div className="fsection">
      <div className="fsection__title">
        <div>
          <h3>Items / Services</h3>
          <span>Pick from the catalogue or type the item exactly as on the PO. GST is calculated per line.</span>
        </div>
        <div className="row">
          <div className="segmented segmented--sm" role="radiogroup" aria-label="Pricing">
            {PRICING_MODES.map((m) => (
              <button key={m.value} type="button" role="radio" aria-checked={values.pricingMode === m.value} className={values.pricingMode === m.value ? 'is-active' : ''} onClick={() => setField('pricingMode', m.value)}>
                {m.label}
              </button>
            ))}
          </div>
          <Button variant="primary" size="sm" icon="plus" onClick={addItem}>Add Item</Button>
        </div>
      </div>

      <div className="grid-table">
        <div className={`grid-table__head ${grid}`}>
          <span>#</span>
          <span>Item · OEM · Device Count</span>
          <span>SAC</span>
          <span>Qty / Unit</span>
          <span>Term</span>
          {breakup ? (
            <>
              <span className="items__right">Product (A)</span>
              <span className="items__right">OTC (B)</span>
              <span className="items__right">Support (C)</span>
            </>
          ) : (
            <span className="items__right">Rate</span>
          )}
          <span>GST</span>
          <span className="items__right">{breakup ? 'Total (A+B+C)' : 'Amount'}</span>
          <span />
        </div>

        {values.items.map((item, i) => (
          <div className={`grid-table__row ${grid}`} key={item._key}>
            <span className="items__no">{i + 1}</span>
            <div className="svc-cell">
              <select className="control svc-cell__pick" value={item.serviceId} onChange={(e) => selectService(i, e.target.value)}>
                <option value="">Custom item…</option>
                {groups.map(([category, list]) => (
                  <optgroup key={category} label={category}>
                    {list.map((s) => <option key={s.id} value={s.id}>{s.oem ? `${s.name} — ${s.oem}` : s.name}</option>)}
                  </optgroup>
                ))}
              </select>
              <input className={`control ${bad(i, 'description')}`} placeholder="Item as printed on the PO" value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)} />
              <div className="svc-cell__pair">
                <input className="control" placeholder="OEM / product" value={item.oem} onChange={(e) => updateItem(i, 'oem', e.target.value)} />
                <input className="control" placeholder="Device count, e.g. Server - 5, Endpoint - 130" value={item.coverage} onChange={(e) => updateItem(i, 'coverage', e.target.value)} />
              </div>
            </div>
            <input className={`control ${bad(i, 'sac')}`} inputMode="numeric" maxLength={6} placeholder="997331" value={item.sac} onChange={(e) => updateItem(i, 'sac', e.target.value)} />
            <div className="svc-cell">
              {numInput(i, item, 'quantity')}
              <select className="control" value={item.unit} onChange={(e) => updateItem(i, 'unit', e.target.value)}>
                {units(item.unit).map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="pct-input">
              <input className={`control ${bad(i, 'termYears')}`} type="number" min="0" max="10" value={item.termYears} onChange={(e) => updateItem(i, 'termYears', e.target.value)} />
              <i>yr</i>
            </div>
            {breakup ? (
              <>
                {numInput(i, item, 'productCost')}
                {numInput(i, item, 'otcCost')}
                {numInput(i, item, 'supportCost')}
              </>
            ) : (
              numInput(i, item, 'unitPrice', '0.00')
            )}
            <select className="control" value={item.taxPercent} onChange={(e) => updateItem(i, 'taxPercent', e.target.value)}>
              {TAX_RATES.map((t) => <option key={t} value={t}>{t}%</option>)}
            </select>
            <span className="items__right num">
              {money(totals.lines[i].amount)}
              <small>GST {money(totals.lines[i].tax)}</small>
            </span>
            <button type="button" className="items__del" aria-label="Remove item" disabled={values.items.length === 1} onClick={() => removeItem(i)}>
              <Icon name="trash" size={15} />
            </button>
          </div>
        ))}

        <div className={`grid-table__foot ${grid}`}>
          <span />
          <strong>Total ({values.items.length} items)</strong>
          <span />
          <span />
          <span />
          {breakup ? (
            <>
              <strong className="items__right num">{money(totals.breakup.productCost)}</strong>
              <strong className="items__right num">{money(totals.breakup.otcCost)}</strong>
              <strong className="items__right num">{money(totals.breakup.supportCost)}</strong>
            </>
          ) : (
            <span />
          )}
          <span />
          <strong className="items__right num">
            {money(totals.subtotal)}
            <small>GST {money(totals.taxTotal)}</small>
          </strong>
          <span />
        </div>
      </div>
      {errors.items && <p className="items__error">{errors.items}</p>}
    </div>
  );
}
