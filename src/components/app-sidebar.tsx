import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  QrCode,
  CreditCard,
  Dumbbell,
  Package,
  BarChart3,
  Bell,
  UserCog,
  Zap,
  LogOut,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "receptionist", "trainer"] },
  { to: "/members", label: "Members", icon: Users, roles: ["admin", "receptionist", "trainer"] },
  { to: "/attendance", label: "Attendance", icon: QrCode, roles: ["admin", "receptionist", "trainer"] },
  { to: "/memberships", label: "Memberships", icon: CreditCard, roles: ["admin", "receptionist"] },
  { to: "/trainers", label: "Trainers", icon: Dumbbell, roles: ["admin", "receptionist"] },
  { to: "/payments", label: "Payments", icon: CreditCard, roles: ["admin", "receptionist"] },
  { to: "/inventory", label: "Inventory", icon: Package, roles: ["admin", "receptionist"] },
  { to: "/reports", label: "Reports", icon: BarChart3, roles: ["admin"] },
  { to: "/notifications", label: "Notifications", icon: Bell, roles: ["admin", "receptionist", "trainer"] },
  { to: "/users", label: "Staff & Roles", icon: UserCog, roles: ["admin"] },
];

export function AppSidebar() {
  const location = useLocation();
  const { role, user } = useAuth();

  return (
    <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border h-screen sticky top-0">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg volt-gradient flex items-center justify-center volt-glow">
            <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight text-sidebar-foreground">VOLT</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Gym ERP</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items
          .filter((i) => !role || i.roles.includes(role))
          .map((item) => {
            const active = location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground volt-glow"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
      </nav>
      <div className="p-3 border-t border-sidebar-border">
        <div className="px-3 py-2 text-xs text-muted-foreground truncate">
          {user?.email}
          <div className="uppercase text-[10px] text-primary font-semibold tracking-wider">{role}</div>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}