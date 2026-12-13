import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { RequireAuth } from './routes/RequireAuth';
import { AppShell } from './components/AppShell';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import Landing from './pages/Landing';
import { Login } from './pages/Login';
import { Overview } from './pages/Overview';
import { History } from './pages/History';
import { WebsiteRiskScores } from './pages/WebsiteRiskScores';
import { Profile } from './pages/Profile';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AmbientBackdrop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/overview"
            element={
              <RequireAuth>
                <AppShell>
                  <Overview />
                </AppShell>
              </RequireAuth>
            }
          />

          <Route
            path="/history"
            element={
              <RequireAuth>
                <AppShell>
                  <History />
                </AppShell>
              </RequireAuth>
            }
          />

          <Route
            path="/website-scores"
            element={
              <RequireAuth>
                <AppShell>
                  <WebsiteRiskScores />
                </AppShell>
              </RequireAuth>
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <AppShell>
                  <Profile />
                </AppShell>
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}
