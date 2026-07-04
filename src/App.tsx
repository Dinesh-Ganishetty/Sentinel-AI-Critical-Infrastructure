import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { PageTransition } from "./components/ui";
import { startEngine } from "./lib/store";

import { Landing } from "./pages/Landing";
import { LoginPage, RegisterPage, ForgotPage } from "./pages/Auth";
import { Dashboard } from "./pages/Dashboard";
import { InfrastructurePage } from "./pages/Infrastructure";
import { MonitoringPage } from "./pages/Monitoring";
import { ThreatsPage } from "./pages/Threats";
import { AnalyticsPage } from "./pages/Analytics";
import { RecommendationsPage } from "./pages/Recommendations";
import { NotificationsPage } from "./pages/Notifications";
import { ReportsPage } from "./pages/Reports";
import { SettingsPage } from "./pages/Settings";

// Wrap dashboard pages in an animated transition keyed by path.
function AnimatedOutlet({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={loc.pathname}>{children}</PageTransition>
    </AnimatePresence>
  );
}

export default function App() {
  // Start the live data simulation engine once.
  useEffect(() => { startEngine(); }, []);

  return (
    <AuthProvider>
      <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot" element={<ForgotPage />} />

          {/* Protected dashboard */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AnimatedOutlet><Dashboard /></AnimatedOutlet>} />
            <Route path="infrastructure" element={<AnimatedOutlet><InfrastructurePage /></AnimatedOutlet>} />
            <Route path="monitoring" element={<AnimatedOutlet><MonitoringPage /></AnimatedOutlet>} />
            <Route path="threats" element={<AnimatedOutlet><ThreatsPage /></AnimatedOutlet>} />
            <Route path="analytics" element={<AnimatedOutlet><AnalyticsPage /></AnimatedOutlet>} />
            {/* Reports restricted to Admin + Operator */}
            <Route path="recommendations" element={<AnimatedOutlet><RecommendationsPage /></AnimatedOutlet>} />
            <Route path="notifications" element={<AnimatedOutlet><NotificationsPage /></AnimatedOutlet>} />
            <Route path="reports" element={<ProtectedRoute roles={["Admin", "Operator"]}><AnimatedOutlet><ReportsPage /></AnimatedOutlet></ProtectedRoute>} />
            <Route path="settings" element={<AnimatedOutlet><SettingsPage /></AnimatedOutlet>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
