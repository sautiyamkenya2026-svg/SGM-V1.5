import { ReactNode } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { TronixBubble } from "./TronixBubble";
import { useAuth } from "@/lib/auth";
import { Login } from "@/pages/Login";
import { Bell, Search, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children?: ReactNode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  if (!user) return <Login />;
  const canGoBack = pathname !== "/" && window.history.length > 1;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="flex h-14 items-center gap-2 border-b bg-card px-4 shadow-sm">
            <SidebarTrigger />
            {canGoBack && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="h-8 w-8"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <div className="relative hidden flex-1 max-w-md md:block ml-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search plate, customer, job #…" className="pl-9 h-9 bg-muted/40 border-0" />
            </div>
            <div className="ml-auto flex items-center gap-3">
              <button className="relative rounded-md p-2 hover:bg-muted">
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent animate-pulse-soft" />
              </button>
              <Badge variant="secondary" className="hidden sm:inline-flex capitalize">{user.roles[0] ?? "user"}</Badge>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary text-xs font-bold text-primary-foreground">
                {user.displayName.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6 animate-fade-in">
            {children ?? <Outlet />}
          </main>
        </div>
        <TronixBubble />
      </div>
    </SidebarProvider>
  );
}
