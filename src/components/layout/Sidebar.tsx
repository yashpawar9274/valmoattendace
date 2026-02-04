import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  DollarSign,
  Route,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Truck,
  X,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface NavItem {
  icon: React.ElementType;
  labelKey: string;
  href: string;
  roles: ("admin" | "supervisor" | "staff")[];
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, labelKey: "dashboard", href: "/dashboard", roles: ["admin", "supervisor", "staff"] },
  { icon: Users, labelKey: "staff", href: "/staff", roles: ["admin", "supervisor"] },
  { icon: Clock, labelKey: "attendance", href: "/attendance", roles: ["admin", "supervisor", "staff"] },
  { icon: Calendar, labelKey: "leaves", href: "/leaves", roles: ["admin", "supervisor", "staff"] },
  { icon: DollarSign, labelKey: "salary", href: "/salary", roles: ["admin", "staff"] },
  { icon: Route, labelKey: "routes", href: "/routes", roles: ["admin", "supervisor"] },
  { icon: FileText, labelKey: "reports", href: "/reports", roles: ["admin", "supervisor"] },
  { icon: Settings, labelKey: "settings", href: "/settings", roles: ["admin"] },
  { icon: User, labelKey: "profile", href: "/profile", roles: ["admin", "supervisor", "staff"] },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { userRole, signOut } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const isMobile = useIsMobile();

  const filteredNavItems = navItems.filter(
    (item) => userRole && item.roles.includes(userRole)
  );

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile && onClose) {
      onClose();
    }
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    if (onClose) onClose();
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "h-screen bg-sidebar text-sidebar-foreground flex flex-col transition-all duration-300 z-50",
          isMobile
            ? cn(
                "fixed top-0 left-0 w-64 transform",
                isOpen ? "translate-x-0" : "-translate-x-full"
              )
            : cn(
                "sticky top-0",
                collapsed ? "w-16" : "w-64"
              )
        )}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sidebar-accent rounded-lg shrink-0">
              <Truck className="h-6 w-6" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="animate-fade-in">
                <h1 className="font-bold text-lg">DOT Transport</h1>
                <p className="text-xs text-sidebar-foreground/70">Valmo</p>
              </div>
            )}
          </div>
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="text-sidebar-foreground"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto scrollbar-thin">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {(!collapsed || isMobile) && (
                  <span className="animate-fade-in">{t(item.labelKey)}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-2 border-t border-sidebar-border space-y-1">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              collapsed && !isMobile && "justify-center"
            )}
            onClick={handleSignOut}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {(!collapsed || isMobile) && <span className="ml-3">{t("logout")}</span>}
          </Button>

          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="w-full text-sidebar-foreground/60 hover:bg-sidebar-accent/50"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </Button>
          )}
        </div>
      </aside>
    </>
  );
}
