import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ImpactProvider } from './context/ImpactContext';
import { ActivitiesPage } from './pages/Activities/ActivitiesPage';
import { BeneficiariesListPage } from './pages/Beneficiaries/BeneficiariesListPage';
import { BeneficiaryDetailPage } from './pages/Beneficiaries/BeneficiaryDetailPage';
import { CoachingPage } from './pages/Coaching/CoachingPage';
import { DocumentsPage } from './pages/Documents/DocumentsPage';
import { IndicatorsPage } from './pages/Indicators/IndicatorsPage';
import { ResultsPage } from './pages/Indicators/ResultsPage';
import { OverviewPage } from './pages/Overview/OverviewPage';
import { ProgramDetailPage } from './pages/Programs/ProgramDetailPage';
import { ProgramsListPage } from './pages/Programs/ProgramsListPage';
import { ProjectDetailPage } from './pages/Projects/ProjectDetailPage';
import { ProjectsListPage } from './pages/Projects/ProjectsListPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TasksPage } from './pages/Tasks/TasksPage';

export default function App() {
  return (
    <ImpactProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/programmes" element={<ProgramsListPage />} />
            <Route path="/programmes/:id" element={<ProgramDetailPage />} />
            <Route path="/projets" element={<ProjectsListPage />} />
            <Route path="/projets/:id" element={<ProjectDetailPage />} />
            <Route path="/activites" element={<ActivitiesPage />} />
            <Route path="/beneficiaires" element={<BeneficiariesListPage />} />
            <Route path="/beneficiaires/:id" element={<BeneficiaryDetailPage />} />
            <Route path="/parcours" element={<CoachingPage defaultTab="pathways" />} />
            <Route path="/coaching" element={<CoachingPage defaultTab="sessions" />} />
            <Route path="/indicateurs" element={<IndicatorsPage />} />
            <Route path="/resultats" element={<ResultsPage />} />
            <Route path="/rapports" element={<ReportsPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/taches" element={<TasksPage />} />
            <Route path="/parametres" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ImpactProvider>
  );
}
