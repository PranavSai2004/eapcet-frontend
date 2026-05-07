import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { InfoBox } from '../components/ui/InfoBox.jsx';
import { isCandidateInfoValid, setCandidateInfo } from '../utils/storage.js';

function normalizePhone(input) {
  return String(input ?? '').replace(/\D/g, '');
}

export function CandidatePage() {
  const nav = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [error, setError] = useState(null);

  const candidate = useMemo(
    () => ({ name: name.trim(), phone: normalizePhone(phone), collegeName: collegeName.trim() }),
    [name, phone, collegeName]
  );

  const isValid = useMemo(
    () => isCandidateInfoValid(candidate) && candidate.collegeName.length >= 3,
    [candidate]
  );

  function onContinue(e) {
    e.preventDefault();
    setError(null);

    if (!candidate.name || candidate.name.trim().length < 3) {
      setError(new Error('Please enter your full name (min 3 characters).'));
      return;
    }

    if (!/^\d{10}$/.test(candidate.phone)) {
      setError(new Error('Please enter a valid 10-digit phone number.'));
      return;
    }

    if (!candidate.collegeName || candidate.collegeName.trim().length < 3) {
      setError(new Error('Please enter your intermediate college name (min 3 characters).'));
      return;
    }

    setCandidateInfo(candidate);
    nav('/instructions');
  }

  return (
    <div className="container">
      <Card className="ui-stack" style={{ maxWidth: 560, margin: '60px auto' }}>
        <div className="ui-stack ui-stack--sm">
          <div style={{ fontSize: 18, fontWeight: 900 }}>Candidate Details</div>
          <div className="muted" style={{ fontSize: 13 }}>
            Enter your details to continue to exam instructions.
          </div>
        </div>

        {error ? <InfoBox tone="danger" title="Please check your details" subtitle={error.message} /> : null}

        <form className="ui-stack" onSubmit={onContinue}>
          <div className="ui-field">
            <label className="ui-label" htmlFor="candidateName">
              Candidate Name
            </label>
            <input
              id="candidateName"
              className="ui-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              autoComplete="name"
              inputMode="text"
              maxLength={80}
            />
            <div className="ui-help">Minimum 3 characters.</div>
          </div>

          <div className="ui-field">
            <label className="ui-label" htmlFor="candidatePhone">
              Phone Number
            </label>
            <input
              id="candidatePhone"
              className="ui-input"
              value={phone}
              onChange={(e) => setPhone(normalizePhone(e.target.value))}
              placeholder="10-digit mobile number"
              autoComplete="tel"
              inputMode="numeric"
              maxLength={10}
            />
            <div className="ui-help">Digits only, 10 characters.</div>
          </div>

        <div className="ui-field">
          <label className="ui-label" htmlFor="candidateCollegeName">
            Intermediate College Name
          </label>
          <input
            id="candidateCollegeName"
            className="ui-input"
            value={collegeName}
            onChange={(e) => setCollegeName(e.target.value)}
            placeholder="Your intermediate college name"
            autoComplete="organization"
            inputMode="text"
            maxLength={120}
          />
          <div className="ui-help">Minimum 3 characters.</div>
        </div>

          <div className="ui-row ui-row--wrap" style={{ justifyContent: 'flex-end' }}>
            <Button type="submit" variant="primary" disabled={!isValid}>
              Continue
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
