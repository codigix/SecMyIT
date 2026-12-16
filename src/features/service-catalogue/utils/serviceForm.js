/** Catalogue entry ⇄ form values, and the same rules the backend applies. */

export const SERVICE_KINDS = [
  { value: 'service', label: 'Service' },
  { value: 'product', label: 'Product (Licence + Support)' },
];

export const emptyService = (category = '') => ({
  kind: 'service',
  name: '',
  category,
  oem: '',
  billing: 'One-time Project',
  unit: 'Project',
  sac: '998313',
  taxPercent: 18,
  rate: '',
  otc: '',
  support: '',
  description: '',
});

export const serviceToForm = (s) => ({
  kind: s.kind || 'service',
  name: s.name,
  category: s.category,
  oem: s.oem || '',
  billing: s.billing,
  unit: s.unit,
  sac: s.sac,
  taxPercent: s.taxPercent,
  rate: s.rate,
  otc: s.otc || '',
  support: s.support || '',
  description: s.description || '',
});

/** Switching to a product suggests licence defaults; back to a service suggests service defaults. */
export const kindDefaults = (kind) =>
  kind === 'product'
    ? { kind, billing: 'Product + Managed Service (Multi-year)', unit: 'Licence', sac: '997331' }
    : { kind, billing: 'One-time Project', unit: 'Project', sac: '998313', otc: '', support: '' };

export function validateService(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Service name is required';
  if (!v.category.trim()) e.category = 'Category / practice area is required';
  if (!v.billing) e.billing = 'Select the billing type';
  if (!v.unit) e.unit = 'Select a unit';
  if (!/^\d{6}$/.test(String(v.sac))) e.sac = 'SAC must be 6 digits';
  if (v.rate === '' || Number(v.rate) < 0) e.rate = 'Enter the rate (0 or more)';
  if (Number(v.otc) < 0) e.otc = 'Cannot be negative';
  if (Number(v.support) < 0) e.support = 'Cannot be negative';
  return e;
}
