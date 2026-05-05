// Presentational-only info box.

const TONE_CLASS = {
  info: 'ui-infobox ui-infobox--info',
  warn: 'ui-infobox ui-infobox--warn',
  danger: 'ui-infobox ui-infobox--danger'
};

export function InfoBox({ tone = 'info', title, subtitle, className = '', children }) {
  const t = TONE_CLASS[tone] || TONE_CLASS.info;
  return (
    <div className={`${t} ${className}`.trim()} role="note">
      {title ? (
        <div className="ui-infobox__title">
          <div className="ui-infobox__titleText">{title}</div>
          {subtitle ? <div className="ui-infobox__subtitle">{subtitle}</div> : null}
        </div>
      ) : null}
      <div className="ui-stack ui-stack--sm">{children}</div>
    </div>
  );
}
