/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { WorkspaceProvider } from './contexts/WorkspaceContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import BusinessProfilePage from './pages/BusinessProfilePage';
import CreateCampaignPage from './pages/CreateCampaignPage';
import AIDecisionAnalysisPage from './pages/AIDecisionAnalysisPage';
import CampaignHistoryPage from './pages/CampaignHistoryPage';
import MemoryExplorerPage from './pages/MemoryExplorerPage';
import LearningInsightsPage from './pages/LearningInsightsPage';
import OutcomeSubmissionPage from './pages/OutcomeSubmissionPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <ThemeProvider>
      <WorkspaceProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/dashboard"
              element={
                <DashboardLayout>
                  <DashboardPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/business"
              element={
                <DashboardLayout>
                  <BusinessProfilePage />
                </DashboardLayout>
              }
            />
            <Route
              path="/campaigns/new"
              element={
                <DashboardLayout>
                  <CreateCampaignPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/analysis"
              element={
                <DashboardLayout>
                  <AIDecisionAnalysisPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/analysis/:campaignId"
              element={
                <DashboardLayout>
                  <AIDecisionAnalysisPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/campaigns"
              element={
                <DashboardLayout>
                  <CampaignHistoryPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/memories"
              element={
                <DashboardLayout>
                  <MemoryExplorerPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/insights"
              element={
                <DashboardLayout>
                  <LearningInsightsPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/outcomes"
              element={
                <DashboardLayout>
                  <OutcomeSubmissionPage />
                </DashboardLayout>
              }
            />
            <Route
              path="/settings"
              element={
                <DashboardLayout>
                  <SettingsPage />
                </DashboardLayout>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </WorkspaceProvider>
    </ThemeProvider>
  );
}
