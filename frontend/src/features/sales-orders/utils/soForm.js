import { todayISO } from '../../../utils/format';

export const SO_STATUSES = ['Draft', 'Confirmed', 'Closed', 'Cancelled'];

export const emptySoForm = (poId = '') => ({ poId, orderDate: todayISO(), expectedDate: '', remarks: '' });

export const soToForm = (so) => ({ poId: so.poId, orderDate: so.orderDate, expectedDate: so.expectedDate, remarks: so.remarks || '' });

export function validateSoForm(v) {
  const e = {};
  if (!v.poId) e.poId = 'Select a customer PO';
  if (!v.orderDate) e.orderDate = 'Order date is required';
  if (!v.expectedDate) e.expectedDate = 'Expected completion date is required';
  else if (v.orderDate && v.expectedDate < v.orderDate) e.expectedDate = 'Cannot be before the order date';
  return e;
}
