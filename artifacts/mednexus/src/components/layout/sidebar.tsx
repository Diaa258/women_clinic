import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  ListOrdered, 
  Stethoscope, 
  Pill,
  Baby,
  Receipt,
  Building,
  UserCog,
  UserCheck,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["super_admin", "branch_manager", "doctor", "reception"] },
  { label: "Queue", href: "/queue", icon: ListOrdered, roles: ["super_admin", "branch_manager", "doctor", "reception"] },
  { label: "Patients", href: "/patients", icon: Users, roles: ["super_admin", "branch_manager", "doctor", "reception"] },
  { label: "Appointments", href: "/appointments", icon: Calendar, roles: ["super_admin", "branch_manager", "doctor", "reception"] },
  { label: "Encounters", href: "/encounters", icon: Stethoscope, roles: ["super_admin", "branch_manager", "doctor"] },
  { label: "Prescriptions", href: "/prescriptions", icon: Pill, roles: ["super_admin", "branch_manager", "doctor"] },
  { label: "Pregnancy", href: "/pregnancy", icon: Baby, roles: ["super_admin", "branch_manager", "doctor"] },
  { label: "Billing", href: "/billing", icon: Receipt, roles: ["super_admin", "branch_manager", "reception"] },
  { label: "Branches", href: "/branches", icon: Building, roles: ["super_admin"] },
  { label: "Users", href: "/users", icon: UserCog, roles: ["super_admin", "branch_manager"] },
  { label: "Doctors", href: "/doctors", icon: UserCheck, roles: ["super_admin", "branch_manager", "reception"] },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { data: user } = useGetMe();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setLocation("/login");
      }
    });
  };

  const visibleNavItems = NAV_ITEMS.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen text-sidebar-foreground">
      <div className="p-6">
        <h1 className="text-xl font-bold tracking-tight text-sidebar-primary-foreground">
          MEDNEXUS <span className="text-sidebar-primary">OMEGA</span>
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1 uppercase tracking-wider">Clinical OS</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1">
        {visibleNavItems.map((item) => {
          const isActive = location.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <a className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" 
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80"
              )}>
                <Icon className="w-4 h-4" />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border mt-auto">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user?.firstName} {user?.lastName}</span>
            <span className="text-xs text-sidebar-foreground/60 capitalize">{user?.role.replace("_", " ")}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-sidebar-foreground/60 hover:text-destructive hover:bg-destructive/10">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
