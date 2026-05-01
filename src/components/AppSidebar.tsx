import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Wrench, Package, Boxes, BarChart3, Settings, LogOut, FileText, Wallet, Building2, Sparkles, Hammer, Users as UsersIcon } from "lucide-react";
import logo from "@/assets/logo.png";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Jobs", url: "/jobs", icon: Wrench },
  { title: "Invoices", url: "/invoices", icon: FileText },
  { title: "Stock", url: "/stock", icon: Boxes },
  { title: "Inventory", url: "/inventory", icon: Package },
  { title: "Tools", url: "/tools", icon: Hammer },
  { title: "Suppliers", url: "/suppliers", icon: Building2 },
  { title: "Petty Cash", url: "/petty-cash", icon: Wallet },
  { title: "Reports", url: "/reports", icon: BarChart3 },
  { title: "Tronix AI", url: "/tronix", icon: Sparkles },
  { title: "Users", url: "/users", icon: UsersIcon, roles: ["admin", "super_admin"] as const },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();
  const { user, logout, hasRole } = useAuth();
  const visibleItems = items.filter((it: any) => !it.roles || it.roles.some((r: any) => hasRole(r)));

  const handleNav = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border-2 border-sidebar-primary/60 bg-gradient-gold shadow-glow overflow-hidden">
            <img src={logo} alt="Golden Automotive Solution" width={40} height={40} className="h-9 w-9 object-contain" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="font-display text-sm font-bold text-sidebar-primary">Golden Automotive</span>
              <span className="text-[11px] uppercase tracking-wider text-sidebar-foreground/60">Solution</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => {
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={active}>
                      <NavLink to={item.url} end className="flex items-center gap-3" onClick={handleNav}>
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        {!collapsed && user && (
          <div className="mb-2 px-2">
            <p className="text-xs font-semibold text-sidebar-foreground">{user.displayName}</p>
            <p className="text-[11px] text-sidebar-foreground/60 capitalize">{user.roles[0] ?? "user"}</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
