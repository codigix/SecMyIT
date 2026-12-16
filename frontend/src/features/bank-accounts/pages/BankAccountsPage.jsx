import { useState } from 'react';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { FormGrid, SelectInput, TextInput } from '../../../components/ui/FormControls';
import Modal from '../../../components/ui/Modal';
import PageHeader from '../../../components/ui/PageHeader';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useAsync } from '../../../hooks/useAsync';
import { useForm } from '../../../hooks/useForm';
import { bankAccountApi } from '../../../services/api/lookupApi';
import { formatCurrency, formatDate, formatMoney, todayISO } from '../../../utils/format';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import RowActions from '../../sales-shared/components/RowActions';
import '../../sales-shared/sales.css';

const inr = (v) => formatCurrency(v, 'INR');
const ACCOUNT_TYPES = ['Current', 'Savings', 'Overdraft (OD)', 'Cash Credit (CC)'];
const opts = (list) => list.map((x) => ({ value: x, label: x }));

const emptyAccount = () => ({ bankName: '', accountName: 'SecMyIT – ', accountNumber: '', accountType: 'Current', ifsc: '', branch: '', openingBalance: '', openingDate: todayISO(), status: 'Active' });
const toForm = (a) => ({
  bankName: a.bankName,
  accountName: a.accountName,
  accountNumber: '',
  accountType: a.accountType || 'Current',
  ifsc: a.ifsc || '',
  branch: a.branch || '',
  openingBalance: a.openingBalance ?? 0,
  openingDate: a.openingDate || todayISO(),
  status: a.status || 'Active',
});

function validate(v, isNew) {
  const e = {};
  if (!v.bankName.trim()) e.bankName = 'Bank name is required';
  if (!v.accountName.trim()) e.accountName = 'Account name is required';
  const num = v.accountNumber.replace(/\s/g, '');
  if ((isNew || num) && !/^\d{6,18}$/.test(num)) e.accountNumber = 'Account number: 6-18 digits';
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.ifsc.toUpperCase())) e.ifsc = 'Enter a valid IFSC, e.g. HDFC0001234';
  if (v.openingBalance === '' || !Number.isFinite(Number(v.openingBalance))) e.openingBalance = 'Enter the balance';
  if (!v.openingDate) e.openingDate = 'Date is required';
  return e;
}

/** Add / edit a bank account with its opening balance. */
function BankAccountModal({ account, busy, onSave, onClose }) {
  const isNew = !account;
  const { values, errors, setField, setErrors, validate: run } = useForm(isNew ? emptyAccount() : toForm(account));
  const field = (name) => ({ value: values[name], error: errors[name], onChange: (e) => setField(name, e.target.value) });

  const submit = () => {
    if (run((v) => validate(v, isNew))) onSave(account, { ...values, ifsc: values.ifsc.toUpperCase(), openingBalance: Number(values.openingBalance) }, setErrors);
  };

  return (
    <Modal
      open
      size="md"
      title={isNew ? 'Add Bank Account' : `Edit ${account.bankName} · ${account.accountMasked}`}
      subtitle={isNew ? 'Company bank account with its balance from the bank statement' : 'Change account details or the opening balance'}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon="check" loading={busy} onClick={submit}>{isNew ? 'Add Account' : 'Save Changes'}</Button>
        </>
      }
    >
      <FormGrid cols={2}>
        <TextInput label="Bank Name" required placeholder="e.g. HDFC Bank" {...field('bankName')} />
        <SelectInput label="Account Type" options={opts(ACCOUNT_TYPES)} {...field('accountType')} />
        <TextInput label="Account Name" required span={2} placeholder="e.g. SecMyIT – Current Account" {...field('accountName')} />
        <TextInput
          label="Account Number"
          required={isNew}
          inputMode="numeric"
          maxLength={18}
          placeholder={isNew ? 'e.g. 50200012344821' : `${account.accountMasked} (leave blank to keep)`}
          {...field('accountNumber')}
        />
        <TextInput label="IFSC Code" required maxLength={11} placeholder="HDFC0001234" {...field('ifsc')} onChange={(e) => setField('ifsc', e.target.value.toUpperCase())} />
        <TextInput label="Branch" span={2} placeholder="e.g. Baner, Pune" {...field('branch')} />
        <TextInput label="Account Balance (as per bank statement)" required type="number" step="any" placeholder="0.00" {...field('openingBalance')} />
        <TextInput label="Balance as on" required type="date" hint="Later receipts / vendor payments are added / deducted" {...field('openingDate')} />
        {!isNew && <SelectInput label="Status" options={opts(['Active', 'Inactive'])} hint="Inactive accounts are hidden in payment forms" {...field('status')} />}
      </FormGrid>
    </Modal>
  );
}

/** Company bank accounts with a live balance: opening + receipts − vendor payments. */
export default function BankAccountsPage() {
  const result = useAsync(() => bankAccountApi.list(), []);
  const { busy, run } = useActionRunner(result.reload);
  const [editing, setEditing] = useState(null); // null · 'new' · account
  const [deleting, setDeleting] = useState(null);
  const rows = result.data || [];
  const sum = (pick) => rows.reduce((s, a) => s + pick(a), 0);

  const save = async (account, values, onFieldErrors) => {
    const ok = await run(
      () => (account ? bankAccountApi.update(account.id, values) : bankAccountApi.create(values)),
      account ? `${values.bankName} account updated` : `${values.bankName} account added`,
      onFieldErrors,
    );
    if (ok) setEditing(null);
  };

  const columns = [
    {
      key: 'bankName',
      header: 'Bank Account',
      className: 'wrap',
      render: (a) => (
        <div className="svc-name">
          <strong>{a.bankName} · {a.accountMasked}</strong>
          <small>{[a.accountName, a.accountType, a.ifsc && `IFSC ${a.ifsc}`, a.branch].filter(Boolean).join(' · ')}</small>
        </div>
      ),
    },
    {
      key: 'openingBalance',
      header: 'Opening Balance',
      align: 'right',
      render: (a) => (
        <div className="svc-name">
          <span className="num">{inr(a.openingBalance)}</span>
          <small>{a.openingDate ? `as on ${formatDate(a.openingDate)}` : 'not set'}</small>
        </div>
      ),
    },
    { key: 'totalIn', header: '+ Received', align: 'right', render: (a) => <span className="num">{inr(a.totalIn)}</span> },
    { key: 'totalOut', header: '− Paid to Vendors', align: 'right', render: (a) => <span className="num">{inr(a.totalOut)}</span> },
    { key: 'currentBalance', header: 'Current Balance', align: 'right', render: (a) => <strong className="num">{inr(a.currentBalance)}</strong> },
    { key: 'status', header: 'Status', render: (a) => <Badge tone={a.status === 'Inactive' ? 'neutral' : 'green'}>{a.status}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (a) => (
        <RowActions
          actions={[
            { icon: 'edit', label: 'Edit / Balance', onClick: () => setEditing(a), primary: true },
            { icon: 'trash', label: 'Delete', onClick: () => setDeleting(a), danger: true, hidden: !a.canDelete },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Master Data' }, { label: 'Bank Accounts' }]}
        title="Bank Accounts"
        description="Current bank balance = opening balance + confirmed customer receipts − payments made to vendors"
        actions={
          <>
            <Button icon="refresh" onClick={result.reload}>Refresh</Button>
            <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>Add Bank Account</Button>
          </>
        }
      />
      <KpiStrip
        items={[
          { label: 'Current Bank Balance', value: formatMoney(sum((a) => a.currentBalance)), icon: 'building', tone: 'teal', hint: `${rows.length} account(s)` },
          { label: 'Opening Balance', value: formatMoney(sum((a) => a.openingBalance)), icon: 'wallet', tone: 'blue' },
          { label: 'Received (since opening)', value: formatMoney(sum((a) => a.totalIn)), icon: 'download', tone: 'green' },
          { label: 'Paid to Vendors', value: formatMoney(sum((a) => a.totalOut)), icon: 'upload', tone: 'coral' },
        ]}
      />
      <Card flush className="list-card" title="Accounts" subtitle="Enter each account's balance from your bank statement so the dashboard shows the real balance">
        {result.error ? (
          <EmptyState icon="alert" title="Could not load bank accounts" message={result.error} action={<Button icon="refresh" onClick={result.reload}>Retry</Button>} />
        ) : (
          <DataTable
            columns={columns}
            rows={rows}
            loading={result.loading}
            onRowClick={setEditing}
            empty={<EmptyState icon="building" title="No bank accounts" action={<Button variant="primary" icon="plus" onClick={() => setEditing('new')}>Add Bank Account</Button>} />}
          />
        )}
      </Card>

      {editing && <BankAccountModal key={editing === 'new' ? 'new' : editing.id} account={editing === 'new' ? null : editing} busy={busy} onSave={save} onClose={() => setEditing(null)} />}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete bank account?"
          message={`${deleting.bankName} · ${deleting.accountMasked} will be removed.`}
          confirmLabel="Delete"
          loading={busy}
          onConfirm={async () => (await run(() => bankAccountApi.remove(deleting.id), 'Bank account deleted')) && setDeleting(null)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
