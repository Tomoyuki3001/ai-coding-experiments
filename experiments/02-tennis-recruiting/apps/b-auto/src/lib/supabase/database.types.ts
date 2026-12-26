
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
            "app_settings": {
                  Row: {
                    "contact_day": number,"contact_month": number,"contact_years_before_grad": number,"id": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "contact_day"?: number,"contact_month"?: number,"contact_years_before_grad"?: number,"id"?: number,"updated_at"?: string
                  }
                  Update: {
                    "contact_day"?: number,"contact_month"?: number,"contact_years_before_grad"?: number,"id"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"blocks": {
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
                },"event_participants": {
                  Row: {
                    "created_at": string,"event_id": string,"player_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event_id": string,"player_id": string
                  }
                  Update: {
                    "created_at"?: string,"event_id"?: string,"player_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_participants_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_participants_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_participants_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["id"]
    }
                  ]
                },"events": {
                  Row: {
                    "city": string | null,"created_at": string,"created_by": string | null,"description": string | null,"ends_at": string | null,"id": string,"organizer": string,"starts_at": string,"title": string,"venue": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string,"organizer": string,"starts_at": string,"title": string,"venue": string
                  }
                  Update: {
                    "city"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string,"organizer"?: string,"starts_at"?: string,"title"?: string,"venue"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "events_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"follows": {
                  Row: {
                    "created_at": string,"followee_id": string,"follower_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"followee_id": string,"follower_id": string
                  }
                  Update: {
                    "created_at"?: string,"followee_id"?: string,"follower_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "follows_followee_id_fkey"
      columns: ["followee_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "follows_follower_id_fkey"
      columns: ["follower_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"guardian_links": {
                  Row: {
                    "approved_at": string | null,"created_at": string,"guardian_email": string,"guardian_id": string | null,"id": string,"id_document_path": string | null,"invite_token": string,"player_id": string,"status": Database["public"]['Enums']["verification_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_at"?: string | null,"created_at"?: string,"guardian_email": string,"guardian_id"?: string | null,"id"?: string,"id_document_path"?: string | null,"invite_token"?: string,"player_id": string,"status"?: Database["public"]['Enums']["verification_status"]
                  }
                  Update: {
                    "approved_at"?: string | null,"created_at"?: string,"guardian_email"?: string,"guardian_id"?: string | null,"id"?: string,"id_document_path"?: string | null,"invite_token"?: string,"player_id"?: string,"status"?: Database["public"]['Enums']["verification_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "guardian_links_guardian_id_fkey"
      columns: ["guardian_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardian_links_player_id_fkey"
      columns: ["player_id"]
isOneToOne: true
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardian_links_player_id_fkey"
      columns: ["player_id"]
isOneToOne: true
      referencedRelation: "players"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"read_at": string | null,"recipient_id": string,"sender_id": string,"source_locale": string,"translated_body": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"read_at"?: string | null,"recipient_id": string,"sender_id": string,"source_locale": string,"translated_body"?: string | null
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"read_at"?: string | null,"recipient_id"?: string,"sender_id"?: string,"source_locale"?: string,"translated_body"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_recipient_id_fkey"
      columns: ["recipient_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_sender_id_fkey"
      columns: ["sender_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"mock_emails": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"subject": string,"to_email": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"subject": string,"to_email": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"subject"?: string,"to_email"?: string
                  }
                  Relationships: [
                    
                  ]
                },"player_commitments": {
                  Row: {
                    "created_at": string,"player_id": string,"recorded_by": string | null,"signed_on": string,"university_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"player_id": string,"recorded_by"?: string | null,"signed_on": string,"university_id": string
                  }
                  Update: {
                    "created_at"?: string,"player_id"?: string,"recorded_by"?: string | null,"signed_on"?: string,"university_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "player_commitments_player_id_fkey"
      columns: ["player_id"]
isOneToOne: true
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "player_commitments_player_id_fkey"
      columns: ["player_id"]
isOneToOne: true
      referencedRelation: "players"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "player_commitments_recorded_by_fkey"
      columns: ["recorded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "player_commitments_university_id_fkey"
      columns: ["university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    }
                  ]
                },"players": {
                  Row: {
                    "bio": string | null,"birth_date": string,"created_at": string,"eiken": string | null,"gender": string | null,"gpa": number | null,"grad_year": number,"handedness": string | null,"id": string,"id_document_path": string | null,"jta_rank": number | null,"name_en": string | null,"name_ja": string | null,"play_style": string | null,"region": string | null,"results": string | null,"school_level": string,"school_name": string | null,"show_region": boolean,"show_school": boolean,"toefl": number | null,"updated_at": string,"utr": number | null,"verification_status": Database["public"]['Enums']["verification_status"],"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string | null,"birth_date": string,"created_at"?: string,"eiken"?: string | null,"gender"?: string | null,"gpa"?: number | null,"grad_year": number,"handedness"?: string | null,"id": string,"id_document_path"?: string | null,"jta_rank"?: number | null,"name_en"?: string | null,"name_ja"?: string | null,"play_style"?: string | null,"region"?: string | null,"results"?: string | null,"school_level"?: string,"school_name"?: string | null,"show_region"?: boolean,"show_school"?: boolean,"toefl"?: number | null,"updated_at"?: string,"utr"?: number | null,"verification_status"?: Database["public"]['Enums']["verification_status"],"video_url"?: string | null
                  }
                  Update: {
                    "bio"?: string | null,"birth_date"?: string,"created_at"?: string,"eiken"?: string | null,"gender"?: string | null,"gpa"?: number | null,"grad_year"?: number,"handedness"?: string | null,"id"?: string,"id_document_path"?: string | null,"jta_rank"?: number | null,"name_en"?: string | null,"name_ja"?: string | null,"play_style"?: string | null,"region"?: string | null,"results"?: string | null,"school_level"?: string,"school_name"?: string | null,"show_region"?: boolean,"show_school"?: boolean,"toefl"?: number | null,"updated_at"?: string,"utr"?: number | null,"verification_status"?: Database["public"]['Enums']["verification_status"],"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "players_id_fkey"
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
                    "created_at": string,"display_name": string,"id": string,"locale": string,"role": Database["public"]['Enums']["user_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"id": string,"locale"?: string,"role": Database["public"]['Enums']["user_role"]
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"id"?: string,"locale"?: string,"role"?: Database["public"]['Enums']["user_role"]
                  }
                  Relationships: [
                    
                  ]
                },"recruiters": {
                  Row: {
                    "created_at": string,"id": string,"official_email": string | null,"title": string | null,"university_id": string | null,"verification_status": Database["public"]['Enums']["verification_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id": string,"official_email"?: string | null,"title"?: string | null,"university_id"?: string | null,"verification_status"?: Database["public"]['Enums']["verification_status"]
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"official_email"?: string | null,"title"?: string | null,"university_id"?: string | null,"verification_status"?: Database["public"]['Enums']["verification_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "recruiters_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recruiters_university_id_fkey"
      columns: ["university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    }
                  ]
                },"reports": {
                  Row: {
                    "created_at": string,"id": string,"reason": string,"reporter_id": string,"status": string,"target_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"reason": string,"reporter_id": string,"status"?: string,"target_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"reason"?: string,"reporter_id"?: string,"status"?: string,"target_id"?: string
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
                },"universities": {
                  Row: {
                    "city": string | null,"created_at": string,"description_en": string | null,"description_ja": string | null,"division": string,"email_domain": string,"id": string,"name": string,"name_ja": string | null,"state": string | null,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"created_at"?: string,"description_en"?: string | null,"description_ja"?: string | null,"division"?: string,"email_domain": string,"id"?: string,"name": string,"name_ja"?: string | null,"state"?: string | null,"website"?: string | null
                  }
                  Update: {
                    "city"?: string | null,"created_at"?: string,"description_en"?: string | null,"description_ja"?: string | null,"division"?: string,"email_domain"?: string,"id"?: string,"name"?: string,"name_ja"?: string | null,"state"?: string | null,"website"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"university_follows": {
                  Row: {
                    "created_at": string,"player_id": string,"university_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"player_id": string,"university_id": string
                  }
                  Update: {
                    "created_at"?: string,"player_id"?: string,"university_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "university_follows_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "university_follows_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "university_follows_university_id_fkey"
      columns: ["university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    }
                  ]
                },"watchlist": {
                  Row: {
                    "created_at": string,"event_id": string | null,"note": string | null,"player_id": string,"recruiter_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event_id"?: string | null,"note"?: string | null,"player_id": string,"recruiter_id": string
                  }
                  Update: {
                    "created_at"?: string,"event_id"?: string | null,"note"?: string | null,"player_id"?: string,"recruiter_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "watchlist_event_fk"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watchlist_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watchlist_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watchlist_recruiter_id_fkey"
      columns: ["recruiter_id"]
isOneToOne: false
      referencedRelation: "recruiters"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "player_directory": {
                  Row: {
                    "bio": string | null,"committed_on": string | null,"committed_university_id": string | null,"committed_university_name": string | null,"committed_university_name_ja": string | null,"contact_open_date": string | null,"display_name": string,"eiken": string | null,"gender": string | null,"gpa": number | null,"grad_year": number,"handedness": string | null,"id": string,"is_minor": boolean | null,"jta_rank": number | null,"name_en": string | null,"name_ja": string | null,"play_style": string | null,"region": string | null,"results": string | null,"school_level": string,"school_name": string | null,"toefl": number | null,"utr": number | null,"video_url": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "player_commitments_university_id_fkey"
      columns: ["committed_university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "players_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "accept_guardian_invite":
{ Args: { "doc_path": string,"token": string }; Returns: undefined
                           },
"admin_clear_commitment":
{ Args: { "pid": string }; Returns: undefined
                           },
"admin_set_commitment":
{ Args: { "pid": string,"signed": string,"univ": string }; Returns: undefined
                           },
"admin_set_guardian_status":
{ Args: { "link_id": string,"new_status": Database["public"]['Enums']["verification_status"] }; Returns: undefined
                           },
"admin_set_player_status":
{ Args: { "new_status": Database["public"]['Enums']["verification_status"],"pid": string }; Returns: undefined
                           },
"admin_set_recruiter_status":
{ Args: { "new_status": Database["public"]['Enums']["verification_status"],"rid": string }; Returns: undefined
                           },
"can_message":
{ Args: { "recipient": string,"sender": string }; Returns: boolean
                           },
"contact_open_date":
{ Args: { "pid": string }; Returns: string
                           },
"get_guardian_invite":
{ Args: { "token": string }; Returns: {
              "accepted": boolean,"guardian_email": string,"player_name": string,"status": Database["public"]['Enums']["verification_status"]
            }[]
                           },
"invite_guardian":
{ Args: { "email": string }; Returns: string
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_approved_player":
{ Args: { "pid": string }; Returns: boolean
                           },
"is_blocked_between":
{ Args: { "a": string,"b": string }; Returns: boolean
                           },
"is_committed_elsewhere":
{ Args: { "pid": string,"rid": string }; Returns: boolean
                           },
"is_guardian_of":
{ Args: { "gid": string,"pid": string }; Returns: boolean
                           },
"is_minor":
{ Args: { "pid": string }; Returns: boolean
                           },
"is_verified_recruiter":
{ Args: { "uid": string }; Returns: boolean
                           },
"message_block_reason":
{ Args: { "recipient": string }; Returns: string
                           },
"my_role":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["user_role"]
                           },
"role_of":
{ Args: { "uid": string }; Returns: Database["public"]['Enums']["user_role"]
                           },
"submit_player_verification":
{ Args: { "doc_path": string }; Returns: undefined
                           },
"submit_recruiter_verification":
{ Args: { "email": string,"job_title": string,"univ": string }; Returns: undefined
                           }
          }
          Enums: {
            "user_role": "player"|"recruiter"|"parent"|"admin","verification_status": "unsubmitted"|"under_review"|"approved"|"rejected"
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
            "user_role": ["player", "recruiter", "parent", "admin"],"verification_status": ["unsubmitted", "under_review", "approved", "rejected"]
          }
        }
} as const
