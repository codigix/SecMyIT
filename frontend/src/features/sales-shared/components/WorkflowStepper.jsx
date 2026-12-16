import { NavLink } from 'react-router-dom';
import Icon from '../../../components/ui/Icon';
import { WORKFLOW_STEPS } from '../constants';

/** The Sales flow as a clickable stepper; `current` highlights the page you are on. */
export default function WorkflowStepper({ current }) {
  const index = WORKFLOW_STEPS.findIndex((s) => s.key === current);
  return (
    <nav className="wf" aria-label="Sales workflow">
      {WORKFLOW_STEPS.map((step, i) => (
        <NavLink
          key={step.key}
          to={step.path}
          className={`wf__step ${i === index ? 'is-current' : ''} ${i < index ? 'is-before' : ''}`}
        >
          <span className="wf__num">{i < index ? <Icon name="check" size={13} /> : i + 1}</span>
          <span className="wf__text">
            <strong>{step.label}</strong>
            <small>{step.hint}</small>
          </span>
        </NavLink>
      ))}
    </nav>
  );
}
