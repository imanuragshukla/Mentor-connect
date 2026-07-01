import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ProfileEditor from './pages/mentor/ProfileEditor';
import MentorSchedule from './pages/mentor/MentorSchedule';
import Settings from './pages/Settings';
import MentorsList from './pages/admin/MentorsList';
import AdminOverview from './pages/admin/AdminOverview';
import AdminStudents from './pages/admin/AdminStudents';
import AdminBookings from './pages/admin/AdminBookings';
import MentorsPublicList from './pages/MentorsPublicList';
import MentorProfileDetails from './pages/MentorProfileDetails';
import UpcomingSessions from './pages/UpcomingSessions';
import SessionHistory from './pages/SessionHistory';
import JoinMeeting from './pages/JoinMeeting';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/mentors" element={<MentorsPublicList />} />
          <Route path="/mentors/:id" element={<MentorProfileDetails />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              {/* Add more nested dashboard routes here later */}
              <Route path="settings" element={<Settings />} />
              
              {/* Admin Routes */}
              <Route path="admin-overview" element={<AdminOverview />} />
              <Route path="admin-mentors" element={<MentorsList />} />
              <Route path="admin-students" element={<AdminStudents />} />
              <Route path="admin-bookings" element={<AdminBookings />} />
              
              {/* Mentor Routes */}
              <Route path="mentor-profile" element={<ProfileEditor />} />
              <Route path="schedule" element={<MentorSchedule />} />

              {/* Shared Protected Routes (Student & Mentor) */}
              <Route path="sessions" element={<UpcomingSessions />} />
              <Route path="history" element={<SessionHistory />} />
            </Route>

            {/* Video Call Full Screen */}
            <Route path="/meeting/:roomId" element={<JoinMeeting />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
