
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "budgets": {
                  Row: {
                    "member_id": string,"private_max": number | null,"proposal_response": Database["public"]['Enums']["budget_response"] | null,"revealed": boolean,"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "member_id": string,"private_max"?: number | null,"proposal_response"?: Database["public"]['Enums']["budget_response"] | null,"revealed"?: boolean,"trip_id": string
                  }
                  Update: {
                    "member_id"?: string,"private_max"?: number | null,"proposal_response"?: Database["public"]['Enums']["budget_response"] | null,"revealed"?: boolean,"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "budgets_trip_id_member_id_fkey"
      columns: ["trip_id","member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                },"cities": {
                  Row: {
                    "added_by": string,"id": string,"lat": number,"lng": number,"name": string,"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "added_by": string,"id"?: string,"lat": number,"lng": number,"name": string,"trip_id": string
                  }
                  Update: {
                    "added_by"?: string,"id"?: string,"lat"?: number,"lng"?: number,"name"?: string,"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cities_trip_id_added_by_fkey"
      columns: ["trip_id","added_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "cities_trip_id_fkey"
      columns: ["trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["id"]
    }
                  ]
                },"day_stops": {
                  Row: {
                    "day_id": string,"id": string,"pin_id": string,"position": number,"travel": Database["public"]['Enums']["travel_mode"],"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day_id": string,"id"?: string,"pin_id": string,"position": number,"travel"?: Database["public"]['Enums']["travel_mode"],"trip_id": string
                  }
                  Update: {
                    "day_id"?: string,"id"?: string,"pin_id"?: string,"position"?: number,"travel"?: Database["public"]['Enums']["travel_mode"],"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "day_stops_trip_id_day_id_fkey"
      columns: ["trip_id","day_id"]
isOneToOne: false
      referencedRelation: "days"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "day_stops_trip_id_pin_id_fkey"
      columns: ["trip_id","pin_id"]
isOneToOne: false
      referencedRelation: "pins"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                },"days": {
                  Row: {
                    "id": string,"position": number,"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"position": number,"trip_id": string
                  }
                  Update: {
                    "id"?: string,"position"?: number,"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "days_trip_id_fkey"
      columns: ["trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["id"]
    }
                  ]
                },"members": {
                  Row: {
                    "avatar": string,"created_at": string,"id": string,"name": string,"role": Database["public"]['Enums']["member_role"],"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar": string,"created_at"?: string,"id"?: string,"name": string,"role"?: Database["public"]['Enums']["member_role"],"trip_id": string
                  }
                  Update: {
                    "avatar"?: string,"created_at"?: string,"id"?: string,"name"?: string,"role"?: Database["public"]['Enums']["member_role"],"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "members_trip_id_fkey"
      columns: ["trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["id"]
    }
                  ]
                },"pin_comments": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"member_id": string,"pin_id": string,"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"member_id": string,"pin_id": string,"trip_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"member_id"?: string,"pin_id"?: string,"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pin_comments_trip_id_member_id_fkey"
      columns: ["trip_id","member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "pin_comments_trip_id_pin_id_fkey"
      columns: ["trip_id","pin_id"]
isOneToOne: false
      referencedRelation: "pins"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                },"pin_photos": {
                  Row: {
                    "created_at": string,"data": string,"id": string,"pin_id": string,"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data": string,"id"?: string,"pin_id": string,"trip_id": string
                  }
                  Update: {
                    "created_at"?: string,"data"?: string,"id"?: string,"pin_id"?: string,"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pin_photos_trip_id_pin_id_fkey"
      columns: ["trip_id","pin_id"]
isOneToOne: false
      referencedRelation: "pins"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                },"pins": {
                  Row: {
                    "category": Database["public"]['Enums']["pin_category"],"city_id": string,"created_at": string,"id": string,"lat": number,"lng": number,"member_id": string,"name": string,"note": string | null,"photo_count": number,"price": number | null,"splurge": boolean,"trip_id": string,"type": Database["public"]['Enums']["pin_type"],"wiki_about": string | null,"wiki_checked": boolean,"wiki_credit": string | null,"wiki_file": string | null,"wiki_title": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category": Database["public"]['Enums']["pin_category"],"city_id": string,"created_at"?: string,"id"?: string,"lat": number,"lng": number,"member_id": string,"name": string,"note"?: string | null,"photo_count"?: number,"price"?: number | null,"splurge"?: boolean,"trip_id": string,"type": Database["public"]['Enums']["pin_type"],"wiki_about"?: string | null,"wiki_checked"?: boolean,"wiki_credit"?: string | null,"wiki_file"?: string | null,"wiki_title"?: string | null
                  }
                  Update: {
                    "category"?: Database["public"]['Enums']["pin_category"],"city_id"?: string,"created_at"?: string,"id"?: string,"lat"?: number,"lng"?: number,"member_id"?: string,"name"?: string,"note"?: string | null,"photo_count"?: number,"price"?: number | null,"splurge"?: boolean,"trip_id"?: string,"type"?: Database["public"]['Enums']["pin_type"],"wiki_about"?: string | null,"wiki_checked"?: boolean,"wiki_credit"?: string | null,"wiki_file"?: string | null,"wiki_title"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "pins_trip_id_city_id_fkey"
      columns: ["trip_id","city_id"]
isOneToOne: false
      referencedRelation: "cities"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "pins_trip_id_fkey"
      columns: ["trip_id"]
isOneToOne: false
      referencedRelation: "trips"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pins_trip_id_member_id_fkey"
      columns: ["trip_id","member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                },"plan_proposals": {
                  Row: {
                    "created_at": string,"day_id": string | null,"decided_by": string | null,"id": string,"kind": Database["public"]['Enums']["proposal_kind"],"member_id": string,"pin_id": string,"position": number | null,"status": Database["public"]['Enums']["proposal_status"],"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day_id"?: string | null,"decided_by"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["proposal_kind"],"member_id": string,"pin_id": string,"position"?: number | null,"status"?: Database["public"]['Enums']["proposal_status"],"trip_id": string
                  }
                  Update: {
                    "created_at"?: string,"day_id"?: string | null,"decided_by"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["proposal_kind"],"member_id"?: string,"pin_id"?: string,"position"?: number | null,"status"?: Database["public"]['Enums']["proposal_status"],"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plan_proposals_trip_id_day_id_fkey"
      columns: ["trip_id","day_id"]
isOneToOne: false
      referencedRelation: "days"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "plan_proposals_trip_id_decided_by_fkey"
      columns: ["trip_id","decided_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "plan_proposals_trip_id_member_id_fkey"
      columns: ["trip_id","member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "plan_proposals_trip_id_pin_id_fkey"
      columns: ["trip_id","pin_id"]
isOneToOne: false
      referencedRelation: "pins"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                },"trips": {
                  Row: {
                    "budget_mode": Database["public"]['Enums']["budget_mode"],"budgets_on": boolean,"code": string,"country_code": string,"created_at": string,"currency": string,"dates_locked": boolean,"end_date": string | null,"id": string,"joining_locked": boolean,"name": string,"proposed_max": number | null,"proposed_min": number | null,"start_date": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "budget_mode"?: Database["public"]['Enums']["budget_mode"],"budgets_on"?: boolean,"code"?: string,"country_code": string,"created_at"?: string,"currency"?: string,"dates_locked"?: boolean,"end_date"?: string | null,"id"?: string,"joining_locked"?: boolean,"name": string,"proposed_max"?: number | null,"proposed_min"?: number | null,"start_date"?: string | null
                  }
                  Update: {
                    "budget_mode"?: Database["public"]['Enums']["budget_mode"],"budgets_on"?: boolean,"code"?: string,"country_code"?: string,"created_at"?: string,"currency"?: string,"dates_locked"?: boolean,"end_date"?: string | null,"id"?: string,"joining_locked"?: boolean,"name"?: string,"proposed_max"?: number | null,"proposed_min"?: number | null,"start_date"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"votes": {
                  Row: {
                    "member_id": string,"pin_id": string,"trip_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "member_id": string,"pin_id": string,"trip_id": string
                  }
                  Update: {
                    "member_id"?: string,"pin_id"?: string,"trip_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "votes_trip_id_member_id_fkey"
      columns: ["trip_id","member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["trip_id","id"]
    },{
      foreignKeyName: "votes_trip_id_pin_id_fkey"
      columns: ["trip_id","pin_id"]
isOneToOne: false
      referencedRelation: "pins"
      referencedColumns: ["trip_id","id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "budget_status":
{ Args: { "trip": string }; Returns: Json
                           },
"create_trip":
{ Args: { "budgets"?: boolean,"country": string,"ends"?: string,"member_avatar": string,"member_name": string,"pin": string,"starts"?: string,"trip_currency": string,"trip_name": string }; Returns: string
                           },
"decide_proposal":
{ Args: { "approve": boolean,"proposal": string }; Returns: undefined
                           },
"join_trip":
{ Args: { "member_avatar": string,"member_name": string,"pin": string,"trip_code": string }; Returns: string
                           },
"promote_member":
{ Args: { "member": string }; Returns: undefined
                           },
"rejoin_trip":
{ Args: { "member": string,"new_pin"?: string,"secret": string,"trip_code": string }; Returns: Json
                           },
"replace_plan":
{ Args: { "plan": Json,"trip": string }; Returns: undefined
                           },
"reset_pin":
{ Args: { "member": string }; Returns: string
                           },
"revealed_budgets":
{ Args: { "trip": string }; Returns: {
              "member_id": string,"private_max": number
            }[]
                           },
"trip_preview":
{ Args: { "trip_code": string }; Returns: Json
                           }
          }
          Enums: {
            "budget_mode": "private_max"|"organizer_proposes"|"core_plus_extras","budget_response": "works_for_me"|"too_high","member_role": "roamer"|"organizer","pin_category": "see"|"eat"|"shop","pin_type": "want"|"wouldnt_mind"|"personal","proposal_kind": "add"|"move"|"remove","proposal_status": "pending"|"approved"|"declined","travel_mode": "car"|"foot"|"bike"|"transit"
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
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "budget_mode": ["private_max", "organizer_proposes", "core_plus_extras"],"budget_response": ["works_for_me", "too_high"],"member_role": ["roamer", "organizer"],"pin_category": ["see", "eat", "shop"],"pin_type": ["want", "wouldnt_mind", "personal"],"proposal_kind": ["add", "move", "remove"],"proposal_status": ["pending", "approved", "declined"],"travel_mode": ["car", "foot", "bike", "transit"]
          }
        }
} as const
