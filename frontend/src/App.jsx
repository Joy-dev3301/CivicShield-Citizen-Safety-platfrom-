import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

import Home from './pages/Home';
import SafetyMap from './pages/SafetyMap';
import Directory from './pages/Directory';
import Sos from './pages/Sos';
import Track from './pages/Track';
import ReportHazard from './pages/ReportHazard';
import MyReports from './pages/MyReports';
import Notifications from './pages/Notifications';
import StaffTasks from './pages/StaffTasks';
import AdminAnalytics from './pages/AdminAnalytics';
import Management from './pages/Management';
import Login from './pages/Login';
import OAuthCallback from './pages/OAuthCallback';
import BloodRequests from './pages/BloodRequests';
import NewBloodRequest from './pages/NewBloodRequest';
import MyBlood from './pages/MyBlood';
import BloodDisputes from './pages/BloodDisputes';

export default function App() {
  return (
    <Routes>
      <Route path="/oauth-callback" element={<OAuthCallback />} />

      <Route element={<AppLayout />}>
        {/* Public / guest-accessible */}
        <Route index element={<Home />} />
        <Route path="map" element={<SafetyMap />} />
        <Route path="directory" element={<Directory />} />
        <Route path="sos" element={<Sos />} />
        <Route path="track" element={<Track />} />
        <Route path="login" element={<Login />} />
        <Route path="blood" element={<BloodRequests />} />

        <Route path="blood/new" element={
          <ProtectedRoute roles={['citizen']}><NewBloodRequest /></ProtectedRoute>
        } />
        <Route path="blood/mine" element={
          <ProtectedRoute roles={['citizen']}><MyBlood /></ProtectedRoute>
        } />
        <Route path="blood/disputes" element={
          <ProtectedRoute roles={['admin']}><BloodDisputes /></ProtectedRoute>
        } />

        {/* Citizen only */}
        <Route path="report" element={
          <ProtectedRoute roles={['citizen']}><ReportHazard /></ProtectedRoute>
        } />
        <Route path="my-reports" element={
          <ProtectedRoute roles={['citizen']}><MyReports /></ProtectedRoute>
        } />

        {/* Any logged-in user */}
        <Route path="notifications" element={
          <ProtectedRoute roles={['citizen', 'staff', 'admin']}><Notifications /></ProtectedRoute>
        } />

        {/* Staff + Admin */}
        <Route path="staff" element={
          <ProtectedRoute roles={['staff']}><StaffTasks /></ProtectedRoute>
        } />

        {/* Admin only */}
        <Route path="admin" element={
          <ProtectedRoute roles={['admin']}><AdminAnalytics /></ProtectedRoute>
        } />
        <Route path="manage" element={
          <ProtectedRoute roles={['admin']}><Management /></ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}
