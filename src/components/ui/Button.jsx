// Presentational-only button primitive.
// Safe: forwards all props/handlers unchanged; only applies consistent classes.

const VARIANT_CLASS = {
  primary: 'ui-btn ui-btn--primary',
  neutral: 'ui-btn ui-btn--neutral',
  ghost: 'ui-btn ui-btn--ghost',
  danger: 'ui-btn ui-btn--danger'
};

const SIZE_CLASS = {
  sm: 'ui-btn--sm',
  md: 'ui-btn--md'
};

export function Button({
  variant = 'neutral',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const v = VARIANT_CLASS[variant] || VARIANT_CLASS.neutral;
  const s = SIZE_CLASS[size] || SIZE_CLASS.md;
  return (
    <button className={`${v} ${s} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
