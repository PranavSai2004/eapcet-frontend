// Presentational refactor only: same props, same callbacks.
// Enhanced: centered layout, icon, professional styling.

import { Card } from './ui/Card.jsx';
import { Button } from './ui/Button.jsx';
import { InfoBox } from './ui/InfoBox.jsx';

export function ConflictBlocker({ retryAfterSeconds, onRetry }) {
  return (
    <div className="conflict-card">
      <Card className="ui-stack">
        <div className="conflict-icon">⚠️</div>
        <div>
          <h3 style={{ margin: 0, fontSize: 18 }}>Another Tab is Active</h3>
          <div className="muted" style={{ marginTop: 6, fontSize: 14 }}>
            This session is being used in a different browser tab.
          </div>
        </div>

        <InfoBox
          tone="warn"
          title="Read-only mode"
          subtitle="To prevent data loss, this tab is blocked until the other tab becomes inactive."
        >
          <div className="muted text-sm">
            Retry after: <strong>{retryAfterSeconds ?? '?'}s</strong>
          </div>
        </InfoBox>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button onClick={onRetry} variant="primary">
            Retry Now
          </Button>
        </div>
      </Card>
    </div>
  );
}
