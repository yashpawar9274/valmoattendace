import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { 
  Users, UserCheck, UserX, Clock, CalendarOff, DollarSign, 
  Loader2
} from "lucide-react";
import { CheckInOutCard } from "@/components/attendance/CheckInOutCard";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: string;
  trendUp?: boolean;
  className?: string;
  loading?: boolean;
}

function StatCard({ title, value, icon: Icon, trend, trendUp, className, loading }: StatCardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow ${className || ''}`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
            {title}
          </p>
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
        {loading ? (
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        ) : (
          <>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            {trend && (
              <p className={`text-xs mt-2 font-medium ${trendUp ? "text-green-600" : "text-red-600"}`}>
                {trend}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, userRole } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");

  // Get user's staff record
  const { data: userStaff } = useQuery({
    queryKey: ["user-staff", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Get today's attendance for current user
  const { data: todayAttendance, isLoading: loadingTodayAttendance } = useQuery({
    queryKey: ["today-attendance", userStaff?.id, today],
    queryFn: async () => {
      if (!userStaff?.id) return null;
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("staff_id", userStaff.id)
        .eq("date", today)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!userStaff?.id,
  });

  // Real-time stats for admin/supervisor
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ["dashboard-stats", today],
    queryFn: async () => {
      // Total active staff
      const { count: totalStaff } = await supabase
        .from("staff")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true);

      // Today's attendance
      const { data: todayRecords } = await supabase
        .from("attendance")
        .select("status")
        .eq("date", today);

      const presentToday = todayRecords?.filter(r => r.status === "present").length || 0;
      const lateToday = todayRecords?.filter(r => r.status === "late").length || 0;
      const halfDayToday = todayRecords?.filter(r => r.status === "half_day").length || 0;
      const absentToday = (totalStaff || 0) - (todayRecords?.length || 0);

      // Today's leaves
      const { count: onLeave } = await supabase
        .from("leaves")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved")
        .lte("start_date", today)
        .gte("end_date", today);

      // Pending salary
      const { data: pendingSalary } = await supabase
        .from("salary_records")
        .select("total_amount")
        .eq("status", "pending");

      const pendingAmount = pendingSalary?.reduce((sum, r) => sum + (r.total_amount || 0), 0) || 0;

      // Pending leave requests
      const { count: pendingLeaves } = await supabase
        .from("leaves")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // Pending user approvals
      const { count: pendingApprovals } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_approved", false);

      return {
        totalStaff: totalStaff || 0,
        presentToday: presentToday + lateToday + halfDayToday,
        absentToday,
        onLeave: onLeave || 0,
        lateArrivals: lateToday,
        pendingSalary: `₹${pendingAmount.toLocaleString("en-IN")}`,
        pendingLeaves: pendingLeaves || 0,
        pendingApprovals: pendingApprovals || 0,
      };
    },
    enabled: userRole === "admin" || userRole === "supervisor",
  });

  // Real-time recent activity
  const { data: recentActivity } = useQuery({
    queryKey: ["recent-activity", today],
    queryFn: async () => {
      const { data: todayRecords } = await supabase
        .from("attendance")
        .select("*, staff:staff_id(full_name)")
        .eq("date", today)
        .order("check_in", { ascending: false })
        .limit(5);

      return todayRecords || [];
    },
    enabled: userRole === "admin" || userRole === "supervisor",
  });

  // Subscribe to real-time updates
  useEffect(() => {
    if (userRole !== "admin" && userRole !== "supervisor") return;

    const channel = supabase
      .channel("dashboard-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "attendance" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
          queryClient.invalidateQueries({ queryKey: ["recent-activity"] });
          queryClient.invalidateQueries({ queryKey: ["today-attendance"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leaves" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userRole, queryClient]);

  const isAdmin = userRole === "admin";
  const isSupervisor = userRole === "supervisor";
  const isStaff = userRole === "staff";

  return (
    <div className="space-y-4 animate-fade-in pb-4">
      {/* Android Material Design Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-6 rounded-b-xl shadow-lg -mx-4 -mt-4 mb-4">
        <h1 className="text-2xl font-bold mb-1">{t("dashboard")}</h1>
        <p className="text-blue-100">
          {isAdmin
            ? "Real-time overview of all operations"
            : isSupervisor
            ? "Team attendance overview"
            : "Your attendance summary"}
        </p>
      </div>

      {/* Admin/Supervisor Stats Grid - Material Design Cards */}
      {(isAdmin || isSupervisor) && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatCard
            title={t("totalStaff")}
            value={stats?.totalStaff || 0}
            icon={Users}
            loading={loadingStats}
          />
          <StatCard
            title={t("presentToday")}
            value={stats?.presentToday || 0}
            icon={UserCheck}
            loading={loadingStats}
          />
          <StatCard
            title={t("absentToday")}
            value={stats?.absentToday || 0}
            icon={UserX}
            loading={loadingStats}
          />
          <StatCard
            title={t("onLeave")}
            value={stats?.onLeave || 0}
            icon={CalendarOff}
            loading={loadingStats}
          />
          <StatCard
            title={t("lateArrivals")}
            value={stats?.lateArrivals || 0}
            icon={Clock}
            className="border-l-4 border-yellow-500"
            loading={loadingStats}
          />
          {isAdmin && (
            <StatCard
              title={t("pendingSalary")}
              value={stats?.pendingSalary || "₹0"}
              icon={DollarSign}
              loading={loadingStats}
            />
          )}
        </div>
      )}

      {/* Staff Check-in/out Actions - Using shared component */}
      <CheckInOutCard 
        userStaff={userStaff || null} 
        todayAttendance={todayAttendance || null}
        loadingAttendance={loadingTodayAttendance}
      />

      {/* Recent Activity & Pending Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Today's Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-blue-50 px-4 py-3 border-b border-blue-200">
            <h3 className="font-semibold text-blue-900">Today's Activity</h3>
          </div>
          <div className="p-4">
            {(isAdmin || isSupervisor) ? (
              <div className="space-y-3">
                {recentActivity && recentActivity.length > 0 ? (
                  recentActivity.map((record: any) => (
                    <div key={record.id} className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-100 transition-colors">
                      <div className={`h-3 w-3 rounded-full flex-shrink-0 ${
                        record.status === "present" ? "bg-green-500" : 
                        record.status === "late" ? "bg-yellow-500" : "bg-red-500"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{record.staff?.full_name}</p>
                        <p className="text-xs text-gray-500">
                          {record.check_in && `In: ${format(new Date(record.check_in), "hh:mm a")}`}
                          {record.check_out && ` • Out: ${format(new Date(record.check_out), "hh:mm a")}`}
                        </p>
                      </div>
                      <Badge className={`text-xs font-medium flex-shrink-0 ${
                        record.status === "present" ? "bg-green-100 text-green-800" :
                        record.status === "late" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
                      }`}>
                        {record.status}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No activity yet today</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div className={`h-3 w-3 rounded-full flex-shrink-0 ${todayAttendance ? "bg-green-500" : "bg-gray-400"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {todayAttendance ? "Attendance Marked" : "Not Yet Marked"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {todayAttendance?.check_in 
                        ? format(new Date(todayAttendance.check_in), "hh:mm a")
                        : "Waiting for check-in"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pending Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-purple-50 px-4 py-3 border-b border-purple-200">
            <h3 className="font-semibold text-purple-900">Pending Actions</h3>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {isAdmin && (
                <>
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">User Approvals</p>
                        <p className="text-xs text-gray-500">New registrations</p>
                      </div>
                    </div>
                    <Badge className={`text-xs font-bold flex-shrink-0 ${stats?.pendingApprovals ? "bg-red-600 text-white" : "bg-gray-200 text-gray-700"}`}>
                      {stats?.pendingApprovals || 0}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg hover:bg-orange-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <CalendarOff className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Leave Requests</p>
                        <p className="text-xs text-gray-500">Awaiting approval</p>
                      </div>
                    </div>
                    <Badge className={`text-xs font-bold flex-shrink-0 ${stats?.pendingLeaves ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700"}`}>
                      {stats?.pendingLeaves || 0}
                    </Badge>
                  </div>
                </>
              )}
              {isSupervisor && (
                <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg hover:bg-orange-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <CalendarOff className="h-5 w-5 text-orange-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Leave Requests</p>
                      <p className="text-xs text-gray-500">Awaiting approval</p>
                    </div>
                  </div>
                  <Badge className={`text-xs font-bold flex-shrink-0 ${stats?.pendingLeaves ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700"}`}>
                    {stats?.pendingLeaves || 0}
                  </Badge>
                </div>
              )}
              {isStaff && (
                <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Today's Status</p>
                      <p className="text-xs text-gray-500">
                        {todayAttendance?.check_out 
                          ? "Day complete" 
                          : todayAttendance?.check_in 
                          ? "Checked in - awaiting check-out"
                          : "Check-in required"}
                      </p>
                    </div>
                  </div>
                  <Badge className={`text-xs font-bold flex-shrink-0 ${todayAttendance?.check_out ? "bg-green-600 text-white" : "bg-yellow-600 text-white"}`}>
                    {todayAttendance?.check_out ? "Complete" : "Pending"}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
