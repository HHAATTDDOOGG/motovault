export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      motorcycles: {
        Row: {
          id: string
          user_id: string
          name: string
          manufacturer: string
          model: string
          year: number
          plate_number: string | null
          current_odo: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          manufacturer: string
          model: string
          year: number
          plate_number?: string | null
          current_odo?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          manufacturer?: string
          model?: string
          year?: number
          plate_number?: string | null
          current_odo?: number
          created_at?: string
        }
      }
      maintenance_types: {
        Row: {
          id: string
          name: string
          category: string
          interval_km: number | null
          interval_months: number | null
          description: string | null
        }
        Insert: {
          id?: string
          name: string
          category: string
          interval_km?: number | null
          interval_months?: number | null
          description?: string | null
        }
        Update: {
          id?: string
          name?: string
          category?: string
          interval_km?: number | null
          interval_months?: number | null
          description?: string | null
        }
      }
      maintenance_logs: {
        Row: {
          id: string
          motorcycle_id: string
          maintenance_type_id: string
          odo: number
          cost: number | null
          notes: string | null
          performed_at: string
        }
        Insert: {
          id?: string
          motorcycle_id: string
          maintenance_type_id: string
          odo: number
          cost?: number | null
          notes?: string | null
          performed_at: string
        }
        Update: {
          id?: string
          motorcycle_id?: string
          maintenance_type_id?: string
          odo?: number
          cost?: number | null
          notes?: string | null
          performed_at?: string
        }
      }
      fuel_logs: {
        Row: {
          id: string
          motorcycle_id: string
          odo: number
          liters: number
          cost: number | null
          created_at: string
        }
        Insert: {
          id?: string
          motorcycle_id: string
          odo: number
          liters: number
          cost?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          motorcycle_id?: string
          odo?: number
          liters?: number
          cost?: number | null
          created_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          motorcycle_id: string
          title: string
          amount: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          motorcycle_id: string
          title: string
          amount: number
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          motorcycle_id?: string
          title?: string
          amount?: number
          notes?: string | null
          created_at?: string
        }
      }
      maintenance_interval_overrides: {
        Row: {
          id: string
          motorcycle_id: string
          maintenance_type_id: string
          interval_km: number | null
          interval_months: number | null
        }
        Insert: {
          id?: string
          motorcycle_id: string
          maintenance_type_id: string
          interval_km?: number | null
          interval_months?: number | null
        }
        Update: {
          id?: string
          motorcycle_id?: string
          maintenance_type_id?: string
          interval_km?: number | null
          interval_months?: number | null
        }
      }
      push_subscriptions: {
        Row: {
          id: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          endpoint?: string
          p256dh?: string
          auth?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
