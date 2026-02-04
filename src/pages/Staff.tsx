import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Edit, UserCheck, UserX, Phone, Mail, Loader2, Link2, Unlink } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type Staff = Tables<"staff">;
type StaffInsert = TablesInsert<"staff">;

export default function Staff() {
  const { userRole } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkingStaff, setLinkingStaff] = useState<Staff | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [formData, setFormData] = useState<Partial<StaffInsert>>({
    full_name: "",
    employee_id: "",
    phone: "",
    email: "",
    role: "driver",
    salary_type: "daily",
    base_salary: 0,
  });

  const { data: staffList, isLoading } = useQuery({
    queryKey: ["staff"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Staff[];
    },
  });

  const { data: shifts } = useQuery({
    queryKey: ["shifts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("shifts").select("*").eq("is_active", true);
      if (error) throw error;
      return data;
    },
  });

  // Get approved users without staff records for linking
  const { data: availableUsers } = useQuery({
    queryKey: ["available-users-for-linking"],
    queryFn: async () => {
      // Get all profiles that are approved
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("is_approved", true);
      
      if (profilesError) throw profilesError;
      
      // Get all staff with user_id linked
      const { data: linkedStaff, error: staffError } = await supabase
        .from("staff")
        .select("user_id")
        .not("user_id", "is", null);
      
      if (staffError) throw staffError;
      
      const linkedUserIds = new Set(linkedStaff?.map(s => s.user_id) || []);
      
      // Filter out users already linked to staff
      return profiles?.filter(p => !linkedUserIds.has(p.id)) || [];
    },
  });

  const addStaffMutation = useMutation({
    mutationFn: async (newStaff: StaffInsert) => {
      const { data, error } = await supabase.from("staff").insert(newStaff).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast({ title: "Success", description: "Staff member added successfully" });
      setIsAddDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateStaffMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Staff> & { id: string }) => {
      const { data, error } = await supabase.from("staff").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast({ title: "Success", description: "Staff member updated successfully" });
      setEditingStaff(null);
      resetForm();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("staff").update({ is_active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast({ title: "Success", description: "Staff status updated" });
    },
  });

  // Link staff to user account
  const linkUserMutation = useMutation({
    mutationFn: async ({ staffId, userId }: { staffId: string; userId: string | null }) => {
      const { error } = await supabase
        .from("staff")
        .update({ user_id: userId })
        .eq("id", staffId);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["available-users-for-linking"] });
      setLinkDialogOpen(false);
      setLinkingStaff(null);
      setSelectedUserId("");
      toast({ 
        title: variables.userId ? "✅ User Linked" : "✅ User Unlinked", 
        description: variables.userId 
          ? "Staff member can now check-in/out from their account" 
          : "Staff member unlinked from user account"
      });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      full_name: "",
      employee_id: "",
      phone: "",
      email: "",
      role: "driver",
      salary_type: "daily",
      base_salary: 0,
    });
  };

  const handleSubmit = () => {
    if (editingStaff) {
      updateStaffMutation.mutate({ id: editingStaff.id, ...formData });
    } else {
      addStaffMutation.mutate(formData as StaffInsert);
    }
  };

  const handleEdit = (staff: Staff) => {
    setEditingStaff(staff);
    setFormData({
      full_name: staff.full_name,
      employee_id: staff.employee_id,
      phone: staff.phone || "",
      email: staff.email || "",
      role: staff.role,
      salary_type: staff.salary_type,
      base_salary: staff.base_salary,
      shift_id: staff.shift_id || undefined,
    });
  };

  const handleLinkClick = (staff: Staff) => {
    setLinkingStaff(staff);
    setSelectedUserId("");
    setLinkDialogOpen(true);
  };

  const filteredStaff = staffList?.filter(
    (s) =>
      s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.employee_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "driver": return "default";
      case "helper": return "secondary";
      case "office_staff": return "outline";
      default: return "default";
    }
  };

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
          <h1 className="text-2xl font-bold">{t("staff")}</h1>
          <p className="text-muted-foreground">Manage your team members</p>
        </div>
        
        {userRole === "admin" && (
          <Dialog open={isAddDialogOpen || !!editingStaff} onOpenChange={(open) => {
            if (!open) {
              setIsAddDialogOpen(false);
              setEditingStaff(null);
              resetForm();
            }
          }}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Staff
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingStaff ? "Edit Staff" : "Add New Staff"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input
                      id="full_name"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employee_id">Employee ID *</Label>
                    <Input
                      id="employee_id"
                      value={formData.employee_id}
                      onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                      placeholder="e.g., EMP001"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="email@example.com"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Role *</Label>
                      <Select
                        value={formData.role}
                        onValueChange={(value) => setFormData({ ...formData, role: value as "driver" | "helper" | "office_staff" })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="driver">Driver</SelectItem>
                          <SelectItem value="helper">Helper</SelectItem>
                          <SelectItem value="office_staff">Office Staff</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Salary Type *</Label>
                      <Select
                        value={formData.salary_type}
                        onValueChange={(value) => setFormData({ ...formData, salary_type: value as "daily" | "monthly" })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="base_salary">Base Salary (₹) *</Label>
                      <Input
                        id="base_salary"
                        type="number"
                        value={formData.base_salary}
                        onChange={(e) => setFormData({ ...formData, base_salary: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Shift</Label>
                      <Select
                        value={formData.shift_id || "none"}
                        onValueChange={(value) => setFormData({ ...formData, shift_id: value === "none" ? undefined : value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select shift" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Shift</SelectItem>
                          {shifts?.map((shift) => (
                            <SelectItem key={shift.id} value={shift.id}>
                              {shift.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); setEditingStaff(null); resetForm(); }}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={addStaffMutation.isPending || updateStaffMutation.isPending}>
                  {(addStaffMutation.isPending || updateStaffMutation.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingStaff ? "Update" : "Add"} Staff
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Link User Dialog */}
      <Dialog open={linkDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setLinkDialogOpen(false);
          setLinkingStaff(null);
          setSelectedUserId("");
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link Staff to User Account</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Link <strong>{linkingStaff?.full_name}</strong> ({linkingStaff?.employee_id}) to a registered user account.
              This will allow them to check-in/out from their dashboard.
            </p>
            
            {linkingStaff?.user_id ? (
              <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-700 dark:text-green-300">
                  ✓ Currently linked to a user account
                </p>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  className="mt-2 gap-1"
                  onClick={() => linkUserMutation.mutate({ staffId: linkingStaff.id, userId: null })}
                  disabled={linkUserMutation.isPending}
                >
                  {linkUserMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlink className="h-4 w-4" />}
                  Unlink User
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Select User</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a user to link..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUsers && availableUsers.length > 0 ? (
                      availableUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.full_name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="none" disabled>
                        No available users to link
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Only approved users who are not already linked to a staff record are shown.
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setLinkDialogOpen(false); setLinkingStaff(null); }}>
              Cancel
            </Button>
            {!linkingStaff?.user_id && (
              <Button 
                onClick={() => linkUserMutation.mutate({ staffId: linkingStaff!.id, userId: selectedUserId })}
                disabled={!selectedUserId || linkUserMutation.isPending}
                className="gap-1"
              >
                {linkUserMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                Link User
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or employee ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Staff List */}
      <Card>
        <CardHeader>
          <CardTitle>Staff Members ({filteredStaff?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredStaff?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No staff members found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead className="hidden sm:table-cell">Contact</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="hidden md:table-cell">Salary</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Account</TableHead>
                    {userRole === "admin" && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStaff?.map((staff) => (
                    <TableRow key={staff.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{staff.full_name}</p>
                          <p className="text-sm text-muted-foreground">{staff.employee_id}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="space-y-1">
                          {staff.phone && (
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="h-3 w-3" />
                              {staff.phone}
                            </div>
                          )}
                          {staff.email && (
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="h-3 w-3" />
                              {staff.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(staff.role)}>
                          {staff.role.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div>
                          <p className="font-medium">₹{staff.base_salary.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground capitalize">{staff.salary_type}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={staff.is_active ? "default" : "secondary"}>
                          {staff.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {staff.user_id ? (
                          <Badge variant="outline" className="gap-1 text-green-600 border-green-300">
                            <Link2 className="h-3 w-3" />
                            Linked
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="gap-1 text-orange-600">
                            <Unlink className="h-3 w-3" />
                            Not Linked
                          </Badge>
                        )}
                      </TableCell>
                      {userRole === "admin" && (
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(staff)}
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleLinkClick(staff)}
                              title="Link User"
                            >
                              <Link2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleActiveMutation.mutate({ id: staff.id, is_active: !staff.is_active })}
                              title={staff.is_active ? "Deactivate" : "Activate"}
                            >
                              {staff.is_active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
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
    </div>
  );
}
