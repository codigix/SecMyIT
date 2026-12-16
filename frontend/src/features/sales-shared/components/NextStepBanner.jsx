import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/ui/Icon';

/**
 * "What happens next" strip on detail pages.
 * step: { tone: 'blue'|'green'|'orange', icon, text, action?: { label, icon, to? , onClick? } } | null
 */
export default function NextStepBanner({ step }) {
  const navigate = useNavigate();
  if (!step) return null;
  const { action } = step;
  return (
    <div className={`banner banner--${step.tone || 'blue'}`}>
      <span className="icon-bubble"><Icon name={step.icon || 'flag'} size={16} /></span>
      <p>{step.text}</p>
      {action && (
        <Button size="sm" variant="primary" icon={action.icon} onClick={action.onClick || (() => navigate(action.to))}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
