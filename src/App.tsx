import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import Landing from "./pages/Landing";
import RoleSelect from "./pages/RoleSelect";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import SharedPlan from "./pages/SharedPlan";
import Index from "./pages/Index";
import CalculatorPage from "./pages/Calculator";
import ScenariosPage from "./pages/Scenarios";
import PresetsPage from "./pages/Presets";
import CommissionPage from "./pages/Commission";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";
import ScorePage from "./pages/ScorePage";
import PlanBuilderPage from "./pages/PlanBuilder";
import OfferAnalysisPage from "./pages/OfferAnalysis";
import OfferViewPage from "./pages/OfferView";
import MyOffersPage from "./pages/MyOffers";
import PricingPage from "./pages/Pricing";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/select-role" element={<RoleSelect />} />
              <Route path="/get-started" element={<Onboarding />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/manager"
                element={
                  <ProtectedRoute requiredRole="manager">
                    <ManagerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/plan/:token" element={<SharedPlan />} />
              <Route path="/calculator" element={<CalculatorPage />} />
              <Route path="/plan-builder" element={<PlanBuilderPage />} />
              <Route path="/old-calculator" element={<Index />} />
              <Route path="/scenarios" element={<ScenariosPage />} />
              <Route path="/commission" element={<CommissionPage />} />
              <Route path="/presets" element={<PresetsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/score/:id" element={<ScorePage />} />
              <Route path="/offer-analysis" element={<OfferAnalysisPage />} />
              <Route path="/offer/:id" element={<OfferViewPage />} />
              <Route path="/my-offers" element={<MyOffersPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
