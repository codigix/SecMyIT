/**
 * Sidebar structure.
 *  - item with `children`  -> collapsible group (supported, not used: every workflow page is a main item)
 *  - item with `path`      -> direct link
 *  - ready: false          -> shown as "Soon" (module not built yet)
 * Flip `ready` and set `path` when a module ships.
 */
export const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: 'home', path: '/dashboard', ready: true },
  { key: 'po', label: 'Customer PO', icon: 'file', path: '/sales/customer-po', ready: true },
  { key: 'pi', label: 'Proforma Invoice', icon: 'receipt', path: '/sales/proforma-invoices', ready: true },
  { key: 'receipts', label: 'Payment Received', icon: 'wallet', path: '/sales/payments', ready: true },
  { key: 'invoices', label: 'Sales Invoice', icon: 'tax', path: '/sales/invoices', ready: true },
  { key: 'reminders', label: 'Invoice Reminders', icon: 'bell', path: '/sales/reminders', ready: true, badge: 'reminders' },
  { key: 'purchase', label: 'Purchase Invoice', icon: 'cart', path: '/purchases/invoices', ready: true },
];

export const MASTER_DATA = [
  { key: 'customers', label: 'Customers', icon: 'users', path: '/customers', ready: true },
  { key: 'suppliers', label: 'Suppliers', icon: 'truck', path: '/suppliers', ready: false },
  { key: 'services', label: 'Service Catalogue', icon: 'shield', path: '/services', ready: true },
  { key: 'banks', label: 'Bank Accounts', icon: 'building', path: '/bank-accounts', ready: true },
  { key: 'tax', label: 'Tax & Charges', icon: 'tax', path: '/tax', ready: false },
];

export const SETTINGS = { key: 'settings', label: 'Data & Backup', icon: 'settings', path: '/settings', ready: true };
