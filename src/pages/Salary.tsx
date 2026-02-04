import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { DollarSign, Loader2, CheckCircle, Clock, TrendingUp, TrendingDown, Calendar } from "lucide-react";
import { AdminSalaryManagement } from "@/components/salary/AdminSalaryManagement";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function Salary() {
  const { user, userRole } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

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

  // Get salary records
  const { data: salaryRecords, isLoading } = useQuery({
    queryKey: ["salary-records", selectedMonth, selectedYear, userRole, userStaff?.id],
    queryFn: async () => {
      let query = supabase
        .from("salary_records")
        .select("*, staff:staff_id(full_name, employee_id, base_salary, salary_type)")
        .eq("month", selectedMonth)
        .eq("year", selectedYear);
      
      if (userRole === "staff" && userStaff?.id) {
        query = query.eq("staff_id", userStaff.id);
      }
      
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Mark as paid mutation
  const markPaidMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("salary_records")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salary-records"] });
      toast({ title: "✅ Success", description: "Salary marked as paid" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const totalPending = salaryRecords?.filter(s => s.status === "pending").reduce((sum, s) => sum + (s.total_amount || 0), 0) || 0;
  const totalPaid = salaryRecords?.filter(s => s.status === "paid").reduce((sum, s) => sum + (s.total_amount || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("salary")}</h1>
          <p className="text-muted-foreground">View salary records and payments</p>
        </div>
        
        <div className="flex gap-2">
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

      {/* Admin Salary Management Section */}
      {userRole === "admin" && (
        <AdminSalaryManagement selectedMonth={selectedMonth} selectedYear={selectedYear} />
      )}

      {/* Summary Cards for Admin */}
      {userRole === "admin" && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Records</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{salaryRecords?.length || 0}</div>
              <p className="text-xs text-muted-foreground">For {MONTHS[selectedMonth - 1]} {selectedYear}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">₹{totalPending.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {salaryRecords?.filter(s => s.status === "pending").length || 0} pending
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Paid This Month</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">₹{totalPaid.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {salaryRecords?.filter(s => s.status === "paid").length || 0} completed
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Salary Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Salary Records - {MONTHS[selectedMonth - 1]} {selectedYear}</CardTitle>
          <CardDescription>
            {userRole === "staff" ? "Your salary breakdown" : "All staff salary records"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : salaryRecords?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No salary records for this period
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {userRole === "admin" && <TableHead>Staff</TableHead>}
                    <TableHead>Present Days</TableHead>
                    <TableHead>Late/Absent</TableHead>
                    <TableHead>Base Amount</TableHead>
                    <TableHead className="hidden md:table-cell">Overtime</TableHead>
                    <TableHead className="hidden md:table-cell">Penalty</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    {userRole === "admin" && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaryRecords?.map((record: any) => (
                    <TableRow key={record.id}>
                      {userRole === "admin" && (
                        <TableCell>
                          <div>
                            <p className="font-medium">{record.staff?.full_name}</p>
                            <p className="text-sm text-muted-foreground">{record.staff?.employee_id}</p>
                          </div>
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          {record.present_days || 0}
                          {record.half_days > 0 && (
                            <span className="text-sm text-muted-foreground"> (+{record.half_days} half)</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <TrendingDown className="h-4 w-4 text-red-500" />
                          {record.late_days || 0} / {record.absent_days || 0}
                        </div>
                      </TableCell>
                      <TableCell>₹{(record.base_amount || 0).toLocaleString()}</TableCell>
                      <TableCell className="hidden md:table-cell text-green-600">
                        +₹{(record.overtime_amount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-red-600">
                        -₹{(record.penalty_amount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-bold">₹{(record.total_amount || 0).toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge 
                            variant={record.status === "paid" ? "default" : "secondary"}
                            className={record.status === "paid" ? "bg-green-500" : "bg-orange-500 text-white"}
                          >
                            {record.status === "paid" ? "✓ Paid" : "⏳ Pending"}
                          </Badge>
                          {record.status === "paid" && record.paid_at && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(record.paid_at), "dd MMM yyyy")}
                            </span>
                          )}
                          {record.status === "pending" && (
                            <span className="text-xs text-orange-600">
                              Not Paid Yet
                            </span>
                          )}
                        </div>
                      </TableCell>
                      {userRole === "admin" && (
                        <TableCell>
                          {record.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => markPaidMutation.mutate(record.id)}
                              disabled={markPaidMutation.isPending}
                              className="gap-1"
                            >
                              {markPaidMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle className="h-4 w-4" />
                                  Pay Now
                                </>
                              )}
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
