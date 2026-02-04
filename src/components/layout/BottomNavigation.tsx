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
  User,
} from "lucide-react";

interface NavItem {
  icon: React.ElementType;
  labelKey: string;
  href: string;
  roles: ("admin" | "supervisor" | "staff")[];
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, labelKey: "dashboard", href: "/dashboard", roles: ["admin", "supervisor", "staff"] },
  { icon: Clock, labelKey: "attendance", href: "/attendance", roles: ["admin", "supervisor", "staff"] },
  { icon: Calendar, labelKey: "leaves", href: "/leaves", roles: ["admin", "supervisor", "staff"] },
  { icon: DollarSign, labelKey: "salary", href: "/salary", roles: ["admin", "staff"] },
  { icon: User, labelKey: "profile", href: "/profile", roles: ["admin", "supervisor", "staff"] },
];

const adminItems: NavItem[] = [
  { icon: Users, labelKey: "staff", href: "/staff", roles: ["admin", "supervisor"] },
  { icon: Route, labelKey: "routes", href: "/routes", roles: ["admin", "supervisor"] },
  { icon: FileText, labelKey: "reports", href: "/reports", roles: ["admin", "supervisor"] },
  { icon: Settings, labelKey: "settings", href: "/settings", roles: ["admin"] },
];

export function BottomNavigation() {
  const { userRole } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  // Filter primary nav items based on user role
  const filteredNavItems = navItems.filter(
    (item) => userRole && item.roles.includes(userRole)
  );

  // Filter secondary nav items
  const filteredAdminItems = adminItems.filter(
    (item) => userRole && item.roles.includes(userRole)
  );

  // Show only primary items in bottom nav (5 items max for Material Design)
  // Additional items can be accessed through overflow menu
  const visibleItems = filteredNavItems.slice(0, 4);
  const hasMoreItems = filteredAdminItems.length > 0 || filteredNavItems.length > 4;

  return (
    <>
      {/* Bottom Navigation Bar - Android Material Design */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg">
        <div className="max-w-6xl mx-auto px-0">
          <div className="flex items-center justify-between h-16">
            {/* Primary Navigation Items */}
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center h-16 text-xs font-medium transition-all duration-200 relative group",
                    isActive
                      ? "text-blue-600"
                      : "text-gray-600 hover:text-blue-500"
                  )}
                >
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600" />
                  )}
                  <Icon className={cn(
                    "h-6 w-6 mb-1",
                    isActive ? "text-blue-600" : "text-gray-600 group-hover:text-blue-500"
                  )} />
                  <span className={isActive ? "text-blue-600" : "text-gray-600 group-hover:text-blue-500"}>
                    {t(item.labelKey)}
                  </span>
                </Link>
              );
            })}

            {/* More/Settings Button if additional items exist */}
            {hasMoreItems && (
              <div className="relative group flex-1 flex flex-col items-center justify-center h-16">
                <button className="flex flex-col items-center justify-center w-full text-gray-600 hover:text-blue-600 transition-all duration-200">
                  <Settings className="h-6 w-6 mb-1" />
                  <span className="text-xs font-medium">More</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile-optimized drawer for additional menu items - accessible via sidebar button on Header */}
    </>
  );
}
