import { Validator, clean, isNonEmptyString, toNumber } from '../../common/utils/validation.js';

export const SERVICE_KINDS = ['service', 'product'];

/**
 * Body for create (POST) and update (PUT) of a catalogue entry.
 * kind 'product': rate = licence cost (A), plus default OTC (B) and support (C) for bank-style POs.
 * kind 'service': rate = fee per unit.
 */
export function parseServiceDto(body = {}) {
  const v = new Validator();
  const kind = SERVICE_KINDS.includes(body.kind) ? body.kind : 'service';
  const dto = {
    name: clean(body.name),
    category: clean(body.category),
    kind,
    oem: clean(body.oem),
    billing: clean(body.billing),
    unit: clean(body.unit),
    sac: clean(body.sac),
    taxPercent: toNumber(body.taxPercent, 18),
    rate: toNumber(body.rate),
    otc: kind === 'product' ? toNumber(body.otc) : 0,
    support: kind === 'product' ? toNumber(body.support) : 0,
    description: clean(body.description),
  };

  v.check(isNonEmptyString(dto.name), 'name', 'Service name is required');
  v.check(isNonEmptyString(dto.category), 'category', 'Category / practice area is required');
  // Pick from ENGAGEMENT_TYPES / SERVICE_UNITS or type your own.
  v.check(Boolean(dto.billing), 'billing', 'Select or type the engagement / billing type');
  v.check(Boolean(dto.unit), 'unit', 'Select or type a unit');
  v.check(/^\d{6}$/.test(dto.sac), 'sac', 'SAC must be 6 digits');
  v.check(dto.taxPercent >= 0 && dto.taxPercent <= 100, 'taxPercent', 'GST must be 0-100');
  v.check(dto.rate >= 0, 'rate', 'Rate cannot be negative');
  v.check(dto.otc >= 0, 'otc', 'Cannot be negative');
  v.check(dto.support >= 0, 'support', 'Cannot be negative');
  v.throwIfInvalid();
  return dto;
}
