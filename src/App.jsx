import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { TutorsPage } from './pages/TutorsPage';
import { TutorDetailPage } from './pages/TutorDetailPage';
import { TuitionsPage } from './pages/TuitionsPage';
import { TuitionDetailPage } from './pages/TuitionDetailPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { CreatePostPage } from './pages/CreatePostPage';
import { PostApplicantsPage } from './pages/PostApplicantsPage';
import { TutorDashboardPage } from './pages/TutorDashboardPage';
import { TutorKycPage } from './pages/TutorKycPage';
import { MatchDetailPage } from './pages/MatchDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/tutors" element={<TutorsPage />} />
              <Route path="/tutors/:userId" element={<TutorDetailPage />} />
              <Route path="/tuitions" element={<TuitionsPage />} />
              <Route path="/tuitions/:id" element={<TuitionDetailPage />} />

              {/* Student routes */}
              <Route
                path="/student/dashboard"
                element={<ProtectedRoute role="student"><StudentDashboardPage /></ProtectedRoute>}
              />
              <Route
                path="/student/post/new"
                element={<ProtectedRoute role="student"><CreatePostPage /></ProtectedRoute>}
              />
              <Route
                path="/student/posts/:postId/applications"
                element={<ProtectedRoute role="student"><PostApplicantsPage /></ProtectedRoute>}
              />

              {/* Tutor routes */}
              <Route
                path="/tutor/dashboard"
                element={<ProtectedRoute role="tutor"><TutorDashboardPage /></ProtectedRoute>}
              />
              <Route
                path="/tutor/kyc"
                element={<ProtectedRoute role="tutor"><TutorKycPage /></ProtectedRoute>}
              />

              {/* Shared authenticated routes */}
              <Route
                path="/matches/:id"
                element={<ProtectedRoute><MatchDetailPage /></ProtectedRoute>}
              />
              <Route
                path="/profile"
                element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
              />
              <Route
                path="/notifications"
                element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>}
              />

              {/* Admin Console */}
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
