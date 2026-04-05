import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts & Pages
import MainLayout from './components/MainLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import DeviceDetails from './pages/DeviceDetails';
import UsersList from './pages/Users';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import Logs from './pages/Logs';
import Notifications from './pages/Notifications';
import APKManager from './pages/APKManager';

function AppRoutes() {
  const { currentUser } = useAuth();

  return (
    <Routes>
      <Route path="/" element={currentUser ? <Navigate to="/dashboard" replace /> : <Landing />} />
      <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <Login />} />

      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="dashboard"     element={<Dashboard />} />
        <Route path="devices"       element={<Devices />} />
        <Route path="devices/:deviceId" element={<DeviceDetails />} />
        <Route path="users"         element={<UsersList />} />
        <Route path="alerts"        element={<Alerts />} />
        <Route path="analytics"     element={<Analytics />} />
        <Route path="logs"          element={<Logs />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="apk-manager"   element={<APKManager />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
