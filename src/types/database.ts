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
      products: {
        Row: {
          id: string
          product_code: string
          product_name: string
          unit: string
          qty: number
          min_qty: number
          max_qty: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_code: string
          product_name: string
          unit?: string
          qty?: number
          min_qty?: number
          max_qty?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_code?: string
          product_name?: string
          unit?: string
          qty?: number
          min_qty?: number
          max_qty?: number
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          id: string
          product_id: string | null
          user_id: string | null
          type: string
          quantity: number
          balance_after: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id?: string | null
          user_id?: string | null
          type: string
          quantity: number
          balance_after?: number
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string | null
          user_id?: string | null
          type?: string
          quantity?: number
          balance_after?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'transactions_product_id_fkey'
            columns: ['product_id']
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'transactions_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          full_name?: string | null
          email?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'profiles_id_fkey'
            columns: ['id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      process_transaction: {
        Args: {
          p_product_id: string
          p_user_id: string
          p_type: string
          p_quantity: number
        }
        Returns: {
          out_id: string
          out_product_id: string
          out_user_id: string
          out_type: string
          out_quantity: number
          out_balance_after: number
          out_created_at: string
        }[]
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Product = Database['public']['Tables']['products']['Row']
export type ProductInsert = Database['public']['Tables']['products']['Insert']
export type ProductUpdate = Database['public']['Tables']['products']['Update']
export type Transaction = Database['public']['Tables']['transactions']['Row']
export type TransactionInsert = Database['public']['Tables']['transactions']['Insert']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type TransactionType = 'RECEIVE' | 'ISSUE'
export type UserRole = 'admin' | 'staff'
export type ProductUnit = 'pcs' | 'rolls' | 'sheets' | 'meters' | 'kg' | 'liters' | 'boxes'
