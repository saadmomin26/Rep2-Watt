import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import { useThingSpeakTelemetry } from './hooks/useThingSpeakTelemetry';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import WorkoutHistory from './pages/WorkoutHistory';
import Fees from './pages/Fees';
import Leaderboard from './pages/Leaderboard';
import Machines from './pages/Machines';
import Settings from './pages/Settings';
import AdminPanel from './pages/AdminPanel';

// Layout manager that checks auth state to render Shell
const AppLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [activeSession, setActiveSession] = useState(null);

  // ThingSpeak telemetry hook (replaces ESP32 REST/WebSerial hook)
  const thingSpeakState = useThingSpeakTelemetry();

  // Define screen headers based on paths
  const getScreenTitle = (path) => {
    switch (path) {
      case '/dashboard':   return 'Athlete Dashboard';
      case '/analytics':   return 'Energy Yield Analytics';
      case '/history':     return 'Workout History Log';
      case '/fees':        return 'Gym Fee Reductions';
      case '/leaderboard': return 'Eco Leaderboard';
      case '/machines':    return 'IoT Station Health';
      case '/settings':    return 'Profile Settings';
      case '/admin':       return 'Admin Operations Hub';
      default:             return 'Rep2Watt System';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070B13]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-neon"></div>
      </div>
    );
  }

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  if (isAuthPage || !user) {
    return (
      <main className="min-h-screen bg-[#070B13]">
        <Routes>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*"       element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070B13] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Body */}
      <div className="pl-72 pr-6 py-6 min-h-screen flex flex-col gap-6">
        {/* Top Header Navbar */}
        <Navbar
          title={getScreenTitle(location.pathname)}
          cloudStatus={thingSpeakState}
        />

        {/* Dynamic Route Screen */}
        <div className="flex-1">
          <Routes>
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard setActiveSession={setActiveSession} />
              </ProtectedRoute>
            } />
            <Route path="/analytics" element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            } />
            <Route path="/history" element={
              <ProtectedRoute>
                <WorkoutHistory />
              </ProtectedRoute>
            } />
            <Route path="/fees" element={
              <ProtectedRoute>
                <Fees />
              </ProtectedRoute>
            } />
            <Route path="/leaderboard" element={
              <ProtectedRoute>
                <Leaderboard />
              </ProtectedRoute>
            } />
            <Route path="/machines" element={
              <ProtectedRoute>
                <Machines />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute adminOnly>
                <AdminPanel />
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppLayout />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
