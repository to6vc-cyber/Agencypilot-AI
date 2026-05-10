import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider } from './components/Toast';
import DashboardLayout from './layouts/DashboardLayout';
import './index.css';

// Lazy-loaded pages for code-splitting
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ClientsPage = lazy(() => import('./pages/ClientsPage'));
const ClientDetailPage = lazy(() => import('./pages/ClientDetailPage'));
const StrategiesPage = lazy(() => import('./pages/StrategiesPage'));
const StrategyDetailPage = lazy(() => import('./pages/StrategyDetailPage'));
const CalendarsPage = lazy(() => import('./pages/CalendarsPage'));
const CalendarDetailPage = lazy(() => import('./pages/CalendarDetailPage'));
const TrendsPage = lazy(() => import('./pages/TrendsPage'));
const DeliverablesPage = lazy(() => import('./pages/DeliverablesPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const ReportDetailPage = lazy(() => import('./pages/ReportDetailPage'));
const CaptionGeneratorPage = lazy(() => import('./pages/CaptionGeneratorPage'));
const PitchGeneratorPage = lazy(() => import('./pages/PitchGeneratorPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const TeamPage = lazy(() => import('./pages/TeamPage'));

// Loading fallback component
function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        <p className="text-dark-400 text-sm">Loading page...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          <p className="text-dark-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return children;
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />

              {/* Protected routes */}
              <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<DashboardPage />} />
                <Route path="clients" element={<ClientsPage />} />
                <Route path="clients/:id" element={<ClientDetailPage />} />
                <Route path="strategies" element={<StrategiesPage />} />
                <Route path="strategies/:id" element={<StrategyDetailPage />} />
                <Route path="calendars" element={<CalendarsPage />} />
                <Route path="calendars/:id" element={<CalendarDetailPage />} />
                <Route path="trends" element={<TrendsPage />} />
                <Route path="captions" element={<CaptionGeneratorPage />} />
                <Route path="pitch" element={<PitchGeneratorPage />} />
                <Route path="deliverables" element={<DeliverablesPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="reports/:id" element={<ReportDetailPage />} />
                <Route path="team" element={<TeamPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Redirect old paths */}
              <Route path="/dashboard/*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
