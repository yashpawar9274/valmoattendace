import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { UserApprovals } from "@/components/admin/UserApprovals";
import { Settings as SettingsIcon, Clock, DollarSign, Shield, Plus, Edit, Trash2, Loader2, Save } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type Shift = Tables<"shifts">;
type ShiftInsert = TablesInsert<"shifts">;

export default function Settings() {
  const { userRole } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [shiftForm, setShiftForm] = useState<Partial<ShiftInsert>>({
    name: "",
    name_hi: "",
    start_time: "",
    end_time: "",
    late_threshold_minutes: 15,
  });

  // Get shifts
  const { data: shifts, isLoading: loadingShifts } = useQuery({
    queryKey: ["shifts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("shifts").select("*").order("start_time");
      if (error) throw error;
      return data as Shift[];
    },
  });

  // Get salary config
  const { data: salaryConfig } = useQuery({
    queryKey: ["salary-config"],
    queryFn: async () => {
      const { data, error } = await supabase.from("salary_config").select("*").maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  // Salary config state
  const [salaryForm, setSalaryForm] = useState({
    overtime_rate_multiplier: 1.5,
    half_day_multiplier: 0.5,
    late_penalty_amount: 0,
    absence_penalty_amount: 0,
  });

  // Update salaryForm when data loads
  useState(() => {
    if (salaryConfig) {
      setSalaryForm({
        overtime_rate_multiplier: salaryConfig.overtime_rate_multiplier || 1.5,
        half_day_multiplier: salaryConfig.half_day_multiplier || 0.5,
        late_penalty_amount: salaryConfig.late_penalty_amount || 0,
        absence_penalty_amount: salaryConfig.absence_penalty_amount || 0,
      });
    }
  });

  // Shift mutations
  const addShiftMutation = useMutation({
    mutationFn: async (shift: ShiftInsert) => {
      const { data, error } = await supabase.from("shifts").insert(shift).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
      toast({ title: "Success", description: "Shift added successfully" });
      closeShiftDialog();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateShiftMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Shift> & { id: string }) => {
      const { data, error } = await supabase.from("shifts").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
      toast({ title: "Success", description: "Shift updated successfully" });
      closeShiftDialog();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteShiftMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("shifts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
      toast({ title: "Success", description: "Shift deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const toggleShiftActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("shifts").update({ is_active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
    },
  });

  // Salary config mutation
  const updateSalaryConfigMutation = useMutation({
    mutationFn: async (config: typeof salaryForm) => {
      if (salaryConfig?.id) {
        const { error } = await supabase
          .from("salary_config")
          .update(config)
          .eq("id", salaryConfig.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("salary_config").insert(config);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salary-config"] });
      toast({ title: "Success", description: "Salary configuration saved" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const closeShiftDialog = () => {
    setShiftDialogOpen(false);
    setEditingShift(null);
    setShiftForm({
      name: "",
      name_hi: "",
      start_time: "",
      end_time: "",
      late_threshold_minutes: 15,
    });
  };

  const handleEditShift = (shift: Shift) => {
    setEditingShift(shift);
    setShiftForm({
      name: shift.name,
      name_hi: shift.name_hi || "",
      start_time: shift.start_time,
      end_time: shift.end_time,
      late_threshold_minutes: shift.late_threshold_minutes || 15,
    });
    setShiftDialogOpen(true);
  };

  const handleSubmitShift = () => {
    if (editingShift) {
      updateShiftMutation.mutate({ id: editingShift.id, ...shiftForm });
    } else {
      addShiftMutation.mutate(shiftForm as ShiftInsert);
    }
  };

  if (userRole !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">You don't have access to this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("settings")}</h1>
        <p className="text-muted-foreground">Configure system settings</p>
      </div>

      <Tabs defaultValue="approvals" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-[500px]">
          <TabsTrigger value="approvals" className="gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Approvals</span>
          </TabsTrigger>
          <TabsTrigger value="shifts" className="gap-2">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">Shifts</span>
          </TabsTrigger>
          <TabsTrigger value="salary" className="gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Salary</span>
          </TabsTrigger>
        </TabsList>

        {/* User Approvals Tab */}
        <TabsContent value="approvals">
          <UserApprovals />
        </TabsContent>

        <TabsContent value="shifts">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <CardTitle>Shift Management</CardTitle>
                  <CardDescription>Configure work shifts and timings</CardDescription>
                </div>
                <Dialog open={shiftDialogOpen} onOpenChange={(open) => { if (!open) closeShiftDialog(); else setShiftDialogOpen(true); }}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Shift
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editingShift ? "Edit Shift" : "Add New Shift"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Name (English) *</Label>
                          <Input
                            id="name"
                            value={shiftForm.name}
                            onChange={(e) => setShiftForm({ ...shiftForm, name: e.target.value })}
                            placeholder="Morning Shift"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="name_hi">Name (Hindi)</Label>
                          <Input
                            id="name_hi"
                            value={shiftForm.name_hi}
                            onChange={(e) => setShiftForm({ ...shiftForm, name_hi: e.target.value })}
                            placeholder="सुबह की पाली"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="start_time">Start Time *</Label>
                          <Input
                            id="start_time"
                            type="time"
                            value={shiftForm.start_time}
                            onChange={(e) => setShiftForm({ ...shiftForm, start_time: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="end_time">End Time *</Label>
                          <Input
                            id="end_time"
                            type="time"
                            value={shiftForm.end_time}
                            onChange={(e) => setShiftForm({ ...shiftForm, end_time: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="late_threshold">Late Threshold (minutes)</Label>
                        <Input
                          id="late_threshold"
                          type="number"
                          value={shiftForm.late_threshold_minutes}
                          onChange={(e) => setShiftForm({ ...shiftForm, late_threshold_minutes: parseInt(e.target.value) || 15 })}
                        />
                        <p className="text-xs text-muted-foreground">
                          Staff arriving after this many minutes past shift start will be marked as late
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={closeShiftDialog}>Cancel</Button>
                      <Button
                        onClick={handleSubmitShift}
                        disabled={addShiftMutation.isPending || updateShiftMutation.isPending || !shiftForm.name || !shiftForm.start_time || !shiftForm.end_time}
                      >
                        {(addShiftMutation.isPending || updateShiftMutation.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        {editingShift ? "Update" : "Add"} Shift
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {loadingShifts ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : shifts?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No shifts configured yet
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Timing</TableHead>
                        <TableHead>Late Threshold</TableHead>
                        <TableHead>Active</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {shifts?.map((shift) => (
                        <TableRow key={shift.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{shift.name}</p>
                              {shift.name_hi && <p className="text-sm text-muted-foreground">{shift.name_hi}</p>}
                            </div>
                          </TableCell>
                          <TableCell>
                            {shift.start_time} - {shift.end_time}
                          </TableCell>
                          <TableCell>{shift.late_threshold_minutes} min</TableCell>
                          <TableCell>
                            <Switch
                              checked={shift.is_active ?? true}
                              onCheckedChange={(checked) => toggleShiftActiveMutation.mutate({ id: shift.id, is_active: checked })}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEditShift(shift)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteShiftMutation.mutate(shift.id)}
                                disabled={deleteShiftMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="salary">
          <Card>
            <CardHeader>
              <CardTitle>Salary Configuration</CardTitle>
              <CardDescription>Configure salary calculation rules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Overtime Rate Multiplier</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={salaryForm.overtime_rate_multiplier}
                    onChange={(e) => setSalaryForm({ ...salaryForm, overtime_rate_multiplier: parseFloat(e.target.value) || 1.5 })}
                  />
                  <p className="text-xs text-muted-foreground">e.g., 1.5 means 1.5x normal rate for overtime</p>
                </div>
                <div className="space-y-2">
                  <Label>Half Day Multiplier</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={salaryForm.half_day_multiplier}
                    onChange={(e) => setSalaryForm({ ...salaryForm, half_day_multiplier: parseFloat(e.target.value) || 0.5 })}
                  />
                  <p className="text-xs text-muted-foreground">e.g., 0.5 means half of daily rate</p>
                </div>
                <div className="space-y-2">
                  <Label>Late Penalty (₹)</Label>
                  <Input
                    type="number"
                    value={salaryForm.late_penalty_amount}
                    onChange={(e) => setSalaryForm({ ...salaryForm, late_penalty_amount: parseFloat(e.target.value) || 0 })}
                  />
                  <p className="text-xs text-muted-foreground">Deduction per late day</p>
                </div>
                <div className="space-y-2">
                  <Label>Absence Penalty (₹)</Label>
                  <Input
                    type="number"
                    value={salaryForm.absence_penalty_amount}
                    onChange={(e) => setSalaryForm({ ...salaryForm, absence_penalty_amount: parseFloat(e.target.value) || 0 })}
                  />
                  <p className="text-xs text-muted-foreground">Deduction per absent day</p>
                </div>
              </div>
              <Button
                onClick={() => updateSalaryConfigMutation.mutate(salaryForm)}
                disabled={updateSalaryConfigMutation.isPending}
                className="gap-2"
              >
                {updateSalaryConfigMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Configuration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
