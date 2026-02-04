import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { FileText, Download, Loader2, BarChart3, Users, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#ef4444'];

export default function Reports() {
  const { userRole } = useAuth();
  const { t } = useLanguage();
  
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [reportType, setReportType] = useState<"attendance" | "salary">("attendance");

  // Get attendance summary
  const { data: attendanceSummary, isLoading: loadingAttendance } = useQuery({
    queryKey: ["attendance-summary", selectedMonth, selectedYear],
    queryFn: async () => {
      const startDate = format(new Date(selectedYear, selectedMonth - 1, 1), "yyyy-MM-dd");
      const endDate = format(endOfMonth(new Date(selectedYear, selectedMonth - 1, 1)), "yyyy-MM-dd");
      
      const { data, error } = await supabase
        .from("attendance")
        .select("status, staff:staff_id(full_name)")
        .gte("date", startDate)
        .lte("date", endDate);
      
      if (error) throw error;
      
      // Count by status
      const statusCounts = { present: 0, late: 0, half_day: 0, absent: 0 };
      data.forEach((record: any) => {
        if (statusCounts.hasOwnProperty(record.status)) {
          statusCounts[record.status as keyof typeof statusCounts]++;
        }
      });
      
      return {
        records: data,
        summary: statusCounts,
        total: data.length,
      };
    },
    enabled: reportType === "attendance",
  });

  // Get salary summary
  const { data: salarySummary, isLoading: loadingSalary } = useQuery({
    queryKey: ["salary-summary", selectedMonth, selectedYear],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salary_records")
        .select("*, staff:staff_id(full_name, employee_id)")
        .eq("month", selectedMonth)
        .eq("year", selectedYear);
      
      if (error) throw error;
      
      const totalAmount = data.reduce((sum, r) => sum + (r.total_amount || 0), 0);
      const paidAmount = data.filter(r => r.status === "paid").reduce((sum, r) => sum + (r.total_amount || 0), 0);
      const pendingAmount = data.filter(r => r.status === "pending").reduce((sum, r) => sum + (r.total_amount || 0), 0);
      
      return {
        records: data,
        total: totalAmount,
        paid: paidAmount,
        pending: pendingAmount,
        count: data.length,
      };
    },
    enabled: reportType === "salary",
  });

  const attendanceChartData = attendanceSummary ? [
    { name: "Present", value: attendanceSummary.summary.present, color: "#22c55e" },
    { name: "Late", value: attendanceSummary.summary.late, color: "#eab308" },
    { name: "Half Day", value: attendanceSummary.summary.half_day, color: "#3b82f6" },
    { name: "Absent", value: attendanceSummary.summary.absent, color: "#ef4444" },
  ] : [];

  if (userRole !== "admin" && userRole !== "supervisor") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">You don't have access to this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("reports")}</h1>
          <p className="text-muted-foreground">Generate and view reports</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Select value={reportType} onValueChange={(v) => setReportType(v as "attendance" | "salary")}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="attendance">Attendance</SelectItem>
              <SelectItem value="salary">Salary</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((month, idx) => (
                <SelectItem key={idx} value={(idx + 1).toString()}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2024, 2025, 2026].map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {reportType === "attendance" ? (
        <>
          {/* Attendance Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Present</CardTitle>
                <div className="h-4 w-4 rounded-full bg-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {attendanceSummary?.summary.present || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Late</CardTitle>
                <div className="h-4 w-4 rounded-full bg-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {attendanceSummary?.summary.late || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Half Day</CardTitle>
                <div className="h-4 w-4 rounded-full bg-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {attendanceSummary?.summary.half_day || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Absent</CardTitle>
                <div className="h-4 w-4 rounded-full bg-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {attendanceSummary?.summary.absent || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Attendance Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Attendance Distribution - {MONTHS[selectedMonth - 1]} {selectedYear}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingAttendance ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={attendanceChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {attendanceChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Salary Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Payroll</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{(salarySummary?.total || 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">{salarySummary?.count || 0} records</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Paid</CardTitle>
                <div className="h-4 w-4 rounded-full bg-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  ₹{(salarySummary?.paid || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <div className="h-4 w-4 rounded-full bg-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  ₹{(salarySummary?.pending || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Salary Records Table */}
          <Card>
            <CardHeader>
              <CardTitle>Salary Records - {MONTHS[selectedMonth - 1]} {selectedYear}</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingSalary ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : salarySummary?.records?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No salary records for this period
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Staff</TableHead>
                        <TableHead>Present</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {salarySummary?.records?.map((record: any) => (
                        <TableRow key={record.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{record.staff?.full_name}</p>
                              <p className="text-sm text-muted-foreground">{record.staff?.employee_id}</p>
                            </div>
                          </TableCell>
                          <TableCell>{record.present_days || 0} days</TableCell>
                          <TableCell className="font-medium">₹{(record.total_amount || 0).toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant={record.status === "paid" ? "default" : "secondary"}>
                              {record.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
