import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';

// Pages
import LoginPage from './pages/Auth/LoginPage';
import OverviewDashboardPage from './pages/Dashboard/OverviewDashboardPage';
import TrackerPage from './pages/ExpenseTracker/TrackerPage';
import AnalyticsPage from './pages/Reports/AnalyticsPage';

const App = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<OverviewDashboardPage />} />
          <Route path="/tracker" element={<TrackerPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
