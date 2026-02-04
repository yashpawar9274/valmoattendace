import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe, Bell, User, LogOut, Menu, Settings, Users, Route, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, userRole, signOut } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  // Get unread notifications count
  const { data: unreadCount } = useQuery({
    queryKey: ["unread-notifications", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count, error } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      if (error) return 0;
      return count || 0;
    },
    enabled: !!user?.id,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  const getRoleBadgeColor = (role: string | null) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-700";
      case "supervisor":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const additionalMenuItems = [];
  if (userRole === "admin" || userRole === "supervisor") {
    additionalMenuItems.push(
      { label: "staff", icon: Users, href: "/staff" },
      { label: "routes", icon: Route, href: "/routes" },
      { label: "reports", icon: FileText, href: "/reports" }
    );
  }
  if (userRole === "admin") {
    additionalMenuItems.push({ label: "settings", icon: Settings, href: "/settings" });
  }

  return (
    <header className="h-16 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-md">
      {/* Left side - Title and User greeting */}
      <div className="flex items-center gap-3 flex-1">
        <div>
          <h1 className="text-lg font-bold text-white">
            Staff Connect
          </h1>
          <p className="text-xs text-blue-100 hidden sm:block">
            {user?.email?.split("@")[0]} • {userRole && t(userRole === "staff" ? "staffRole" : userRole)}
          </p>
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Language Toggle - Android Material Design */}
        <button
          onClick={() => setLanguage(language === "en" ? "hi" : "en")}
          className="p-2 hover:bg-blue-500 rounded-lg transition-all duration-200 text-blue-100 hover:text-white"
          title="Toggle Language"
        >
          <Globe className="h-5 w-5" />
        </button>

        {/* Notifications Bell - Android Material Design */}
        <Link to="/notifications">
          <button className="p-2 hover:bg-blue-500 rounded-lg transition-all duration-200 relative text-blue-100 hover:text-white">
            <Bell className="h-5 w-5" />
            {unreadCount && unreadCount > 0 ? (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </button>
        </Link>

        {/* More Options Menu - Drawer style for Android */}
        <Sheet>
          <SheetTrigger asChild>
            <button className="p-2 hover:bg-blue-500 rounded-lg transition-all duration-200 text-blue-100 hover:text-white">
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            
            {/* Additional Menu Items */}
            <div className="space-y-1 mt-4">
              {additionalMenuItems.length > 0 && (
                <>
                  <div className="text-xs font-semibold text-gray-500 uppercase px-4 py-2">More Options</div>
                  {additionalMenuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        to={item.href}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors text-gray-700 hover:text-blue-600"
                      >
                        <Icon className="h-5 w-5" />
                        <span className="font-medium">{t(item.label)}</span>
                      </Link>
                    );
                  })}
                  <div className="border-t border-gray-200 my-2"></div>
                </>
              )}

              {/* User Account Section */}
              <div className="text-xs font-semibold text-gray-500 uppercase px-4 py-2">Account</div>
              <Link
                to="/profile"
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors text-gray-700 hover:text-blue-600"
              >
                <User className="h-5 w-5" />
                <span className="font-medium">{t("profile")}</span>
              </Link>

              <button
                onClick={async () => {
                  await signOut();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors hover:text-red-700 font-medium"
              >
                <LogOut className="h-5 w-5" />
                <span>{t("logout") || "Logout"}</span>
              </button>
            </div>
          </SheetContent>
        </Sheet>

        {/* User Avatar - visible on desktop */}
        <div className="hidden md:flex items-center gap-2 ml-2 pl-2 border-l border-blue-500">
          <Avatar className="h-8 w-8 bg-blue-500">
            <AvatarFallback className="bg-blue-500 text-white text-sm font-bold">
              {user?.email ? getInitials(user.email) : "U"}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
