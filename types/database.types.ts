// Database types for supabase-js, written to match docs/database/schema.sql.
// Regenerate with `npx supabase gen types typescript --project-id <id> > types/database.types.ts`
// once the project is linked; keep the enum aliases at the bottom.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type Enums_ = {
  user_role: 'RESIDENT' | 'SKILLED_WORKER' | 'ADMINISTRATOR'
  account_status: 'ACTIVE' | 'DEACTIVATED' | 'SUSPENDED'
  verification_status: 'PENDING' | 'APPROVED' | 'REJECTED'
  trade_category:
    | 'PLUMBING_WATERWORKS'
    | 'ELECTRICAL_APPLIANCE_REPAIR'
    | 'CARPENTRY_MASONRY'
    | 'HOUSEHOLD_UTILITY_HELP'
    | 'MOTORCYCLE_BIKE_REPAIR'
  booking_status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'COMPLETED'
  report_status: 'OPEN' | 'DISMISSED' | 'RESOLVED'
  report_target: 'PROFILE' | 'REVIEW' | 'BOOKING'
  document_type: 'GOVERNMENT_ID' | 'BARANGAY_CLEARANCE'
}

export type Database = {
  __InternalSupabase: { PostgrestVersion: '12' }
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string
          full_name: string
          email: string
          contact_number: string
          purok_zone: string
          role: Enums_['user_role']
          account_status: Enums_['account_status']
          created_at: string
          updated_at: string
        }
        Insert: never
        Update: {
          full_name?: string
          contact_number?: string
          purok_zone?: string
          role?: Enums_['user_role']
          account_status?: Enums_['account_status']
        }
        Relationships: []
      }
      skilled_workers: {
        Row: {
          worker_id: string
          trade_category: Enums_['trade_category'] | null
          sub_services: string[]
          service_rates: string
          bio: string
          verification_status: Enums_['verification_status']
          verification_remarks: string | null
          reviewed_by: string | null
          reviewed_at: string | null
          submitted_at: string | null
          reliability_score: number
          completed_jobs: number
        }
        Insert: never
        Update: {
          trade_category?: Enums_['trade_category'] | null
          sub_services?: string[]
          service_rates?: string
          bio?: string
          verification_status?: Enums_['verification_status']
          verification_remarks?: string | null
        }
        Relationships: [
          { foreignKeyName: 'skilled_workers_worker_id_fkey'; columns: ['worker_id']; isOneToOne: true; referencedRelation: 'profiles'; referencedColumns: ['user_id'] },
          { foreignKeyName: 'skilled_workers_reviewed_by_fkey'; columns: ['reviewed_by']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['user_id'] },
        ]
      }
      administrators: {
        Row: { admin_id: string; is_head_admin: boolean; provisioned_by: string | null }
        Insert: never
        Update: never
        Relationships: []
      }
      verification_documents: {
        Row: {
          document_id: string
          worker_id: string
          document_type: Enums_['document_type']
          file_path: string
          consent_at: string
          uploaded_at: string
        }
        Insert: {
          worker_id: string
          document_type: Enums_['document_type']
          file_path: string
          consent_at: string
          uploaded_at?: string
        }
        Update: { file_path?: string; consent_at?: string; uploaded_at?: string }
        Relationships: []
      }
      portfolio_photos: {
        Row: { photo_id: string; worker_id: string; file_path: string; uploaded_at: string }
        Insert: { worker_id: string; file_path: string }
        Update: never
        Relationships: []
      }
      bookings: {
        Row: {
          booking_id: string
          resident_id: string
          worker_id: string
          service_description: string
          preferred_schedule: string
          status: Enums_['booking_status']
          worker_marked_done: boolean
          worker_marked_done_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          resident_id: string
          worker_id: string
          service_description: string
          preferred_schedule: string
        }
        Update: { status?: Enums_['booking_status']; worker_marked_done?: boolean }
        Relationships: [
          { foreignKeyName: 'bookings_resident_id_fkey'; columns: ['resident_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['user_id'] },
          { foreignKeyName: 'bookings_worker_id_fkey'; columns: ['worker_id']; isOneToOne: false; referencedRelation: 'skilled_workers'; referencedColumns: ['worker_id'] },
        ]
      }
      ratings: {
        Row: { rating_id: string; booking_id: string; worker_id: string; stars: number; comment: string; created_at: string }
        Insert: { booking_id: string; stars: number; comment?: string }
        Update: never
        Relationships: [
          { foreignKeyName: 'ratings_booking_id_fkey'; columns: ['booking_id']; isOneToOne: true; referencedRelation: 'bookings'; referencedColumns: ['booking_id'] },
        ]
      }
      reports: {
        Row: {
          report_id: string
          reporter_id: string
          target_type: Enums_['report_target']
          target_id: string
          reason: string
          status: Enums_['report_status']
          resolved_by: string | null
          resolution: string | null
          created_at: string
          resolved_at: string | null
        }
        Insert: { reporter_id: string; target_type: Enums_['report_target']; target_id: string; reason: string }
        Update: { status?: Enums_['report_status']; resolution?: string | null }
        Relationships: [
          { foreignKeyName: 'reports_reporter_id_fkey'; columns: ['reporter_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['user_id'] },
        ]
      }
      audit_logs: {
        Row: {
          log_id: number
          actor_id: string | null
          action: string
          target_table: string
          target_id: string | null
          details: Json
          performed_at: string
        }
        Insert: never
        Update: never
        Relationships: [
          { foreignKeyName: 'audit_logs_actor_id_fkey'; columns: ['actor_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['user_id'] },
        ]
      }
    }
    Views: {
      worker_directory: {
        Row: {
          worker_id: string
          full_name: string
          purok_zone: string
          trade_category: Enums_['trade_category'] | null
          sub_services: string[]
          service_rates: string
          bio: string
          reliability_score: number
          completed_jobs: number
          services_text: string
        }
        Relationships: []
      }
    }
    Functions: {
      dashboard_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      report_subject: { Args: { p_report: string }; Returns: string | null }
    }
    Enums: Enums_
    CompositeTypes: { [_ in never]: never }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type DbEnum<T extends keyof Enums_> = Enums_[T]
