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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, MapPin, Clock, Ruler, Edit, Trash2, Loader2 } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type Route = Tables<"routes">;
type RouteInsert = TablesInsert<"routes">;

export default function Routes() {
  const { userRole } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [formData, setFormData] = useState<Partial<RouteInsert>>({
    name: "",
    start_location: "",
    end_location: "",
    distance_km: undefined,
    estimated_time_minutes: undefined,
  });

  const { data: routes, isLoading } = useQuery({
    queryKey: ["routes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("routes")
        .select("*")
        .order("name");
      if (error) throw error;
      return data as Route[];
    },
  });

  const addRouteMutation = useMutation({
    mutationFn: async (newRoute: RouteInsert) => {
      const { data, error } = await supabase.from("routes").insert(newRoute).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routes"] });
      toast({ title: "Success", description: "Route added successfully" });
      closeDialog();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateRouteMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Route> & { id: string }) => {
      const { data, error } = await supabase.from("routes").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routes"] });
      toast({ title: "Success", description: "Route updated successfully" });
      closeDialog();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteRouteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("routes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routes"] });
      toast({ title: "Success", description: "Route deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingRoute(null);
    setFormData({
      name: "",
      start_location: "",
      end_location: "",
      distance_km: undefined,
      estimated_time_minutes: undefined,
    });
  };

  const handleEdit = (route: Route) => {
    setEditingRoute(route);
    setFormData({
      name: route.name,
      start_location: route.start_location,
      end_location: route.end_location,
      distance_km: route.distance_km ?? undefined,
      estimated_time_minutes: route.estimated_time_minutes ?? undefined,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingRoute) {
      updateRouteMutation.mutate({ id: editingRoute.id, ...formData });
    } else {
      addRouteMutation.mutate(formData as RouteInsert);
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
          <h1 className="text-2xl font-bold">{t("routes")}</h1>
          <p className="text-muted-foreground">Manage transport routes</p>
        </div>
        
        {userRole === "admin" && (
          <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) closeDialog(); else setIsDialogOpen(true); }}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Route
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingRoute ? "Edit Route" : "Add New Route"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Route Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Route A - City Center"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_location">Start Location *</Label>
                    <Input
                      id="start_location"
                      value={formData.start_location}
                      onChange={(e) => setFormData({ ...formData, start_location: e.target.value })}
                      placeholder="Starting point"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_location">End Location *</Label>
                    <Input
                      id="end_location"
                      value={formData.end_location}
                      onChange={(e) => setFormData({ ...formData, end_location: e.target.value })}
                      placeholder="Destination"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="distance_km">Distance (km)</Label>
                    <Input
                      id="distance_km"
                      type="number"
                      value={formData.distance_km || ""}
                      onChange={(e) => setFormData({ ...formData, distance_km: parseFloat(e.target.value) || undefined })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estimated_time">Est. Time (minutes)</Label>
                    <Input
                      id="estimated_time"
                      type="number"
                      value={formData.estimated_time_minutes || ""}
                      onChange={(e) => setFormData({ ...formData, estimated_time_minutes: parseInt(e.target.value) || undefined })}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={closeDialog}>Cancel</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={addRouteMutation.isPending || updateRouteMutation.isPending || !formData.name || !formData.start_location || !formData.end_location}
                >
                  {(addRouteMutation.isPending || updateRouteMutation.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingRoute ? "Update" : "Add"} Route
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Routes Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : routes?.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8 text-muted-foreground">
            No routes configured yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {routes?.map((route) => (
            <Card key={route.id} className={!route.is_active ? "opacity-60" : ""}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{route.name}</CardTitle>
                    <Badge variant={route.is_active ? "default" : "secondary"} className="mt-1">
                      {route.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  {userRole === "admin" && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(route)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteRouteMutation.mutate(route.id)}
                        disabled={deleteRouteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-green-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Start</p>
                    <p className="text-sm text-muted-foreground">{route.start_location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">End</p>
                    <p className="text-sm text-muted-foreground">{route.end_location}</p>
                  </div>
                </div>
                <div className="flex gap-4 pt-2 border-t">
                  {route.distance_km && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Ruler className="h-4 w-4" />
                      {route.distance_km} km
                    </div>
                  )}
                  {route.estimated_time_minutes && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {route.estimated_time_minutes} min
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
