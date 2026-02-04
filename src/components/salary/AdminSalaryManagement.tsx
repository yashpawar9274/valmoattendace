import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { format, getDaysInMonth } from "date-fns";
import { Plus, Loader2, CheckCircle, Clock, TrendingUp, TrendingDown, DollarSign, Settings, Calculator, RefreshCw, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

interface AdminSalaryManagementProps {
  selectedMonth: number;
  selectedYear: number;
}

interface AttendanceStats {
  present_days: number;
  late_days: number;
  half_days: number;
  absent_days: number;
  overtime_hours: number;
  total_working_days: number;
}

interface SalaryCalculation {
  present_days: number;
  late_days: number;
  half_days: number;
  absent_days: number;
  overtime_hours: number;
  base_amount: number;
  overtime_amount: number;
  penalty_amount: number;
  total_amount: number;
}

export function AdminSalaryManagement({ selectedMonth, selectedYear }: AdminSalaryManagementProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [useAutoCalculate, setUseAutoCalculate] = useState(true);
  const [formData, setFormData] = useState<SalaryCalculation>({
    present_days: 0,
    late_days: 0,
    half_days: 0,
    absent_days: 0,
    overtime_hours: 0,
    base_amount: 0,
    overtime_amount: 0,
    penalty_amount: 0,
    total_amount: 0,
  });
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats | null>(null);

  // Get all active staff
  const { data: staffList } = useQuery({
    queryKey: ["all-staff-active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("id, full_name, employee_id, base_salary, salary_type")
        .eq("is_active", true)
        .order("full_name");
      if (error) throw error;
      return data;
    },
  });

  // Get existing salary records for the selected month/year
  const { data: existingRecords } = useQuery({
    queryKey: ["salary-records-staff-ids", selectedMonth, selectedYear],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salary_records")
        .select("staff_id")
        .eq("month", selectedMonth)
        .eq("year", selectedYear);
      if (error) throw error;
      return data?.map(r => r.staff_id) || [];
    },
  });

  // Get salary config
  const { data: salaryConfig } = useQuery({
    queryKey: ["salary-config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salary_config")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  // Staff without salary records for selected period
  const availableStaff = staffList?.filter(s => !existingRecords?.includes(s.id)) || [];

  // Get attendance records for selected staff and month
  const { data: attendanceRecords } = useQuery({
    queryKey: ["staff-attendance", selectedStaffId, selectedMonth, selectedYear],
    queryFn: async () => {
      if (!selectedStaffId) return [];
      const year = selectedYear;
      const month = selectedMonth;
      const daysInMonth = getDaysInMonth(new Date(year, month - 1));
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = `${year}-${String(month).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
      
      const { data, error } = await supabase
        .from("attendance")
        .select("status, total_hours, overtime_hours")
        .eq("staff_id", selectedStaffId)
        .gte("date", startDate)
        .lte("date", endDate);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedStaffId && isCreateDialogOpen,
  });

  // Calculate salary when attendance data changes
  useEffect(() => {
    if (!useAutoCalculate || !selectedStaffId || !attendanceRecords) return;

    const staff = staffList?.find(s => s.id === selectedStaffId);
    if (!staff) return;

    // Calculate attendance statistics
    const stats: AttendanceStats = {
      present_days: 0,
      late_days: 0,
      half_days: 0,
      absent_days: 0,
      overtime_hours: 0,
      total_working_days: getDaysInMonth(new Date(selectedYear, selectedMonth - 1)),
    };

    attendanceRecords.forEach(record => {
      switch (record.status) {
        case "present":
          stats.present_days++;
          break;
        case "late":
          stats.late_days++;
          stats.present_days++; // Late is still present
          break;
        case "half_day":
          stats.half_days++;
          break;
        case "absent":
          stats.absent_days++;
          break;
      }
      if (record.overtime_hours) {
        stats.overtime_hours += record.overtime_hours;
      }
    });

    setAttendanceStats(stats);

    // Calculate salary
    const baseSalary = staff.base_salary;
    const daysPerMonth = 26; // Standard working days

    // Base amount calculation
    let baseAmount = 0;
    if (staff.salary_type === "monthly") {
      baseAmount = (baseSalary / daysPerMonth) * stats.present_days;
    } else {
      baseAmount = baseSalary * stats.present_days;
    }

    // Half day amount (0.5x of daily rate)
    const dailyRate = staff.salary_type === "monthly" ? baseSalary / daysPerMonth : baseSalary;
    const halfDayAmount = (dailyRate * 0.5) * stats.half_days;

    // Overtime calculation (1.5x of hourly rate)
    const hourlyRate = dailyRate / 8; // Assuming 8-hour workday
    const overtimeAmount = (hourlyRate * (salaryConfig?.overtime_rate_multiplier || 1.5)) * stats.overtime_hours;

    // Penalty calculation
    let penaltyAmount = 0;
    penaltyAmount += stats.late_days * (salaryConfig?.late_penalty_amount || 0);
    penaltyAmount += stats.absent_days * (salaryConfig?.absence_penalty_amount || 0);

    // Total amount
    const totalAmount = baseAmount + halfDayAmount + overtimeAmount - penaltyAmount;

    setFormData({
      present_days: stats.present_days,
      late_days: stats.late_days,
      half_days: stats.half_days,
      absent_days: stats.absent_days,
      overtime_hours: stats.overtime_hours,
      base_amount: Math.round(baseAmount * 100) / 100,
      overtime_amount: Math.round(overtimeAmount * 100) / 100,
      penalty_amount: Math.round(penaltyAmount * 100) / 100,
      total_amount: Math.round(totalAmount * 100) / 100,
    });
  }, [selectedStaffId, attendanceRecords, useAutoCalculate, staffList, selectedMonth, selectedYear, salaryConfig]);

  // Create salary record mutation
  const createSalaryMutation = useMutation({
    mutationFn: async () => {
      if (!selectedStaffId) throw new Error("Please select a staff member");
      
      const { error } = await supabase
        .from("salary_records")
        .insert({
          staff_id: selectedStaffId,
          month: selectedMonth,
          year: selectedYear,
          present_days: formData.present_days,
          late_days: formData.late_days,
          half_days: formData.half_days,
          absent_days: formData.absent_days,
          overtime_hours: formData.overtime_hours,
          base_amount: formData.base_amount,
          overtime_amount: formData.overtime_amount,
          penalty_amount: formData.penalty_amount,
          total_amount: formData.total_amount,
          status: "pending",
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salary-records"] });
      queryClient.invalidateQueries({ queryKey: ["salary-records-staff-ids"] });
      toast({ 
        title: "✅ Salary Record Created", 
        description: `Salary of ₹${formData.total_amount.toLocaleString()} has been generated with proper calculation` 
      });
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setSelectedStaffId("");
    setUseAutoCalculate(true);
    setAttendanceStats(null);
    setFormData({
      present_days: 0,
      late_days: 0,
      half_days: 0,
      absent_days: 0,
      overtime_hours: 0,
      base_amount: 0,
      overtime_amount: 0,
      penalty_amount: 0,
      total_amount: 0,
    });
  };

  // Auto-calculate when staff is selected
  const handleStaffSelect = (staffId: string) => {
    setSelectedStaffId(staffId);
  };

  return (
    <div className="bg-white">
      {/* Android Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-6 shadow-lg sticky top-0 z-10">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-6 w-6" />
          Salary Management
        </h1>
        <p className="text-blue-100 text-sm mt-1">{MONTHS[selectedMonth - 1]} {selectedYear}</p>
      </div>

      {/* Main Content */}
      <div className="px-4 py-4 pb-24">
        {/* Stats Cards */}
        <div className="space-y-3 mb-6">
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border-l-4 border-orange-500 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-orange-700 font-semibold">OVERTIME RATE</p>
                <p className="text-2xl font-bold text-orange-600 mt-1">{salaryConfig?.overtime_rate_multiplier || 1.5}x</p>
              </div>
              <Calculator className="h-8 w-8 text-orange-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border-l-4 border-red-500 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-red-700 font-semibold">LATE PENALTY</p>
                <p className="text-2xl font-bold text-red-600 mt-1">₹{salaryConfig?.late_penalty_amount || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-red-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 border-l-4 border-amber-500 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-amber-700 font-semibold">ABSENCE PENALTY</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">₹{salaryConfig?.absence_penalty_amount || 0}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-amber-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border-l-4 border-green-500 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-700 font-semibold">HALF DAY RATE</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{salaryConfig?.half_day_multiplier || 0.5}x</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-400" />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-6 shadow-lg">
              <Plus className="h-5 w-5" />
              Create Salary Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-white">
              <DialogHeader className="bg-blue-600 text-white rounded-t-lg -mx-6 -mt-6 px-6 py-4">
                <DialogTitle className="text-white text-lg">Create Salary Record</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Staff Member <span className="text-red-500">*</span></Label>
                  <Select value={selectedStaffId} onValueChange={handleStaffSelect}>
                    <SelectTrigger className="rounded-lg border-2 border-gray-300 focus:border-blue-600 bg-white">
                      <SelectValue placeholder="Select staff member..." />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg">
                      {availableStaff.length === 0 ? (
                        <SelectItem value="none" disabled>
                          All staff have salary records for this period
                        </SelectItem>
                      ) : (
                        availableStaff.map((staff) => (
                          <SelectItem key={staff.id} value={staff.id}>
                            {staff.full_name} ({staff.employee_id}) - ₹{staff.base_salary}/{staff.salary_type === "daily" ? "day" : "month"}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Auto-calculate toggle */}
                {selectedStaffId && (
                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-600">
                    <input
                      type="checkbox"
                      id="useAuto"
                      checked={useAutoCalculate}
                      onChange={(e) => setUseAutoCalculate(e.target.checked)}
                      className="w-5 h-5 rounded accent-blue-600"
                    />
                    <label htmlFor="useAuto" className="text-sm font-semibold text-gray-800 cursor-pointer flex-1">
                      Auto-calculate from attendance
                    </label>
                    {useAutoCalculate && attendanceStats && (
                      <Badge variant="secondary" className="bg-blue-600 text-white gap-1 rounded-full">
                        <RefreshCw className="h-3 w-3" />
                        Calculated
                      </Badge>
                    )}
                  </div>
                )}

                {/* Attendance Summary */}
                {useAutoCalculate && attendanceStats && (
                  <Alert className="bg-green-50 border-l-4 border-green-600 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <AlertDescription className="text-gray-800 text-sm">
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div className="font-semibold">✓ Present: <span className="text-green-700 text-lg">{attendanceStats.present_days}</span> days</div>
                        <div className="font-semibold">⚠ Late: <span className="text-orange-700 text-lg">{attendanceStats.late_days}</span> days</div>
                        <div className="font-semibold">◐ Half Day: <span className="text-blue-700 text-lg">{attendanceStats.half_days}</span> days</div>
                        <div className="font-semibold">✗ Absent: <span className="text-red-700 text-lg">{attendanceStats.absent_days}</span> days</div>
                        <div className="col-span-2 font-semibold">⏱ Overtime: <span className="text-purple-700 text-lg">{attendanceStats.overtime_hours}</span> hours</div>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Manual Entry Section */}
                {!useAutoCalculate && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="present_days" className="text-xs font-semibold text-gray-700">Present Days</Label>
                        <Input
                          id="present_days"
                          type="number"
                          min={0}
                          value={formData.present_days}
                          onChange={(e) => setFormData({ ...formData, present_days: parseInt(e.target.value) || 0 })}
                          className="rounded-lg border-2 border-gray-300 focus:border-blue-600"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="late_days" className="text-xs font-semibold text-gray-700">Late Days</Label>
                        <Input
                          id="late_days"
                          type="number"
                          min={0}
                          value={formData.late_days}
                          onChange={(e) => setFormData({ ...formData, late_days: parseInt(e.target.value) || 0 })}
                          className="rounded-lg border-2 border-gray-300 focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="half_days" className="text-xs font-semibold text-gray-700">Half Days</Label>
                        <Input
                          id="half_days"
                          type="number"
                          min={0}
                          value={formData.half_days}
                          onChange={(e) => setFormData({ ...formData, half_days: parseInt(e.target.value) || 0 })}
                          className="rounded-lg border-2 border-gray-300 focus:border-blue-600"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="absent_days" className="text-xs font-semibold text-gray-700">Absent Days</Label>
                        <Input
                          id="absent_days"
                          type="number"
                          min={0}
                          value={formData.absent_days}
                          onChange={(e) => setFormData({ ...formData, absent_days: parseInt(e.target.value) || 0 })}
                          className="rounded-lg border-2 border-gray-300 focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="overtime_hours" className="text-xs font-semibold text-gray-700">Overtime Hours</Label>
                      <Input
                        id="overtime_hours"
                        type="number"
                        min={0}
                        step="0.5"
                        value={formData.overtime_hours}
                        onChange={(e) => setFormData({ ...formData, overtime_hours: parseFloat(e.target.value) || 0 })}
                        className="rounded-lg border-2 border-gray-300 focus:border-blue-600"
                      />
                    </div>
                    </>
                  )}
                

                {/* Salary Calculation Breakdown */}
                <div className="border-t-2 border-gray-200 pt-4 space-y-3">
                  <h4 className="font-bold text-gray-800 flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-blue-600" />
                    Salary Breakdown
                  </h4>
                  
                  <div className="space-y-2 p-4 bg-gray-50 rounded-lg border border-gray-200 text-sm">
                    <div className="flex justify-between">
                      <span>Base Amount (Present: {formData.present_days} days)</span>
                      <span className="font-semibold">₹{formData.base_amount.toLocaleString()}</span>
                    </div>
                    {formData.half_days > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Half Day Amount ({formData.half_days} × 0.5 rate)</span>
                        <span className="font-semibold">+₹{((formData.base_amount / 26) * 0.5 * formData.half_days).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                      </div>
                    )}
                    {formData.overtime_hours > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Overtime ({formData.overtime_hours} hrs @ {salaryConfig?.overtime_rate_multiplier || 1.5}x)</span>
                        <span className="font-semibold">+₹{formData.overtime_amount.toLocaleString()}</span>
                      </div>
                    )}
                    {formData.late_days > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Late Penalty ({formData.late_days} days @ ₹{salaryConfig?.late_penalty_amount || 0})</span>
                        <span className="font-semibold">-₹{(formData.late_days * (salaryConfig?.late_penalty_amount || 0)).toLocaleString()}</span>
                      </div>
                    )}
                    {formData.absent_days > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Absent Penalty ({formData.absent_days} days @ ₹{salaryConfig?.absence_penalty_amount || 0})</span>
                        <span className="font-semibold">-₹{(formData.absent_days * (salaryConfig?.absence_penalty_amount || 0)).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="border-t pt-2 mt-2 flex justify-between font-bold text-base">
                      <span>Total Salary</span>
                      <span className="text-green-700">₹{formData.total_amount.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Manual Edit Note */}
                  {!useAutoCalculate && (
                    <Alert className="bg-amber-50 border-l-4 border-amber-600 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-amber-600" />
                      <AlertDescription className="text-amber-900 text-xs font-semibold">
                        Manual mode: Edit amounts to override auto-calculations
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Manual Edit Fields */}
                  {!useAutoCalculate && (
                    <>
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        <div className="space-y-1">
                          <Label htmlFor="base_amount" className="text-xs font-semibold text-gray-700">Base (₹)</Label>
                          <Input
                            id="base_amount"
                            type="number"
                            min={0}
                            step="0.01"
                            value={formData.base_amount}
                            onChange={(e) => setFormData({ ...formData, base_amount: parseFloat(e.target.value) || 0 })}
                            className="text-sm rounded-lg border-2 border-gray-300 focus:border-blue-600"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="overtime_amount" className="text-xs font-semibold text-green-700">Overtime (₹)</Label>
                          <Input
                            id="overtime_amount"
                            type="number"
                            min={0}
                            step="0.01"
                            value={formData.overtime_amount}
                            onChange={(e) => setFormData({ ...formData, overtime_amount: parseFloat(e.target.value) || 0 })}
                            className="text-sm rounded-lg border-2 border-gray-300 focus:border-blue-600"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="penalty_amount" className="text-xs font-semibold text-red-700">Penalty (₹)</Label>
                          <Input
                            id="penalty_amount"
                            type="number"
                            min={0}
                            step="0.01"
                            value={formData.penalty_amount}
                            onChange={(e) => {
                              const penalty = parseFloat(e.target.value) || 0;
                              const total = formData.base_amount + formData.overtime_amount - penalty;
                              setFormData({ ...formData, penalty_amount: penalty, total_amount: total });
                            }}
                            className="text-sm rounded-lg border-2 border-gray-300 focus:border-blue-600"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="border-t-2 border-gray-200 pt-4">
                  <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-3">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Final Salary Amount
                  </h4>

                  <div className="p-4 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg border-2 border-green-500 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-lg text-gray-800">Total Salary</span>
                      <span className="text-4xl font-bold text-green-700">₹{formData.total_amount.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-gray-700 mt-2 font-semibold">Final amount to be paid</p>
                  </div>
                </div>
              </div>
              <DialogFooter className="bg-gray-50 px-6 py-4 rounded-b-lg">
                <Button variant="outline" onClick={() => { setIsCreateDialogOpen(false); resetForm(); }} className="rounded-lg">
                  Cancel
                </Button>
                <Button
                  onClick={() => createSalaryMutation.mutate()}
                  disabled={createSalaryMutation.isPending || !selectedStaffId}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg gap-2"
                >
                  {createSalaryMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Record
                </Button>
              </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
