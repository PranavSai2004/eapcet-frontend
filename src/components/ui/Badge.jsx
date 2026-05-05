// Presentational-only badge primitive.

const TONE_CLASS = {
  neutral: 'ui-badge ui-badge--neutral',
  primary: 'ui-badge ui-badge--primary',
  warn: 'ui-badge ui-badge--warn'
};

export function Badge({ tone = 'neutral', className = '', children, ...rest }) {
  const t = TONE_CLASS[tone] || TONE_CLASS.neutral;
  return (
    <span className={`${t} ${className}`.trim()} {...rest}>
      {children}
    </span>
  );
}
