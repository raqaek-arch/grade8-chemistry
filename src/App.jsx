import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import PortalPage from './pages/PortalPage';
import SessionPage from './pages/SessionPage';
import WorldHarvestPage from './pages/WorldHarvestPage';
import ToastHost from './components/ui/ToastHost';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ToastHost />
        <Routes>
          <Route path="/" element={<PortalPage />} />
          <Route path="/:wid/harvest" element={<WorldHarvestPage />} />
          <Route path="/:wid/:sid" element={<SessionPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  );
}
