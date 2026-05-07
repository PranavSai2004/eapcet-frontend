import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { useSessionContext } from '../context/SessionContext.jsx';
import { startExam } from '../services/examApi.js';
import { getCandidateInfo, isCandidateInfoValid, setSessionId } from '../utils/storage.js';

// Presentational-only primitives for consistent styling across the app.
import { Badge } from '../components/ui/Badge.jsx';
import { InfoBox } from '../components/ui/InfoBox.jsx';

/* ── Presentational sub-components (no logic) ───────────── */

function InstructionSection({ titleEn, titleTe, children }) {
  return (
    <section className="instruction-section">
      <div className="instruction-section__header">
        <h3 className="instruction-section__title">{titleEn}</h3>
        <div className="instruction-section__title-te">{titleTe}</div>
      </div>
      <div className="instruction-section__body">{children}</div>
    </section>
  );
}

function BilingualLine({ en, te }) {
  return (
    <div className="bilingual-line">
      <div className="bilingual-line__en">{en}</div>
      <div className="bilingual-line__te">{te}</div>
    </div>
  );
}

function InlineBadge({ children, tone = 'neutral' }) {
  const t = tone === 'primary' ? 'primary' : 'neutral';
  return <Badge tone={t}>{children}</Badge>;
}

function LegendItem({ swatch, border, labelEn, labelTe }) {
  return (
    <div className="legend-item">
      <div
        aria-hidden="true"
        className="legend-item__swatch"
        style={{ background: swatch, borderColor: border }}
      />
      <div className="legend-item__text">
        <div className="legend-item__en">{labelEn}</div>
        <div className="legend-item__te">{labelTe}</div>
      </div>
    </div>
  );
}

function BilingualInfoBox({ titleEn, titleTe, children }) {
  return (
    <InfoBox tone="warn" title={titleEn} subtitle={titleTe}>
      {children}
    </InfoBox>
  );
}

/* ── Main page (logic unchanged) ────────────────────────── */

export function InstructionsPage() {
  const nav = useNavigate();
  const { instanceId } = useSessionContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const candidate = useMemo(() => getCandidateInfo(), []);
  const hasCandidate = useMemo(() => isCandidateInfoValid(candidate), [candidate]);

  if (!hasCandidate) return <Navigate to="/candidate" replace />;

  const paletteLegend = useMemo(
    () => [
      {
        key: 'notVisited',
        swatch: '#f3f4f6',
        border: '#9ca3af',
        en: 'Not Visited',
        te: 'ఇంకా చూడలేదు'
      },
      {
        key: 'notAnswered',
        swatch: '#fee2e2',
        border: '#ef4444',
        en: 'Not Answered',
        te: 'సమాధానం ఇవ్వలేదు'
      },
      {
        key: 'answered',
        swatch: '#dcfce7',
        border: '#16a34a',
        en: 'Answered',
        te: 'సమాధానం ఇచ్చారు'
      },
      {
        key: 'marked',
        swatch: '#ede9fe',
        border: '#7c3aed',
        en: 'Marked for Review',
        te: 'రివ్యూ కోసం మార్క్ చేశారు'
      },
      {
        key: 'answeredMarked',
        swatch: '#e9d5ff',
        border: '#9333ea',
        en: 'Answered + Marked',
        te: 'సమాధానం ఇచ్చి + రివ్యూ కోసం మార్క్ చేశారు'
      }
    ],
    []
  );

  async function onStart() {
    setError(null);
    setLoading(true);
    try {
      const data = await startExam({ instanceId, candidate });
      setSessionId(data.sessionId);
      nav('/exam');
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="instructions-wrapper">
        {/* ── Header Banner ── */}
        <div className="instructions-header">
          <h1>General Instructions / సాధారణ సూచనలు</h1>
          <div className="instructions-header__subtitle">
            Please read all instructions carefully before starting the exam.
          </div>
        </div>

        {/* ── Body ── */}
        <div className="instructions-body">
          <div className="instructions-scrollable">
            {/* 1: Exam Duration */}
            <InstructionSection titleEn="1) Exam Duration" titleTe="1) పరీక్ష వ్యవధి">
              <BilingualLine
                en={
                  <>
                    You have <strong>180 minutes</strong> to complete the exam.
                  </>
                }
                te={
                  <>
                    పరీక్ష పూర్తి చేయడానికి మీకు <strong>180 నిమిషాలు</strong> ఉంటాయి.
                  </>
                }
              />
              <BilingualLine
                en="The paper contains 160 questions (image-based)."
                te="ఈ పరీక్షలో 160 ప్రశ్నలు ఉంటాయి (చిత్ర ఆధారిత ప్రశ్నలు)."
              />
            </InstructionSection>

            {/* 2: Timer Behavior */}
            <InstructionSection titleEn="2) Timer Behavior" titleTe="2) టైమర్ విధానం">
              <BilingualLine
                en={
                  <>
                    The timer runs continuously. When time ends, <strong>auto submission</strong> happens.
                  </>
                }
                te={
                  <>
                    టైమర్ నిరంతరం నడుస్తుంది. సమయం పూర్తయ్యాక <strong>ఆటో సబ్మిషన్</strong> జరుగుతుంది.
                  </>
                }
              />
              <BilingualLine
                en={
                  <>
                    <strong>No manual submit required</strong> when the timer ends.
                  </>
                }
                te={
                  <>
                    సమయం పూర్తయ్యాక <strong>మాన్యువల్‌గా సబ్మిట్ చేయాల్సిన అవసరం లేదు</strong>.
                  </>
                }
              />
              <BilingualLine
                en="Switching tabs/windows increases warnings; after 4 warnings the exam is auto-submitted."
                te="ట్యాబ్/విండో మార్చితే వార్నింగ్స్ పెరుగుతాయి; 4 వార్నింగ్స్ అయిన తర్వాత పరీక్ష ఆటో-సబ్మిట్ అవుతుంది."
              />
            </InstructionSection>

            {/* 3: Question Palette Legend */}
            <InstructionSection titleEn="3) Question Palette Legend" titleTe="3) ప్రశ్నల ప్యాలెట్ లెజెండ్">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 10
                }}
              >
                {paletteLegend.map((l) => (
                  <LegendItem key={l.key} swatch={l.swatch} border={l.border} labelEn={l.en} labelTe={l.te} />
                ))}
              </div>
            </InstructionSection>

            {/* 4: Navigation Instructions */}
            <InstructionSection titleEn="4) Navigation Instructions" titleTe="4) నావిగేషన్ సూచనలు">
              <BilingualLine
                en="Use the palette to jump to any question by clicking the question number."
                te="ప్యాలెట్‌లో ప్రశ్న సంఖ్యపై క్లిక్ చేసి ఏ ప్రశ్నకైనా నేరుగా వెళ్లవచ్చు."
              />
              <BilingualLine
                en={
                  <>
                    Click <InlineBadge tone="primary">Save & Next</InlineBadge> to save your answer and move forward.
                  </>
                }
                te={
                  <>
                    <InlineBadge tone="primary">Save & Next</InlineBadge> క్లిక్ చేస్తే మీ సమాధానం సేవ్ అయి తదుపరి ప్రశ్నకు వెళ్తారు.
                  </>
                }
              />
              <BilingualLine
                en={
                  <>
                    Click <InlineBadge>Mark for Review</InlineBadge> to flag a question to revisit later.
                  </>
                }
                te={
                  <>
                    తర్వాత తిరిగి చూసేందుకు <InlineBadge>Mark for Review</InlineBadge> క్లిక్ చేయండి.
                  </>
                }
              />
            </InstructionSection>

            {/* 5: Answering Questions */}
            <InstructionSection titleEn="5) Answering Questions" titleTe="5) ప్రశ్నలకు సమాధానం ఇవ్వడం">
              <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <li>
                  <BilingualLine en="Select one option (A, B, C, or D)." te="A, B, C లేదా D లో ఒక ఎంపికను ఎంచుకోండి." />
                </li>
                <li>
                  <BilingualLine
                    en="To change your answer, simply select a different option."
                    te="మీ సమాధానాన్ని మార్చాలంటే మరో ఎంపికను ఎంచుకోండి."
                  />
                </li>
                <li>
                  <BilingualLine
                    en={
                      <>
                        To clear your selection, use <InlineBadge>Clear Response</InlineBadge> (if available).
                      </>
                    }
                    te={
                      <>
                        ఎంపికను తొలగించడానికి <InlineBadge>Clear Response</InlineBadge> (ఉంటే) ఉపయోగించండి.
                      </>
                    }
                  />
                </li>
              </ol>
            </InstructionSection>

            {/* 6: Section Navigation */}
            <InstructionSection titleEn="6) Section Navigation" titleTe="6) సెక్షన్ నావిగేషన్">
              <BilingualLine
                en="You can switch subjects (Math/Physics/Chemistry) using the subject tabs."
                te="సబ్జెక్ట్ ట్యాబ్స్ ద్వారా మ్యాథ్స్/ఫిజిక్స్/కెమిస్ట్రీ మధ్య మారవచ్చు."
              />
              <BilingualLine
                en="After finishing a subject's last question, you can move to the next subject section."
                te="ఒక సబ్జెక్ట్‌లో చివరి ప్రశ్న పూర్తయిన తర్వాత తదుపరి సబ్జెక్ట్ సెక్షన్‌కు వెళ్లవచ్చు."
              />
            </InstructionSection>

            {/* 7: Important Notes */}
            <InstructionSection titleEn="7) Important Notes" titleTe="7) ముఖ్య గమనికలు">
              <BilingualInfoBox titleEn="⚠ Attention" titleTe="దయచేసి గమనించండి">
                <BilingualLine
                  en={
                    <>
                      Only <strong>saved</strong> answers are evaluated.
                    </>
                  }
                  te={
                    <>
                      <strong>సేవ్</strong> చేసిన సమాధానాలనే మూల్యాంకనం చేస్తారు.
                    </>
                  }
                />
                <BilingualLine
                  en="If you mark a question for review and also answer it, the answer will be counted."
                  te="రివ్యూ కోసం మార్క్ చేసి సమాధానం కూడా ఇస్తే, ఆ సమాధానం లెక్కించబడుతుంది."
                />
                <BilingualLine
                  en="Your answers sync in the background. Do not close the tab during submission."
                  te="మీ సమాధానాలు బ్యాక్‌గ్రౌండ్‌లో సింక్ అవుతాయి. సబ్మిషన్ సమయంలో ట్యాబ్‌ను మూసివేయకండి."
                />
              </BilingualInfoBox>
            </InstructionSection>
          </div>

          {/* Error */}
          {error ? <InfoBox tone="danger" title="Could not start the exam" subtitle={error.message} /> : null}

          {/* Footer with Start Exam button */}
          <div className="instructions-footer">
            <button onClick={onStart} disabled={loading} className="start-exam-btn">
              {loading ? '⏳ Starting…' : 'Start Exam'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
