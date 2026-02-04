import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { Loader2, CalendarIcon, Users } from "lucide-react";
import { CheckInOutCard } from "@/components/attendance/CheckInOutCard";
import type { Tables } from "@/integrations/supabase/types";

type Staff = Tables<"staff">;

export default function Attendance() {
  const { user, userRole } = useAuth();
  const { t } = useLanguage();
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedStaffFilter, setSelectedStaffFilter] = useState<string>("all");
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
  const { data: todayAttendance, isLoading: loadingToday } = useQuery({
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

  // Get all staff for admin view
  const { data: allStaff } = useQuery({
    queryKey: ["all-staff"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .eq("is_active", true)
        .order("full_name");
      if (error) throw error;
      return data as Staff[];
    },
    enabled: userRole === "admin" || userRole === "supervisor",
  });

  // Get attendance records
  const { data: attendanceRecords, isLoading: loadingRecords } = useQuery({
    queryKey: ["attendance-records", selectedDate, selectedStaffFilter, userStaff?.id, userRole],
    queryFn: async () => {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      let query = supabase
        .from("attendance")
        .select("*, staff:staff_id(full_name, employee_id)")
        .eq("date", dateStr);
      
      if (userRole === "staff" && userStaff?.id) {
        query = query.eq("staff_id", userStaff.id);
      } else if (selectedStaffFilter !== "all") {
        query = query.eq("staff_id", selectedStaffFilter);
      }
      
      const { data, error } = await query.order("check_in", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "present": return "default";
      case "late": return "secondary";
      case "half_day": return "outline";
      case "absent": return "destructive";
      default: return "default";
    }
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Android Material Design Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-6 rounded-b-xl shadow-lg -mx-4 -mt-4 mb-4">
        <h1 className="text-2xl font-bold mb-1">{t("attendance")}</h1>
        <p className="text-green-100">{format(selectedDate, "MMMM d, yyyy")}</p>
      </div>

      {/* Check-in/out Card - Using shared component */}
      <CheckInOutCard 
        userStaff={userStaff || null} 
        todayAttendance={todayAttendance || null}
        loadingAttendance={loadingToday}
      />

      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        {/* Calendar - Material Design Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-green-50 px-4 py-3 border-b border-green-200">
            <h3 className="font-semibold text-green-900 flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Select Date
            </h3>
          </div>
          <div className="p-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="w-full"
            />
          </div>
        </div>

        {/* Attendance Records - Material Design Card */}
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-green-50 px-4 py-3 border-b border-green-200 flex items-center justify-between">
              <h3 className="font-semibold text-green-900 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Attendance Records
              </h3>
              {(userRole === "admin" || userRole === "supervisor") && (
                <Select value={selectedStaffFilter} onValueChange={setSelectedStaffFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filter by staff" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Staff</SelectItem>
                    {allStaff?.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="p-4">
              {loadingRecords ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                </div>
              ) : attendanceRecords?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No attendance records for this date
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b border-gray-200">
                        {(userRole === "admin" || userRole === "supervisor") && (
                          <TableHead className="text-green-700 font-semibold">Staff</TableHead>
                        )}
                        <TableHead className="text-green-700 font-semibold">Check In</TableHead>
                        <TableHead className="text-green-700 font-semibold">Check Out</TableHead>
                        <TableHead className="text-green-700 font-semibold">Total Hours</TableHead>
                        <TableHead className="text-green-700 font-semibold">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendanceRecords?.map((record: any) => (
                        <TableRow key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          {(userRole === "admin" || userRole === "supervisor") && (
                            <TableCell>
                              <div>
                                <p className="font-medium text-gray-900">{record.staff?.full_name}</p>
                                <p className="text-xs text-gray-500">{record.staff?.employee_id}</p>
                              </div>
                            </TableCell>
                          )}
                          <TableCell className="text-gray-700">
                            {record.check_in ? format(new Date(record.check_in), "hh:mm a") : "-"}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {record.check_out ? format(new Date(record.check_out), "hh:mm a") : "-"}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {record.total_hours ? `${record.total_hours.toFixed(1)}h` : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={`font-medium text-xs ${
                                record.status === "present" ? "bg-green-100 text-green-800" :
                                record.status === "late" ? "bg-yellow-100 text-yellow-800" :
                                record.status === "half_day" ? "bg-blue-100 text-blue-800" :
                                "bg-red-100 text-red-800"
                              }`}
                            >
                              {record.status.replace("_", " ")}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
