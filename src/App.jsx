import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider } from './store/AppStore';
import Layout from './components/Layout';
import CommuterApp from './pages/CommuterApp';
import OperatorDashboard from './pages/OperatorDashboard';
import BrandPortal from './pages/BrandPortal';

export default function App() {
  return (
    <AppStoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/app" replace />} />
            <Route path="/app" element={<CommuterApp />} />
            <Route path="/operator" element={<OperatorDashboard />} />
            <Route path="/brand" element={<BrandPortal />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppStoreProvider>
  );
}
