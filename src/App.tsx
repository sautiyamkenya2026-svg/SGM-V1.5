import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { AppLayout } from "@/components/AppLayout";
import Index from "./pages/Index.tsx";
import Jobs from "./pages/Jobs.tsx";
import Stock from "./pages/Stock.tsx";
import Inventory from "./pages/Inventory.tsx";
import Invoices from "./pages/Invoices.tsx";
import PettyCash from "./pages/PettyCash.tsx";
import Suppliers from "./pages/Suppliers.tsx";
import Reports from "./pages/Reports.tsx";
import Settings from "./pages/Settings.tsx";
import Tronix from "./pages/Tronix.tsx";
import Tools from "./pages/Tools.tsx";
import Users from "./pages/Users.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/petty-cash" element={<PettyCash />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/stock" element={<Stock />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/tronix" element={<Tronix />} />
              <Route path="/users" element={<Users />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
