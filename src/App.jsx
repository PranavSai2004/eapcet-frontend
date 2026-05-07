import { Navigate, Route, Routes } from 'react-router-dom';

import { CandidatePage } from './pages/CandidatePage.jsx';
import { InstructionsPage } from './pages/InstructionsPage.jsx';
import { ExamPage } from './pages/ExamPage.jsx';
import { ResultPage } from './pages/ResultPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/candidate" element={<CandidatePage />} />
      <Route path="/instructions" element={<InstructionsPage />} />
      <Route path="/exam" element={<ExamPage />} />
      <Route path="/result" element={<ResultPage />} />
      <Route path="/" element={<Navigate to="/candidate" replace />} />
      <Route path="*" element={<Navigate to="/candidate" replace />} />
    </Routes>
  );
}

