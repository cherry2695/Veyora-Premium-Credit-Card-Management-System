import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AboutPage } from './pages/About/AboutPage';
import { ApplicationStatusPage } from './pages/Application/ApplicationStatusPage';
import { ApplyPage } from './pages/Application/ApplyPage';
import { AdditionalDocsPage } from './pages/Approval/AdditionalDocsPage';
import { ApprovalPage } from './pages/Approval/ApprovalPage';
import { AssessmentPage } from './pages/Assessment/AssessmentPage';
import { CardsPage } from './pages/Cards/CardsPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { HomePage } from './pages/Home/HomePage';
import { HowItWorksPage } from './pages/HowItWorks/HowItWorksPage';
import { LoginPage } from './pages/Login/LoginPage';
import { PinSetupPage } from './pages/PinSetup/PinSetupPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<HomePage />} />
            <Route path="/cards" element={<CardsPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/about" element={<AboutPage />} />

            {/* Customer Application & Decisions */}
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/application/status" element={<ApplicationStatusPage />} />
            <Route path="/application/status/:reference" element={<ApplicationStatusPage />} />
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/assessment/:reference" element={<AssessmentPage />} />
            <Route path="/approval" element={<ApprovalPage />} />
            <Route path="/approval/:reference" element={<ApprovalPage />} />
            <Route path="/additional-documents" element={<AdditionalDocsPage />} />
            <Route path="/additional-documents/:reference" element={<AdditionalDocsPage />} />

            {/* Customer Account */}
            <Route path="/first-time-login" element={<PinSetupPage />} />
            <Route path="/pin-setup" element={<PinSetupPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage initialTab="overview" />} />
            <Route path="/dashboard/cards" element={<DashboardPage initialTab="cards" />} />
            <Route path="/dashboard/credit" element={<DashboardPage initialTab="credit" />} />
            <Route path="/dashboard/history" element={<DashboardPage initialTab="history" />} />
            <Route path="/dashboard/profile" element={<DashboardPage initialTab="profile" />} />
            <Route path="/profile" element={<DashboardPage initialTab="profile" />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
