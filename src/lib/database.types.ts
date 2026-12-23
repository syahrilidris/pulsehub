
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "accounts": {
                  Row: {
                    "archived": boolean,"color": string,"created_at": string,"id": string,"name": string,"opening_balance": number,"type": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"color"?: string,"created_at"?: string,"id"?: string,"name": string,"opening_balance"?: number,"type"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "archived"?: boolean,"color"?: string,"created_at"?: string,"id"?: string,"name"?: string,"opening_balance"?: number,"type"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"analytics_events": {
                  Row: {
                    "created_at": string,"event_name": string,"id": number,"module": string,"properties": NonNullable<Json>,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event_name": string,"id"?: never,"module": string,"properties"?: NonNullable<Json>,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"event_name"?: string,"id"?: never,"module"?: string,"properties"?: NonNullable<Json>,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"budgets": {
                  Row: {
                    "category_id": string,"created_at": string,"id": string,"monthly_limit": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"created_at"?: string,"id"?: string,"monthly_limit": number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "category_id"?: string,"created_at"?: string,"id"?: string,"monthly_limit"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "budgets_category_id_user_id_fkey"
      columns: ["category_id","user_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "color": string,"created_at": string,"icon": string,"id": string,"kind": string,"name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"kind": string,"name": string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"kind"?: string,"name"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"habit_logs": {
                  Row: {
                    "created_at": string,"habit_id": string,"id": string,"logged_date": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"habit_id": string,"id"?: string,"logged_date": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"habit_id"?: string,"id"?: string,"logged_date"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habit_logs_habit_id_user_id_fkey"
      columns: ["habit_id","user_id"]
isOneToOne: false
      referencedRelation: "habits"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"habits": {
                  Row: {
                    "archived": boolean,"color": string,"created_at": string,"icon": string,"id": string,"name": string,"target_per_week": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"name": string,"target_per_week"?: number,"user_id"?: string
                  }
                  Update: {
                    "archived"?: boolean,"color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"name"?: string,"target_per_week"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"currency": string,"demo_seeded_at": string | null,"full_name": string | null,"id": string,"theme": string,"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"currency"?: string,"demo_seeded_at"?: string | null,"full_name"?: string | null,"id": string,"theme"?: string,"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"currency"?: string,"demo_seeded_at"?: string | null,"full_name"?: string | null,"id"?: string,"theme"?: string,"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"savings_goals": {
                  Row: {
                    "color": string,"created_at": string,"current_amount": number,"id": string,"name": string,"target_amount": number,"target_date": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"current_amount"?: number,"id"?: string,"name": string,"target_amount": number,"target_date"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"current_amount"?: number,"id"?: string,"name"?: string,"target_amount"?: number,"target_date"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"transactions": {
                  Row: {
                    "account_id": string,"amount": number,"category_id": string | null,"created_at": string,"description": string,"id": string,"import_key": string | null,"is_transfer": boolean,"kind": string,"occurred_on": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "account_id": string,"amount": number,"category_id"?: string | null,"created_at"?: string,"description"?: string,"id"?: string,"import_key"?: string | null,"is_transfer"?: boolean,"kind": string,"occurred_on"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "account_id"?: string,"amount"?: number,"category_id"?: string | null,"created_at"?: string,"description"?: string,"id"?: string,"import_key"?: string | null,"is_transfer"?: boolean,"kind"?: string,"occurred_on"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_account_id_user_id_fkey"
      columns: ["account_id","user_id"]
isOneToOne: false
      referencedRelation: "account_balances"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "transactions_account_id_user_id_fkey"
      columns: ["account_id","user_id"]
isOneToOne: false
      referencedRelation: "accounts"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "transactions_category_id_user_id_fkey"
      columns: ["category_id","user_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"wellness_checkins": {
                  Row: {
                    "checkin_date": string,"created_at": string,"energy": number,"id": string,"mood": number,"note": string,"sleep_hours": number,"updated_at": string,"user_id": string,"water_ml": number
                  }
                  ComputedFields: never
                  Insert: {
                    "checkin_date": string,"created_at"?: string,"energy": number,"id"?: string,"mood": number,"note"?: string,"sleep_hours": number,"updated_at"?: string,"user_id"?: string,"water_ml"?: number
                  }
                  Update: {
                    "checkin_date"?: string,"created_at"?: string,"energy"?: number,"id"?: string,"mood"?: number,"note"?: string,"sleep_hours"?: number,"updated_at"?: string,"user_id"?: string,"water_ml"?: number
                  }
                  Relationships: [
                    
                  ]
                },"workouts": {
                  Row: {
                    "activity": string,"calories": number | null,"created_at": string,"duration_min": number,"id": string,"intensity": string,"notes": string,"performed_on": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activity": string,"calories"?: number | null,"created_at"?: string,"duration_min": number,"id"?: string,"intensity"?: string,"notes"?: string,"performed_on": string,"user_id"?: string
                  }
                  Update: {
                    "activity"?: string,"calories"?: number | null,"created_at"?: string,"duration_min"?: number,"id"?: string,"intensity"?: string,"notes"?: string,"performed_on"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "account_balances": {
                  Row: {
                    "archived": boolean,"balance": number | null,"color": string,"id": string,"name": string,"opening_balance": number,"transaction_count": number,"type": string,"user_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "budget_progress":
{ Args: Record<PropertyKey, never>; Returns: {
              "budget_id": string,"category_id": string,"category_name": string,"color": string,"monthly_limit": number,"pct": number,"spent": number
            }[]
                           },
"cross_domain_summary":
{ Args: { "p_days"?: number }; Returns: {
              "avg_habit_completion": number,"avg_mood": number,"avg_sleep": number,"avg_spend_high_mood_days": number,"avg_spend_low_mood_days": number,"corr_sleep_habits": number,"corr_sleep_mood": number,"corr_spending_mood": number,"days": number,"savings_rate": number,"total_expense": number,"total_income": number,"total_workout_min": number
            }[]
                           },
"daily_metrics":
{ Args: { "p_days"?: number }; Returns: {
              "day": string,"energy": number,"expense": number,"habit_completion": number,"habits_done": number,"habits_total": number,"income": number,"mood": number,"net": number,"sleep_hours": number,"water_ml": number,"workout_min": number
            }[]
                           },
"habit_streaks":
{ Args: Record<PropertyKey, never>; Returns: {
              "current_streak": number,"done_today": boolean,"habit_id": string,"longest_streak": number
            }[]
                           },
"import_statement":
{ Args: { "p_account_id"?: string,"p_closing_balance"?: number,"p_closing_on"?: string,"p_new_account"?: Json,"p_rows": Json }; Returns: Json
                           },
"monthly_finance_summary":
{ Args: { "p_months"?: number }; Returns: {
              "expense": number,"income": number,"month": string,"net": number,"savings_rate": number
            }[]
                           },
"pulsehub_ensure_profile":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"seed_demo_data":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"set_habit_log":
{ Args: { "p_date"?: string,"p_done": boolean,"p_habit_id": string }; Returns: boolean
                           },
"user_today":
{ Args: Record<PropertyKey, never>; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
