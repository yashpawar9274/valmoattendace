import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Clock, LogIn, LogOut, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

type Attendance = Tables<"attendance">;
type Staff = Tables<"staff">;

interface CheckInOutCardProps {
  userStaff: Staff | null;
  todayAttendance: Attendance | null;
  loadingAttendance: boolean;
}

export function CheckInOutCard({ userStaff, todayAttendance, loadingAttendance }: CheckInOutCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: async () => {
      if (!userStaff?.id) throw new Error("Staff record not found. Please contact admin to link your account.");
      const now = new Date();
      const { data, error } = await supabase
        .from("attendance")
        .insert({
          staff_id: userStaff.id,
          date: today,
          check_in: now.toISOString(),
          status: "present",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["today-attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast({ title: "✅ Checked In!", description: `Time: ${format(new Date(), "hh:mm a")}` });
    },
    onError: (error) => {
      toast({ title: "Check-in Failed", description: error.message, variant: "destructive" });
    },
  });

  // Check-out mutation
  const checkOutMutation = useMutation({
    mutationFn: async () => {
      if (!todayAttendance?.id) throw new Error("No check-in record found");
      const now = new Date();
      const checkIn = new Date(todayAttendance.check_in!);
      const totalHours = (now.getTime() - checkIn.getTime()) / (1000 * 60 * 60);

      const { data, error } = await supabase
        .from("attendance")
        .update({
          check_out: now.toISOString(),
          total_hours: parseFloat(totalHours.toFixed(2)),
        })
        .eq("id", todayAttendance.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["today-attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast({ title: "✅ Checked Out!", description: `Time: ${format(new Date(), "hh:mm a")}` });
    },
    onError: (error) => {
      toast({ title: "Check-out Failed", description: error.message, variant: "destructive" });
    },
  });

  // Not linked to staff record
  if (!userStaff) {
    return (
      <Card className="border-warning/50 bg-warning/5">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <AlertCircle className="h-8 w-8 text-warning" />
            <div>
              <p className="font-medium">Staff Record Not Linked</p>
              <p className="text-sm text-muted-foreground">
                Your account is not linked to a staff record. Please contact admin to link your account for attendance.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
      <CardContent className="pt-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-sm text-muted-foreground">Today's Status</p>
              <p className="text-lg font-semibold">
                {loadingAttendance ? (
                  <Loader2 className="h-4 w-4 animate-spin inline" />
                ) : todayAttendance?.check_in ? (
                  `Checked in at ${format(new Date(todayAttendance.check_in), "hh:mm a")}`
                ) : (
                  "Not checked in yet"
                )}
              </p>
              {todayAttendance?.check_out && (
                <p className="text-sm text-muted-foreground">
                  Checked out at {format(new Date(todayAttendance.check_out), "hh:mm a")}
                  {todayAttendance.total_hours && ` • ${todayAttendance.total_hours.toFixed(1)}h`}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {!todayAttendance?.check_in ? (
              <Button
                size="lg"
                onClick={() => checkInMutation.mutate()}
                disabled={checkInMutation.isPending || loadingAttendance}
                className="gap-2"
              >
                {checkInMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                Check In
              </Button>
            ) : !todayAttendance?.check_out ? (
              <Button
                size="lg"
                variant="outline"
                onClick={() => checkOutMutation.mutate()}
                disabled={checkOutMutation.isPending}
                className="gap-2"
              >
                {checkOutMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                Check Out
              </Button>
            ) : (
              <Badge variant="secondary" className="text-base py-2 px-4">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Day Complete
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
