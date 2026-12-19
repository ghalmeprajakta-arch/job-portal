import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import JobDetailPage from './pages/JobDetailPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SeekerDashboardPage from './pages/SeekerDashboardPage.jsx';
import EmployerDashboardPage from './pages/EmployerDashboardPage.jsx';
import JobFormPage from './pages/JobFormPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="page-shell">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard/seeker"
              element={
                <ProtectedRoute roles={['seeker']}>
                  <SeekerDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard/employer"
              element={
                <ProtectedRoute roles={['employer', 'admin']}>
                  <EmployerDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/post-job"
              element={
                <ProtectedRoute roles={['employer', 'admin']}>
                  <JobFormPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/edit-job/:id"
              element={
                <ProtectedRoute roles={['employer', 'admin']}>
                  <JobFormPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="footer">
          <div className="container footer-inner">
            <span>
              <strong>HireFlow</strong> — Full-Stack JavaScript Job Portal
            </span>
            <span>React + Vite Frontend · Node.js + Express + SQLite Backend</span>
          </div>
        </footer>
      </BrowserRouter>
    </AuthProvider>
  );
}
