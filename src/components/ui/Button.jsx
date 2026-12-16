import Icon from './Icon';
import './button.css';

/** variant: primary | secondary | ghost | danger   size: md | sm */
export default function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconOnly = false,
  loading = false,
  children,
  className = '',
  ...rest
}) {
  return (
    <button
      type="button"
      className={`btn btn--${variant} btn--${size} ${iconOnly ? 'btn--icon' : ''} ${className}`}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading ? <span className="btn__spin" /> : icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {!iconOnly && children}
    </button>
  );
}
