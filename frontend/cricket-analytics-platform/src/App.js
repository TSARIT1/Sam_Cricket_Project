import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import LiveMatches from './pages/LiveMatches';
import Teams from './pages/Teams';
import Players from './pages/Players';
import MatchAnalysis from './pages/MatchAnalysis';
import Reports from './pages/Reports';
import FieldPositions from './pages/FieldPositions';
import MatchManagement from './pages/MatchManagement';
import EnhancedCricketSimulation from './pages/EnhancedCricketSimulation';
import CricketHackathonLogin from "./pages/CricketHackathonLogin"; 

import './App.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1e3a8a', light: '#3b82f6', dark: '#1e40af' },
    secondary: { main: '#dc2626', light: '#ef4444', dark: '#b91c1c' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    success: { main: '#16a34a' },
    warning: { main: '#d97706' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          {/* ✅ Standalone login route without Layout */}
          <Routes>
            <Route path="/login" element={<CricketHackathonLogin />} />

            {/* ✅ All other routes wrapped with Layout */}
            <Route
              path="/*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/live-matches" element={<LiveMatches />} />
                    <Route path="/teams" element={<Teams />} />
                    <Route path="/players" element={<Players />} />
                    <Route path="/analysis" element={<MatchAnalysis />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/field-positions" element={<FieldPositions />} />
                    <Route path="/match-management" element={<MatchManagement />} />
                    {/* <Route path="/simulation" element={<EnhancedCricketSimulation enabled={true} />} /> */}
                  </Routes>
                </Layout>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
