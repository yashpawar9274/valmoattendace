import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays } from "date-fns";
import { Plus, Check, X, Loader2, Calendar, FileText } from "lucide-react";

export default function Leaves() {
  const { user, userRole } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    leave_type: "sick",
    start_date: "",
    end_date: "",
    reason: "",
  });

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

  // Get leaves based on role
  const { data: leaves, isLoading } = useQuery({
    queryKey: ["leaves", userRole, userStaff?.id],
    queryFn: async () => {
      let query = supabase
        .from("leaves")
        .select("*, staff:staff_id(full_name, employee_id)")
        .order("created_at", { ascending: false });
      
      if (userRole === "staff" && userStaff?.id) {
        query = query.eq("staff_id", userStaff.id);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Apply leave mutation
  const applyLeaveMutation = useMutation({
    mutationFn: async () => {
      if (!userStaff?.id) throw new Error("Staff record not found");
      const { data, error } = await supabase
        .from("leaves")
        .insert({
          staff_id: userStaff.id,
          leave_type: formData.leave_type,
          start_date: formData.start_date,
          end_date: formData.end_date,
          reason: formData.reason,
          status: "pending",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      toast({ title: "Success", description: "Leave application submitted" });
      setIsApplyDialogOpen(false);
      setFormData({ leave_type: "sick", start_date: "", end_date: "", reason: "" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Approve/Reject mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, admin_notes }: { id: string; status: "approved" | "rejected"; admin_notes?: string }) => {
      const { error } = await supabase
        .from("leaves")
        .update({ status, admin_notes, approved_by: user?.id })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      toast({ title: "Success", description: "Leave status updated" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "approved": return "default";
      case "rejected": return "destructive";
      case "pending": return "secondary";
      default: return "outline";
    }
  };

  const pendingLeaves = leaves?.filter(l => l.status === "pending") || [];
  const processedLeaves = leaves?.filter(l => l.status !== "pending") || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("leaves")}</h1>
          <p className="text-muted-foreground">Manage leave applications</p>
        </div>
        
        {/* Apply Leave Button - always visible for staff */}
        {userRole === "staff" && (
          <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" disabled={!userStaff}>
                <Plus className="h-4 w-4" />
                Apply for Leave
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Apply for Leave</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Leave Type <span className="text-destructive">*</span></Label>
                  <Select
                    value={formData.leave_type}
                    onValueChange={(value) => setFormData({ ...formData, leave_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual">Casual Leave</SelectItem>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="earned">Earned Leave</SelectItem>
                      <SelectItem value="emergency">Emergency Leave</SelectItem>
                      <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date <span className="text-destructive">*</span></Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date <span className="text-destructive">*</span></Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={formData.end_date}
                      min={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">
                    Reason for Leave <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Please explain the reason for your leave request in detail..."
                    rows={4}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    A clear reason helps admin review your request quickly.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => applyLeaveMutation.mutate()}
                  disabled={applyLeaveMutation.isPending || !formData.start_date || !formData.end_date || !formData.reason.trim()}
                >
                  {applyLeaveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Submit Application
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      {/* Staff not linked warning */}
      {userRole === "staff" && !userStaff && (
        <Card className="border-warning/50 bg-warning/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <FileText className="h-8 w-8 text-warning" />
              <div>
                <p className="font-medium">Staff Record Not Linked</p>
                <p className="text-sm text-muted-foreground">
                  Your account is not linked to a staff record. Please contact admin to apply for leaves.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {(userRole === "admin" || userRole === "supervisor") ? (
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending" className="gap-2">
              Pending
              {pendingLeaves.length > 0 && (
                <Badge variant="destructive" className="ml-1">{pendingLeaves.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="processed">Processed</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Pending Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingLeaves.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No pending leave requests
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Staff</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Duration</TableHead>
                          <TableHead>Reason</TableHead>
                          {userRole === "admin" && <TableHead>Actions</TableHead>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingLeaves.map((leave: any) => (
                          <TableRow key={leave.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{leave.staff?.full_name}</p>
                                <p className="text-sm text-muted-foreground">{leave.staff?.employee_id}</p>
                              </div>
                            </TableCell>
                            <TableCell className="capitalize">{leave.leave_type}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <p>{format(new Date(leave.start_date), "MMM d")} - {format(new Date(leave.end_date), "MMM d, yyyy")}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1} days
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate">{leave.reason || "-"}</TableCell>
                            {userRole === "admin" && (
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => updateStatusMutation.mutate({ id: leave.id, status: "approved" })}
                                    disabled={updateStatusMutation.isPending}
                                  >
                                    <Check className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => updateStatusMutation.mutate({ id: leave.id, status: "rejected" })}
                                    disabled={updateStatusMutation.isPending}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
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
          </TabsContent>

          <TabsContent value="processed">
            <Card>
              <CardHeader>
                <CardTitle>Leave History</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : processedLeaves.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No processed leave requests
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Staff</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Duration</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {processedLeaves.map((leave: any) => (
                          <TableRow key={leave.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{leave.staff?.full_name}</p>
                                <p className="text-sm text-muted-foreground">{leave.staff?.employee_id}</p>
                              </div>
                            </TableCell>
                            <TableCell className="capitalize">{leave.leave_type}</TableCell>
                            <TableCell>
                              {format(new Date(leave.start_date), "MMM d")} - {format(new Date(leave.end_date), "MMM d")}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(leave.status)}>
                                {leave.status}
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
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>My Leave Applications</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : leaves?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No leave applications yet
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaves?.map((leave: any) => (
                      <TableRow key={leave.id}>
                        <TableCell className="capitalize">{leave.leave_type}</TableCell>
                        <TableCell>
                          {format(new Date(leave.start_date), "MMM d")} - {format(new Date(leave.end_date), "MMM d")}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">{leave.reason || "-"}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(leave.status)}>
                            {leave.status}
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
      )}
    </div>
  );
}
