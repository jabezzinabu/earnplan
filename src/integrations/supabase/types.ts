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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      comp_plans: {
        Row: {
          annual_quota: number
          base_salary: number
          commission_model: string
          created_at: string
          id: string
          ote: number
          simple_rate: number
          tiers: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          annual_quota: number
          base_salary: number
          commission_model?: string
          created_at?: string
          id?: string
          ote: number
          simple_rate?: number
          tiers?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          annual_quota?: number
          base_salary?: number
          commission_model?: string
          created_at?: string
          id?: string
          ote?: number
          simple_rate?: number
          tiers?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      income_goals: {
        Row: {
          created_at: string
          id: string
          target_amount: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          target_amount: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          target_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      offer_analyses: {
        Row: {
          acv: number
          annual_quota: number
          base_salary: number
          commission_model: string
          company_name: string
          created_at: string
          id: string
          industry: string
          meeting_to_opp_rate: number
          ote: number
          role_title: string
          sales_motion: string
          score_snapshot: Json
          segment: string
          user_id: string
          win_rate: number
        }
        Insert: {
          acv?: number
          annual_quota: number
          base_salary: number
          commission_model?: string
          company_name?: string
          created_at?: string
          id?: string
          industry?: string
          meeting_to_opp_rate?: number
          ote: number
          role_title?: string
          sales_motion?: string
          score_snapshot?: Json
          segment?: string
          user_id: string
          win_rate?: number
        }
        Update: {
          acv?: number
          annual_quota?: number
          base_salary?: number
          commission_model?: string
          company_name?: string
          created_at?: string
          id?: string
          industry?: string
          meeting_to_opp_rate?: number
          ote?: number
          role_title?: string
          sales_motion?: string
          score_snapshot?: Json
          segment?: string
          user_id?: string
          win_rate?: number
        }
        Relationships: []
      }
      performance_data: {
        Row: {
          created_at: string
          id: string
          meetings_held: number
          opps_closed_won: number
          opps_created: number
          revenue_closed: number
          source: string
          user_id: string
          week_start: string
        }
        Insert: {
          created_at?: string
          id?: string
          meetings_held?: number
          opps_closed_won?: number
          opps_created?: number
          revenue_closed?: number
          source?: string
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          meetings_held?: number
          opps_closed_won?: number
          opps_created?: number
          revenue_closed?: number
          source?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          digest_timezone: string
          display_name: string | null
          email: string | null
          id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          tier: string
          tier_expires_at: string | null
          updated_at: string
          user_id: string
          weekly_digest_enabled: boolean
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          digest_timezone?: string
          display_name?: string | null
          email?: string | null
          id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          tier_expires_at?: string | null
          updated_at?: string
          user_id: string
          weekly_digest_enabled?: boolean
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          digest_timezone?: string
          display_name?: string | null
          email?: string | null
          id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          tier_expires_at?: string | null
          updated_at?: string
          user_id?: string
          weekly_digest_enabled?: boolean
        }
        Relationships: []
      }
      sales_assumptions: {
        Row: {
          acv: number
          coverage_multiple: number
          created_at: string
          id: string
          industry: string
          meeting_to_opp_rate: number
          sales_cycle_days: number
          sales_motion: string
          segment: string
          updated_at: string
          user_id: string
          win_rate: number
          working_days_per_week: number
          working_weeks_per_year: number
        }
        Insert: {
          acv: number
          coverage_multiple?: number
          created_at?: string
          id?: string
          industry?: string
          meeting_to_opp_rate: number
          sales_cycle_days?: number
          sales_motion?: string
          segment?: string
          updated_at?: string
          user_id: string
          win_rate: number
          working_days_per_week?: number
          working_weeks_per_year?: number
        }
        Update: {
          acv?: number
          coverage_multiple?: number
          created_at?: string
          id?: string
          industry?: string
          meeting_to_opp_rate?: number
          sales_cycle_days?: number
          sales_motion?: string
          segment?: string
          updated_at?: string
          user_id?: string
          win_rate?: number
          working_days_per_week?: number
          working_weeks_per_year?: number
        }
        Relationships: []
      }
      scenarios: {
        Row: {
          assumptions_snapshot: Json
          created_at: string
          id: string
          name: string
          projected_income: number | null
          user_id: string
        }
        Insert: {
          assumptions_snapshot?: Json
          created_at?: string
          id?: string
          name: string
          projected_income?: number | null
          user_id: string
        }
        Update: {
          assumptions_snapshot?: Json
          created_at?: string
          id?: string
          name?: string
          projected_income?: number | null
          user_id?: string
        }
        Relationships: []
      }
      shared_plans: {
        Row: {
          created_at: string
          id: string
          plan_snapshot: Json
          share_token: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          plan_snapshot: Json
          share_token?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          plan_snapshot?: Json
          share_token?: string
          user_id?: string
        }
        Relationships: []
      }
      shared_scores: {
        Row: {
          created_at: string
          id: string
          label: string
          score: number
          sub_scores: Json
          summary_bullets: Json
        }
        Insert: {
          created_at?: string
          id?: string
          label: string
          score: number
          sub_scores?: Json
          summary_bullets?: Json
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          score?: number
          sub_scores?: Json
          summary_bullets?: Json
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          id: string
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          id: string
          manager_id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          manager_id: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          manager_id?: string
          name?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          created_at: string | null
          email: string
          id: string
          plan_interest: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          plan_interest?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          plan_interest?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "rep" | "manager"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["rep", "manager"],
    },
  },
} as const
