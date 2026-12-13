import { Navigate, Route, Routes } from 'react-router-dom';
import { LearningMapPage } from './features/learning-map/LearningMapPage';
import { ModuleLessonPage } from './features/lesson/ModuleLessonPage';
import { DirectionLessonPage } from './features/direction/DirectionLessonPage';
import { TwoPointPracticePage } from './features/two-point/TwoPointPracticePage';
import { LiteracyPage } from './features/literacy/LiteracyPage';
import { AssessmentPage } from './features/assessment/AssessmentPage';
import { ResultsPage } from './features/assessment/ResultsPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { ResearcherPage } from './features/researcher/ResearcherPage';
import { AccessGate } from './features/access/AccessGate';
import { SurveyPage } from './features/survey/SurveyPage';
import { GameHubPage } from './features/game/GameHubPage';
import { SignGame } from './features/game/SignGame';
import { SlopeMatchGame } from './features/game/SlopeMatchGame';
import { ProgressPage } from './features/progress/ProgressPage';

export function App() {
  return (
    <Routes>
      {/* Halaman guru dilindungi PIN guru sendiri, tidak perlu kata sandi siswa. */}
      <Route path="/peneliti" element={<ResearcherPage />} />
      <Route
        path="*"
        element={
          <AccessGate>
            <StudentRoutes />
          </AccessGate>
        }
      />
    </Routes>
  );
}

function StudentRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LearningMapPage />} />
      <Route path="/tes/pretest" element={<AssessmentPage key="pretest" kind="pretest" />} />
      <Route path="/m0/siap-siap" element={<ModuleLessonPage key="M0" moduleId="M0" />} />
      <Route path="/m1/seberapa-miring" element={<ModuleLessonPage key="M1" moduleId="M1" />} />
      <Route path="/m2/arah-garis" element={<DirectionLessonPage />} />
      <Route path="/m3/grafik" element={<ModuleLessonPage key="M3" moduleId="M3" />} />
      <Route path="/m4/dua-titik" element={<TwoPointPracticePage />} />
      <Route path="/m5/sekitar-kita" element={<LiteracyPage />} />
      <Route path="/tes/posttest" element={<AssessmentPage key="posttest" kind="posttest" />} />
      <Route path="/hasil" element={<ResultsPage />} />
      <Route path="/angket" element={<SurveyPage />} />
      <Route path="/pengaturan" element={<SettingsPage />} />
      <Route path="/permainan" element={<GameHubPage />} />
      <Route path="/permainan/tanda" element={<SignGame />} />
      <Route path="/permainan/gradien" element={<SlopeMatchGame />} />
      <Route path="/progres" element={<ProgressPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
