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
      clients: {
        Row: {
          address: string | null
          contact_method: string | null
          created_at: string
          email: string | null
          id: string
          marketing_consent: boolean
          name: string
          notes: string | null
          occupation: string | null
          phone_alt: string | null
          phone_primary: string | null
          referred_by: string | null
          source: string | null
          source_detail: string | null
          updated_at: string
          value_rating: string | null
        }
        Insert: {
          address?: string | null
          contact_method?: string | null
          created_at?: string
          email?: string | null
          id?: string
          marketing_consent?: boolean
          name: string
          notes?: string | null
          occupation?: string | null
          phone_alt?: string | null
          phone_primary?: string | null
          referred_by?: string | null
          source?: string | null
          source_detail?: string | null
          updated_at?: string
          value_rating?: string | null
        }
        Update: {
          address?: string | null
          contact_method?: string | null
          created_at?: string
          email?: string | null
          id?: string
          marketing_consent?: boolean
          name?: string
          notes?: string | null
          occupation?: string | null
          phone_alt?: string | null
          phone_primary?: string | null
          referred_by?: string | null
          source?: string | null
          source_detail?: string | null
          updated_at?: string
          value_rating?: string | null
        }
        Relationships: []
      }
      gate_passes: {
        Row: {
          id: string
          issued_at: string
          issued_by: string | null
          job_id: string
          message: string | null
          notes: string | null
          pass_no: string
        }
        Insert: {
          id?: string
          issued_at?: string
          issued_by?: string | null
          job_id: string
          message?: string | null
          notes?: string | null
          pass_no?: string
        }
        Update: {
          id?: string
          issued_at?: string
          issued_by?: string | null
          job_id?: string
          message?: string | null
          notes?: string | null
          pass_no?: string
        }
        Relationships: [
          {
            foreignKeyName: "gate_passes_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_findings: {
        Row: {
          created_at: string
          id: string
          inspection_id: string
          note: string | null
          part: string
          photo_url: string | null
          severity: string | null
          status: string
          subpart: string | null
          system: string
        }
        Insert: {
          created_at?: string
          id?: string
          inspection_id: string
          note?: string | null
          part: string
          photo_url?: string | null
          severity?: string | null
          status?: string
          subpart?: string | null
          system: string
        }
        Update: {
          created_at?: string
          id?: string
          inspection_id?: string
          note?: string | null
          part?: string
          photo_url?: string | null
          severity?: string | null
          status?: string
          subpart?: string | null
          system?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_findings_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      inspections: {
        Row: {
          accessories: string[] | null
          client_id: string | null
          created_at: string
          created_by: string | null
          customer_complaint: string | null
          fuel_level: string | null
          id: string
          job_id: string | null
          job_ref: string
          manual_done: boolean
          mileage_in: number | null
          obd_done: boolean
          plate: string | null
          status: string
          technician_diagnosis: string | null
          updated_at: string
          valuables_declared: string | null
          vehicle: string | null
          vehicle_id: string | null
        }
        Insert: {
          accessories?: string[] | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          customer_complaint?: string | null
          fuel_level?: string | null
          id?: string
          job_id?: string | null
          job_ref: string
          manual_done?: boolean
          mileage_in?: number | null
          obd_done?: boolean
          plate?: string | null
          status?: string
          technician_diagnosis?: string | null
          updated_at?: string
          valuables_declared?: string | null
          vehicle?: string | null
          vehicle_id?: string | null
        }
        Update: {
          accessories?: string[] | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          customer_complaint?: string | null
          fuel_level?: string | null
          id?: string
          job_id?: string | null
          job_ref?: string
          manual_done?: boolean
          mileage_in?: number | null
          obd_done?: boolean
          plate?: string | null
          status?: string
          technician_diagnosis?: string | null
          updated_at?: string
          valuables_declared?: string | null
          vehicle?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inspections_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspections_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspections_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          created_at: string
          description: string
          id: string
          invoice_id: string
          kind: string
          qty: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          kind?: string
          qty?: number
          unit_price?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          kind?: string
          qty?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          amount_paid: number
          client_id: string | null
          created_at: string
          customer_phone: string | null
          date: string
          discount: number
          discount_by: string | null
          doc_type: string
          id: string
          invoice_book_no: string | null
          invoice_no: string | null
          job_id: string | null
          notes: string | null
          parts_source: string | null
          plate: string | null
          service_type: string | null
          status: string
          technicians: string | null
          time_in: string | null
          time_out: string | null
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          amount?: number
          amount_paid?: number
          client_id?: string | null
          created_at?: string
          customer_phone?: string | null
          date?: string
          discount?: number
          discount_by?: string | null
          doc_type?: string
          id?: string
          invoice_book_no?: string | null
          invoice_no?: string | null
          job_id?: string | null
          notes?: string | null
          parts_source?: string | null
          plate?: string | null
          service_type?: string | null
          status?: string
          technicians?: string | null
          time_in?: string | null
          time_out?: string | null
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          amount?: number
          amount_paid?: number
          client_id?: string | null
          created_at?: string
          customer_phone?: string | null
          date?: string
          discount?: number
          discount_by?: string | null
          doc_type?: string
          id?: string
          invoice_book_no?: string | null
          invoice_no?: string | null
          job_id?: string | null
          notes?: string | null
          parts_source?: string | null
          plate?: string | null
          service_type?: string | null
          status?: string
          technicians?: string | null
          time_in?: string | null
          time_out?: string | null
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          client_id: string | null
          closed_at: string | null
          complaint: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          customer_feedback: string | null
          customer_name: string | null
          customer_phone: string | null
          estimate: number
          feedback_rating: number | null
          gate_pass_issued: boolean
          id: string
          job_no: string
          mechanic: string | null
          notes: string | null
          paid_at: string | null
          paint_color_code: string | null
          plate: string
          previous_job_id: string | null
          service_type: string | null
          started_at: string
          status: string
          updated_at: string
          vehicle_id: string | null
          vehicle_label: string | null
        }
        Insert: {
          client_id?: string | null
          closed_at?: string | null
          complaint?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          customer_feedback?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          estimate?: number
          feedback_rating?: number | null
          gate_pass_issued?: boolean
          id?: string
          job_no?: string
          mechanic?: string | null
          notes?: string | null
          paid_at?: string | null
          paint_color_code?: string | null
          plate: string
          previous_job_id?: string | null
          service_type?: string | null
          started_at?: string
          status?: string
          updated_at?: string
          vehicle_id?: string | null
          vehicle_label?: string | null
        }
        Update: {
          client_id?: string | null
          closed_at?: string | null
          complaint?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          customer_feedback?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          estimate?: number
          feedback_rating?: number | null
          gate_pass_issued?: boolean
          id?: string
          job_no?: string
          mechanic?: string | null
          notes?: string | null
          paid_at?: string | null
          paint_color_code?: string | null
          plate?: string
          previous_job_id?: string | null
          service_type?: string | null
          started_at?: string
          status?: string
          updated_at?: string
          vehicle_id?: string | null
          vehicle_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_previous_job_id_fkey"
            columns: ["previous_job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string | null
          created_at: string
          id: string
          is_supplier: boolean
          kind: string
          name: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          is_supplier?: boolean
          kind: string
          name: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          is_supplier?: boolean
          kind?: string
          name?: string
        }
        Relationships: []
      }
      mechanics: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          phone: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      obd_codes: {
        Row: {
          code: string
          id: string
          meaning: string
          scan_id: string
          severity: string
          system: string | null
        }
        Insert: {
          code: string
          id?: string
          meaning: string
          scan_id: string
          severity?: string
          system?: string | null
        }
        Update: {
          code?: string
          id?: string
          meaning?: string
          scan_id?: string
          severity?: string
          system?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "obd_codes_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "obd_scans"
            referencedColumns: ["id"]
          },
        ]
      }
      obd_scans: {
        Row: {
          id: string
          inspection_id: string
          scanned_at: string
          source: string
        }
        Insert: {
          id?: string
          inspection_id: string
          scanned_at?: string
          source?: string
        }
        Update: {
          id?: string
          inspection_id?: string
          scanned_at?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "obd_scans_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      part_stock: {
        Row: {
          id: string
          location_id: string
          part_id: string
          qty: number
          updated_at: string
        }
        Insert: {
          id?: string
          location_id: string
          part_id: string
          qty?: number
          updated_at?: string
        }
        Update: {
          id?: string
          location_id?: string
          part_id?: string
          qty?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "part_stock_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_stock_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
        ]
      }
      parts: {
        Row: {
          category: string | null
          created_at: string
          id: string
          min_stock: number
          name: string
          sku: string
          unit_cost: number
          unit_price: number
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          min_stock?: number
          name: string
          sku: string
          unit_cost?: number
          unit_price?: number
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          min_stock?: number
          name?: string
          sku?: string
          unit_cost?: number
          unit_price?: number
        }
        Relationships: []
      }
      petty_cash_entries: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          date: string
          details: string | null
          id: string
          job_id: string | null
          payee: string | null
          transaction_cost: number
          type: string
        }
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          details?: string | null
          id?: string
          job_id?: string | null
          payee?: string | null
          transaction_cost?: number
          type?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          details?: string | null
          id?: string
          job_id?: string | null
          payee?: string | null
          transaction_cost?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "petty_cash_entries_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
        }
        Relationships: []
      }
      stock_daily: {
        Row: {
          additional: number
          day: string
          id: string
          location_id: string
          opening: number
          part_id: string
          sales: number
        }
        Insert: {
          additional?: number
          day?: string
          id?: string
          location_id: string
          opening?: number
          part_id: string
          sales?: number
        }
        Update: {
          additional?: number
          day?: string
          id?: string
          location_id?: string
          opening?: number
          part_id?: string
          sales?: number
        }
        Relationships: [
          {
            foreignKeyName: "stock_daily_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_daily_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          buy_price: number | null
          created_at: string
          created_by: string | null
          id: string
          job_id: string | null
          location_id: string
          note: string | null
          part_id: string
          qty: number
          reference: string | null
          sell_price: number | null
          type: Database["public"]["Enums"]["movement_type"]
          unit_price: number | null
        }
        Insert: {
          buy_price?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          job_id?: string | null
          location_id: string
          note?: string | null
          part_id: string
          qty: number
          reference?: string | null
          sell_price?: number | null
          type: Database["public"]["Enums"]["movement_type"]
          unit_price?: number | null
        }
        Update: {
          buy_price?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          job_id?: string | null
          location_id?: string
          note?: string | null
          part_id?: string
          qty?: number
          reference?: string | null
          sell_price?: number | null
          type?: Database["public"]["Enums"]["movement_type"]
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
        ]
      }
      super_admin_audit: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
        }
        Relationships: []
      }
      supplier_ledger: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          date: string
          id: string
          job_id: string | null
          note: string | null
          reference: string | null
          supplier_id: string
          type: string
        }
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          job_id?: string | null
          note?: string | null
          reference?: string | null
          supplier_id: string
          type: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          job_id?: string | null
          note?: string | null
          reference?: string | null
          supplier_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_ledger_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_ledger_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          created_at: string
          email: string | null
          id: string
          kind: string
          location: string | null
          name: string
          notes: string | null
          phone: string | null
          purpose: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          kind?: string
          location?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          purpose?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          kind?: string
          location?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          purpose?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tool_assignments: {
        Row: {
          assigned_at: string
          created_by: string | null
          id: string
          job_id: string | null
          mechanic_id: string
          note: string | null
          returned_at: string | null
          tool_id: string
        }
        Insert: {
          assigned_at?: string
          created_by?: string | null
          id?: string
          job_id?: string | null
          mechanic_id: string
          note?: string | null
          returned_at?: string | null
          tool_id: string
        }
        Update: {
          assigned_at?: string
          created_by?: string | null
          id?: string
          job_id?: string | null
          mechanic_id?: string
          note?: string | null
          returned_at?: string | null
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_assignments_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_assignments_mechanic_id_fkey"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_assignments_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "tools"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_checkins: {
        Row: {
          checked_at: string
          checked_by: string | null
          id: string
          mechanic_id: string | null
          notes: string | null
          period: string
          photo_url: string | null
          status: string
          tool_id: string
        }
        Insert: {
          checked_at?: string
          checked_by?: string | null
          id?: string
          mechanic_id?: string | null
          notes?: string | null
          period: string
          photo_url?: string | null
          status?: string
          tool_id: string
        }
        Update: {
          checked_at?: string
          checked_by?: string | null
          id?: string
          mechanic_id?: string | null
          notes?: string | null
          period?: string
          photo_url?: string | null
          status?: string
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_checkins_mechanic_id_fkey"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_checkins_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "tools"
            referencedColumns: ["id"]
          },
        ]
      }
      tools: {
        Row: {
          category: string | null
          code: string
          condition: string
          created_at: string
          id: string
          name: string
          notes: string | null
          photo_url: string | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          code: string
          condition?: string
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          photo_url?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          code?: string
          condition?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          photo_url?: string | null
          updated_at?: string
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
      vehicles: {
        Row: {
          client_id: string | null
          color: string | null
          created_at: string
          engine_no: string | null
          fuel_type: string | null
          id: string
          make: string | null
          mileage: number | null
          model: string | null
          notes: string | null
          plate: string
          transmission: string | null
          updated_at: string
          vin: string | null
          year: number | null
        }
        Insert: {
          client_id?: string | null
          color?: string | null
          created_at?: string
          engine_no?: string | null
          fuel_type?: string | null
          id?: string
          make?: string | null
          mileage?: number | null
          model?: string | null
          notes?: string | null
          plate: string
          transmission?: string | null
          updated_at?: string
          vin?: string | null
          year?: number | null
        }
        Update: {
          client_id?: string | null
          color?: string | null
          created_at?: string
          engine_no?: string | null
          fuel_type?: string | null
          id?: string
          make?: string | null
          mileage?: number | null
          model?: string | null
          notes?: string | null
          plate?: string
          transmission?: string | null
          updated_at?: string
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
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
      next_doc_no: { Args: { _kind: string }; Returns: string }
    }
    Enums: {
      app_role:
        | "admin"
        | "reception"
        | "mechanic"
        | "storekeeper"
        | "super_admin"
        | "gateman"
      movement_type:
        | "restock"
        | "sale"
        | "transfer_out"
        | "transfer_in"
        | "adjustment"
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
      app_role: [
        "admin",
        "reception",
        "mechanic",
        "storekeeper",
        "super_admin",
        "gateman",
      ],
      movement_type: [
        "restock",
        "sale",
        "transfer_out",
        "transfer_in",
        "adjustment",
      ],
    },
  },
} as const
