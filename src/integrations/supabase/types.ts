export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          check_in: string | null
          check_out: string | null
          corrected_by: string | null
          correction_reason: string | null
          created_at: string
          date: string
          id: string
          notes: string | null
          overtime_hours: number | null
          staff_id: string
          status: Database["public"]["Enums"]["attendance_status"]
          total_hours: number | null
          updated_at: string
        }
        Insert: {
          check_in?: string | null
          check_out?: string | null
          corrected_by?: string | null
          correction_reason?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          overtime_hours?: number | null
          staff_id: string
          status?: Database["public"]["Enums"]["attendance_status"]
          total_hours?: number | null
          updated_at?: string
        }
        Update: {
          check_in?: string | null
          check_out?: string | null
          corrected_by?: string | null
          correction_reason?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          overtime_hours?: number | null
          staff_id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          total_hours?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      leaves: {
        Row: {
          admin_notes: string | null
          approved_by: string | null
          created_at: string
          end_date: string
          id: string
          leave_type: string
          reason: string | null
          staff_id: string
          start_date: string
          status: Database["public"]["Enums"]["leave_status"]
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          approved_by?: string | null
          created_at?: string
          end_date: string
          id?: string
          leave_type: string
          reason?: string | null
          staff_id: string
          start_date: string
          status?: Database["public"]["Enums"]["leave_status"]
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          approved_by?: string | null
          created_at?: string
          end_date?: string
          id?: string
          leave_type?: string
          reason?: string | null
          staff_id?: string
          start_date?: string
          status?: Database["public"]["Enums"]["leave_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaves_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          message_hi: string | null
          title: string
          title_hi: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          message_hi?: string | null
          title: string
          title_hi?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          message_hi?: string | null
          title?: string
          title_hi?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          is_approved: boolean | null
          phone: string | null
          preferred_language: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          is_approved?: boolean | null
          phone?: string | null
          preferred_language?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_approved?: boolean | null
          phone?: string | null
          preferred_language?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      route_assignments: {
        Row: {
          assignment_date: string
          created_at: string
          id: string
          route_id: string
          shift_id: string | null
          staff_id: string
        }
        Insert: {
          assignment_date?: string
          created_at?: string
          id?: string
          route_id: string
          shift_id?: string | null
          staff_id: string
        }
        Update: {
          assignment_date?: string
          created_at?: string
          id?: string
          route_id?: string
          shift_id?: string | null
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "route_assignments_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "route_assignments_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "route_assignments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      routes: {
        Row: {
          created_at: string
          distance_km: number | null
          end_location: string
          estimated_time_minutes: number | null
          id: string
          is_active: boolean | null
          name: string
          start_location: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          distance_km?: number | null
          end_location: string
          estimated_time_minutes?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          start_location: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          distance_km?: number | null
          end_location?: string
          estimated_time_minutes?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          start_location?: string
          updated_at?: string
        }
        Relationships: []
      }
      salary_config: {
        Row: {
          absence_penalty_amount: number | null
          created_at: string
          half_day_multiplier: number | null
          id: string
          late_penalty_amount: number | null
          overtime_rate_multiplier: number | null
          updated_at: string
        }
        Insert: {
          absence_penalty_amount?: number | null
          created_at?: string
          half_day_multiplier?: number | null
          id?: string
          late_penalty_amount?: number | null
          overtime_rate_multiplier?: number | null
          updated_at?: string
        }
        Update: {
          absence_penalty_amount?: number | null
          created_at?: string
          half_day_multiplier?: number | null
          id?: string
          late_penalty_amount?: number | null
          overtime_rate_multiplier?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      salary_records: {
        Row: {
          absent_days: number | null
          base_amount: number | null
          created_at: string
          half_days: number | null
          id: string
          late_days: number | null
          month: number
          overtime_amount: number | null
          overtime_hours: number | null
          paid_at: string | null
          penalty_amount: number | null
          present_days: number | null
          staff_id: string
          status: Database["public"]["Enums"]["salary_status"]
          total_amount: number | null
          updated_at: string
          year: number
        }
        Insert: {
          absent_days?: number | null
          base_amount?: number | null
          created_at?: string
          half_days?: number | null
          id?: string
          late_days?: number | null
          month: number
          overtime_amount?: number | null
          overtime_hours?: number | null
          paid_at?: string | null
          penalty_amount?: number | null
          present_days?: number | null
          staff_id: string
          status?: Database["public"]["Enums"]["salary_status"]
          total_amount?: number | null
          updated_at?: string
          year: number
        }
        Update: {
          absent_days?: number | null
          base_amount?: number | null
          created_at?: string
          half_days?: number | null
          id?: string
          late_days?: number | null
          month?: number
          overtime_amount?: number | null
          overtime_hours?: number | null
          paid_at?: string | null
          penalty_amount?: number | null
          present_days?: number | null
          staff_id?: string
          status?: Database["public"]["Enums"]["salary_status"]
          total_amount?: number | null
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "salary_records_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      shifts: {
        Row: {
          created_at: string
          end_time: string
          id: string
          is_active: boolean | null
          late_threshold_minutes: number | null
          name: string
          name_hi: string | null
          start_time: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          is_active?: boolean | null
          late_threshold_minutes?: number | null
          name: string
          name_hi?: string | null
          start_time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          is_active?: boolean | null
          late_threshold_minutes?: number | null
          name?: string
          name_hi?: string | null
          start_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      staff: {
        Row: {
          base_salary: number
          created_at: string
          email: string | null
          employee_id: string
          full_name: string
          id: string
          is_active: boolean | null
          joined_date: string | null
          phone: string | null
          role: Database["public"]["Enums"]["staff_role"]
          salary_type: Database["public"]["Enums"]["salary_type"]
          shift_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          base_salary?: number
          created_at?: string
          email?: string | null
          employee_id: string
          full_name: string
          id?: string
          is_active?: boolean | null
          joined_date?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
          salary_type?: Database["public"]["Enums"]["salary_type"]
          shift_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          base_salary?: number
          created_at?: string
          email?: string | null
          employee_id?: string
          full_name?: string
          id?: string
          is_active?: boolean | null
          joined_date?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
          salary_type?: Database["public"]["Enums"]["salary_type"]
          shift_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_staff_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "supervisor" | "staff"
      attendance_status: "present" | "late" | "half_day" | "absent"
      leave_status: "pending" | "approved" | "rejected"
      salary_status: "pending" | "paid"
      salary_type: "daily" | "monthly"
      staff_role: "driver" | "helper" | "office_staff"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "supervisor", "staff"],
      attendance_status: ["present", "late", "half_day", "absent"],
      leave_status: ["pending", "approved", "rejected"],
      salary_status: ["pending", "paid"],
      salary_type: ["daily", "monthly"],
      staff_role: ["driver", "helper", "office_staff"],
    },
  },
} as const
