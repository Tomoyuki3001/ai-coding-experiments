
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
            "blocks": {
                  Row: {
                    "blocked_id": string,"blocker_id": string,"created_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "blocked_id": string,"blocker_id": string,"created_at"?: string
                  }
                  Update: {
                    "blocked_id"?: string,"blocker_id"?: string,"created_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blocks_blocked_id_fkey"
      columns: ["blocked_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blocks_blocker_id_fkey"
      columns: ["blocker_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"conversations": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"last_message_at": string,"player_id": string,"recruiter_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"id"?: string,"last_message_at"?: string,"player_id": string,"recruiter_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"last_message_at"?: string,"player_id"?: string,"recruiter_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "conversations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_recruiter_id_fkey"
      columns: ["recruiter_id"]
isOneToOne: false
      referencedRelation: "recruiter_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"mail_outbox": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"subject": string,"to_email": string,"to_user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"subject": string,"to_email": string,"to_user_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"subject"?: string,"to_email"?: string,"to_user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "mail_outbox_to_user_id_fkey"
      columns: ["to_user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "body": string,"conversation_id": string,"created_at": string,"id": string,"read_at": string | null,"sender_id": string,"source_lang": string,"translated_body": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"conversation_id": string,"created_at"?: string,"id"?: string,"read_at"?: string | null,"sender_id": string,"source_lang": string,"translated_body"?: string | null
                  }
                  Update: {
                    "body"?: string,"conversation_id"?: string,"created_at"?: string,"id"?: string,"read_at"?: string | null,"sender_id"?: string,"source_lang"?: string,"translated_body"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_sender_id_fkey"
      columns: ["sender_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"player_commitments": {
                  Row: {
                    "created_at": string,"player_id": string,"signed_on": string | null,"university": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"player_id": string,"signed_on"?: string | null,"university": string
                  }
                  Update: {
                    "created_at"?: string,"player_id"?: string,"signed_on"?: string | null,"university"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "player_commitments_player_id_fkey"
      columns: ["player_id"]
isOneToOne: true
      referencedRelation: "player_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"player_profiles": {
                  Row: {
                    "achievements": string | null,"allow_unverified_contact": boolean,"backhand": string | null,"english_test": string | null,"gender": string | null,"gpa": number | null,"graduation_year": number | null,"handedness": string | null,"height_cm": number | null,"id": string,"intended_major": string | null,"is_public": boolean,"itf_ranking": number | null,"jta_ranking": string | null,"prefecture": string | null,"school": string | null,"utr": number | null,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "achievements"?: string | null,"allow_unverified_contact"?: boolean,"backhand"?: string | null,"english_test"?: string | null,"gender"?: string | null,"gpa"?: number | null,"graduation_year"?: number | null,"handedness"?: string | null,"height_cm"?: number | null,"id": string,"intended_major"?: string | null,"is_public"?: boolean,"itf_ranking"?: number | null,"jta_ranking"?: string | null,"prefecture"?: string | null,"school"?: string | null,"utr"?: number | null,"video_url"?: string | null
                  }
                  Update: {
                    "achievements"?: string | null,"allow_unverified_contact"?: boolean,"backhand"?: string | null,"english_test"?: string | null,"gender"?: string | null,"gpa"?: number | null,"graduation_year"?: number | null,"handedness"?: string | null,"height_cm"?: number | null,"id"?: string,"intended_major"?: string | null,"is_public"?: boolean,"itf_ranking"?: number | null,"jta_ranking"?: string | null,"prefecture"?: string | null,"school"?: string | null,"utr"?: number | null,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "player_profiles_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"id": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"body": string,"created_at"?: string,"id"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"id"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "bio": string | null,"created_at": string,"display_name": string,"display_name_en": string | null,"id": string,"role": Database["public"]['Enums']["user_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string | null,"created_at"?: string,"display_name": string,"display_name_en"?: string | null,"id": string,"role": Database["public"]['Enums']["user_role"]
                  }
                  Update: {
                    "bio"?: string | null,"created_at"?: string,"display_name"?: string,"display_name_en"?: string | null,"id"?: string,"role"?: Database["public"]['Enums']["user_role"]
                  }
                  Relationships: [
                    
                  ]
                },"recruiter_profiles": {
                  Row: {
                    "division": string | null,"id": string,"state": string | null,"team": string | null,"title": string | null,"university": string | null,"verified": boolean,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "division"?: string | null,"id": string,"state"?: string | null,"team"?: string | null,"title"?: string | null,"university"?: string | null,"verified"?: boolean,"website"?: string | null
                  }
                  Update: {
                    "division"?: string | null,"id"?: string,"state"?: string | null,"team"?: string | null,"title"?: string | null,"university"?: string | null,"verified"?: boolean,"website"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recruiter_profiles_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reports": {
                  Row: {
                    "created_at": string,"id": string,"reason": string,"reporter_id": string,"target_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"reason": string,"reporter_id": string,"target_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"reason"?: string,"reporter_id"?: string,"target_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reports_reporter_id_fkey"
      columns: ["reporter_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reports_target_id_fkey"
      columns: ["target_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"watchlist": {
                  Row: {
                    "created_at": string,"note": string | null,"player_id": string,"recruiter_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"note"?: string | null,"player_id": string,"recruiter_id": string
                  }
                  Update: {
                    "created_at"?: string,"note"?: string | null,"player_id"?: string,"recruiter_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "watchlist_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watchlist_recruiter_id_fkey"
      columns: ["recruiter_id"]
isOneToOne: false
      referencedRelation: "recruiter_profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "can_contact":
{ Args: { "p_initiator": string,"p_player": string,"p_recruiter": string }; Returns: boolean
                           },
"current_role_is":
{ Args: { "r": Database["public"]['Enums']["user_role"] }; Returns: boolean
                           },
"is_blocked_between":
{ Args: { "a": string,"b": string }; Returns: boolean
                           },
"is_participant":
{ Args: { "p_conversation": string }; Returns: boolean
                           },
"recruiter_may_message":
{ Args: { "p_player": string,"p_recruiter": string }; Returns: boolean
                           }
          }
          Enums: {
            "user_role": "player"|"recruiter"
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
            "user_role": ["player", "recruiter"]
          }
        }
} as const
