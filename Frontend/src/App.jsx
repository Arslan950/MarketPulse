import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { ThemeProvider } from "./components/ThemeContext";
import { SidebarProvider, useSidebar } from "./components/SidebarContext";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PublicRoute } from "./components/PublicRoute";
import { TrendCommand } from "./pages/TrendCommand";
import { DashBoard } from "./pages/Dashboard";
import { StockIntelligence } from "./pages/StockIntelligence";
import { BusinessCopilot } from "./pages/BusinessCopilot";
import { ProcurementHub } from "./pages/ProcurementHub";
import { Billing } from "./pages/Billing";
import { Profile } from "./pages/Profile";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { GetStarted } from "./pages/GetStarted";
import { useAuthStore } from "./store/AuthStore";

function AppLayout() {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen font-sans transition-colors duration-300 bg-background">
      <Navbar />
      <Sidebar />
      <main
        className="min-h-screen pt-16 transition-all duration-300 ease-in-out"
        style={{ marginLeft: collapsed ? 68 : 240 }}
      >
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function AppRouter() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgotPassword" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />

      <Route path="/get-started" element={<ProtectedRoute><GetStarted /></ProtectedRoute>} />

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashBoard />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/trend-command" element={<TrendCommand />} />
        <Route path="/stock-intelligence" element={<StockIntelligence />} />
        <Route path="/procurement" element={<ProcurementHub />} />
        <Route path="/business-copilot" element={<BusinessCopilot />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </SidebarProvider>
    </ThemeProvider>
  );
}