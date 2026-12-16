import { useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Combobox from '../../../components/ui/Combobox';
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
  const serviceOptions = useMemo(
    () =>
      // Only catalogue services (products such as licences are not offered here).
      Object.entries(groupByCategory(services.filter((s) => (s.kind || 'service') === 'service'))).flatMap(([category, list]) =>
        list.map((s) => ({ value: s.id, label: s.oem ? `${s.name} — ${s.oem}` : s.name, group: category })),
      ),
    [services],
  );
  const breakup = values.pricingMode === 'breakup';
  /** One field: a catalogue service fills the line; any other typed text becomes a custom item description. */
  const pickItem = (i, picked) => {
    if (serviceOptions.some((o) => o.value === picked)) return selectService(i, picked);
    selectService(i, '');
    updateItem(i, 'description', picked);
    return undefined;
  };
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
          <h3>Services</h3>
          <span>Pick a service from the catalogue or type it exactly as on the PO. GST is calculated per line.</span>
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
          <span>Service</span>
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
            <Combobox
              creatable
              className={`control svc-cell__pick ${bad(i, 'description')}`}
              value={serviceOptions.some((o) => o.value === item.serviceId) ? item.serviceId : item.description}
              onChange={(e) => pickItem(i, e.target.value)}
              placeholder="Search or type service…"
              minListWidth={380}
              options={serviceOptions}
              aria-label="Service"
            />
            <div className="qty-unit">
              {numInput(i, item, 'quantity')}
              <Combobox creatable value={item.unit} onChange={(e) => updateItem(i, 'unit', e.target.value)} placeholder="Unit" minListWidth={170} options={units(item.unit).map((u) => ({ value: u, label: u }))} aria-label="Unit" />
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
            <Combobox creatable className={`control ${bad(i, 'taxPercent')}`} value={item.taxPercent} onChange={(e) => updateItem(i, 'taxPercent', e.target.value)} placeholder="%" minListWidth={120} options={TAX_RATES.map((t) => ({ value: t, label: `${t}%` }))} aria-label="GST %" />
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
