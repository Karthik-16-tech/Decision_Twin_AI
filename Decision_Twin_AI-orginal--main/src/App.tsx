import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { DashboardLayout } from "./components/dashboard/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Simulator from "./pages/Simulator";
import Trends from "./pages/Trends";
import MindMap from "./pages/MindMap";
import Recommendations from "./pages/Recommendations";
import Analytics from "./pages/Analytics";
import CareerPhaseMonitor from "./pages/CareerPhaseMonitor";
import AIAssessment from "./pages/AIAssessment";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="simulator" element={<Simulator />} />
            <Route path="trends" element={<Trends />} />
            <Route path="mindmap" element={<MindMap />} />
            <Route path="recommendations" element={<Recommendations />} />
            <Route path="assessment" element={<AIAssessment />} />
            <Route path="career-phase" element={<CareerPhaseMonitor />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
