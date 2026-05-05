// Presentational-only UI primitive.
// Safe: does not change data flow, only wraps children with consistent styling.

export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`ui-card ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}
