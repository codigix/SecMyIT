import PageHeader from '../../../components/ui/PageHeader';
import NextStepBanner from './NextStepBanner';
import StatusBadge from './StatusBadge';
import WorkflowStepper from './WorkflowStepper';
import '../sales.css';

/** Detail page frame for PI / receipt / invoice: header, stepper, banner, paper preview + side cards. */
export default function DocumentDetailShell({ step, section, doc, description, actions, banner, preview, aside, children }) {
  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Accounts' }, section, { label: doc.code }]}
        title={doc.code}
        badge={<StatusBadge status={doc.status} />}
        description={description}
        actions={actions}
      />
      <WorkflowStepper current={step} />
      <NextStepBanner step={banner} />
      <div className="detail-layout">
        <div className="stack">{preview}</div>
        <div className="stack">{aside}</div>
      </div>
      {children}
    </div>
  );
}
