import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/auth/Login';
import DashboardLayout from './layouts/DashboardLayout';
import { AuthProvider, useAuth } from './context/AuthContext';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import CreateSession from './pages/teacher/CreateSession';
import Sessions from './pages/teacher/Sessions';
import TeacherProfile from './components/TeacherProfile';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import Player from './pages/student/Player';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import Reports from './pages/admin/Reports';

function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRole && user.user_metadata?.role !== allowedRole) {
    // Redirect to their own dashboard if role mismatch
    const userRole = user.user_metadata?.role || 'teacher';
    return <Navigate to={`/${userRole}/dashboard`} replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Teacher Routes */}
          <Route path="/teacher" element={
            <ProtectedRoute allowedRole="teacher">
              <DashboardLayout role="teacher" />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="sessions/create" element={<CreateSession />} />
            <Route path="profile" element={<TeacherProfile />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Student Routes */}
          <Route path="/student" element={
            <ProtectedRoute allowedRole="student">
              <DashboardLayout role="student" />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="watch/:id" element={<Player />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRole="admin">
              <DashboardLayout role="admin" />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="reports" element={<Reports />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
