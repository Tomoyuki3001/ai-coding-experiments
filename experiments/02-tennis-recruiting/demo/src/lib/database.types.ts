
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
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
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
                },"conversations": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"last_message_at": string,"player_id": string,"recruiter_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"last_message_at"?: string,"player_id": string,"recruiter_id": string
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
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "conversations_recruiter_id_fkey"
      columns: ["recruiter_id"]
isOneToOne: false
      referencedRelation: "recruiters"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"demo_phrases": {
                  Row: {
                    "body": string,"lang": Database["public"]['Enums']["ui_locale"],"sender_role": Database["public"]['Enums']["user_role"],"sort": number,"translated_body": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"lang": Database["public"]['Enums']["ui_locale"],"sender_role": Database["public"]['Enums']["user_role"],"sort": number,"translated_body": string
                  }
                  Update: {
                    "body"?: string,"lang"?: Database["public"]['Enums']["ui_locale"],"sender_role"?: Database["public"]['Enums']["user_role"],"sort"?: number,"translated_body"?: string
                  }
                  Relationships: [
                    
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
      referencedColumns: ["profile_id"]
    }
                  ]
                },"event_saved_players": {
                  Row: {
                    "created_at": string,"event_id": string,"player_id": string,"recruiter_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event_id": string,"player_id": string,"recruiter_id": string
                  }
                  Update: {
                    "created_at"?: string,"event_id"?: string,"player_id"?: string,"recruiter_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_saved_players_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_saved_players_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_saved_players_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "event_saved_players_recruiter_id_fkey"
      columns: ["recruiter_id"]
isOneToOne: false
      referencedRelation: "recruiters"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"events": {
                  Row: {
                    "city": string,"created_at": string,"created_by": string | null,"description_en": string | null,"description_ja": string | null,"ends_at": string,"id": string,"organizer_name": string,"starts_at": string,"title": string,"venue": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city": string,"created_at"?: string,"created_by"?: string | null,"description_en"?: string | null,"description_ja"?: string | null,"ends_at": string,"id"?: string,"organizer_name": string,"starts_at": string,"title": string,"venue": string
                  }
                  Update: {
                    "city"?: string,"created_at"?: string,"created_by"?: string | null,"description_en"?: string | null,"description_ja"?: string | null,"ends_at"?: string,"id"?: string,"organizer_name"?: string,"starts_at"?: string,"title"?: string,"venue"?: string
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
                },"guardian_invitations": {
                  Row: {
                    "accepted_at": string | null,"accepted_by": string | null,"created_at": string,"guardian_email": string,"id": string,"player_id": string,"status": Database["public"]['Enums']["invitation_status"],"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"created_at"?: string,"guardian_email": string,"id"?: string,"player_id": string,"status"?: Database["public"]['Enums']["invitation_status"],"token"?: string
                  }
                  Update: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"created_at"?: string,"guardian_email"?: string,"id"?: string,"player_id"?: string,"status"?: Database["public"]['Enums']["invitation_status"],"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "guardian_invitations_accepted_by_fkey"
      columns: ["accepted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardian_invitations_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardian_invitations_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"guardian_links": {
                  Row: {
                    "guardian_id": string,"linked_at": string,"player_id": string,"released_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "guardian_id": string,"linked_at"?: string,"player_id": string,"released_at"?: string | null
                  }
                  Update: {
                    "guardian_id"?: string,"linked_at"?: string,"player_id"?: string,"released_at"?: string | null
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
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardian_links_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"identity_documents": {
                  Row: {
                    "id": string,"owner_id": string,"reviewed_at": string | null,"reviewed_by": string | null,"status": Database["public"]['Enums']["verification_status"],"storage_path": string,"uploaded_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"owner_id": string,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["verification_status"],"storage_path": string,"uploaded_at"?: string
                  }
                  Update: {
                    "id"?: string,"owner_id"?: string,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["verification_status"],"storage_path"?: string,"uploaded_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "identity_documents_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "identity_documents_reviewed_by_fkey"
      columns: ["reviewed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "body": string,"body_lang": Database["public"]['Enums']["ui_locale"],"conversation_id": string,"created_at": string,"id": string,"sender_id": string,"translated_body": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"body_lang"?: Database["public"]['Enums']["ui_locale"],"conversation_id": string,"created_at"?: string,"id"?: string,"sender_id"?: string,"translated_body"?: string | null
                  }
                  Update: {
                    "body"?: string,"body_lang"?: Database["public"]['Enums']["ui_locale"],"conversation_id"?: string,"created_at"?: string,"id"?: string,"sender_id"?: string,"translated_body"?: string | null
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
                },"mock_emails": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"related_url": string | null,"subject": string,"to_email": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"related_url"?: string | null,"subject": string,"to_email": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"related_url"?: string | null,"subject"?: string,"to_email"?: string
                  }
                  Relationships: [
                    
                  ]
                },"player_results": {
                  Row: {
                    "category": string | null,"created_at": string,"held_on": string,"id": string,"player_id": string,"result": string,"tournament_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string | null,"created_at"?: string,"held_on": string,"id"?: string,"player_id": string,"result": string,"tournament_name": string
                  }
                  Update: {
                    "category"?: string | null,"created_at"?: string,"held_on"?: string,"id"?: string,"player_id"?: string,"result"?: string,"tournament_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "player_results_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "player_results_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"players": {
                  Row: {
                    "bio_en": string | null,"bio_ja": string | null,"birth_date": string,"committed_on": string | null,"committed_recorded_by": string | null,"committed_university_id": string | null,"eiken": string | null,"gpa": number | null,"grad_year": number,"grade": number,"handedness": Database["public"]['Enums']["handedness"] | null,"ielts": number | null,"jta_rank": number | null,"name_en": string,"name_ja": string,"play_style": Database["public"]['Enums']["play_style"] | null,"profile_id": string,"region": string | null,"school_level": Database["public"]['Enums']["school_level"],"school_name": string | null,"show_academics": boolean,"show_birth_year": boolean,"show_region": boolean,"show_school": boolean,"toefl_ibt": number | null,"updated_at": string,"utr": number | null,"verification_status": Database["public"]['Enums']["verification_status"],"verified_at": string | null,"video_urls": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "bio_en"?: string | null,"bio_ja"?: string | null,"birth_date": string,"committed_on"?: string | null,"committed_recorded_by"?: string | null,"committed_university_id"?: string | null,"eiken"?: string | null,"gpa"?: number | null,"grad_year": number,"grade": number,"handedness"?: Database["public"]['Enums']["handedness"] | null,"ielts"?: number | null,"jta_rank"?: number | null,"name_en": string,"name_ja": string,"play_style"?: Database["public"]['Enums']["play_style"] | null,"profile_id": string,"region"?: string | null,"school_level": Database["public"]['Enums']["school_level"],"school_name"?: string | null,"show_academics"?: boolean,"show_birth_year"?: boolean,"show_region"?: boolean,"show_school"?: boolean,"toefl_ibt"?: number | null,"updated_at"?: string,"utr"?: number | null,"verification_status"?: Database["public"]['Enums']["verification_status"],"verified_at"?: string | null,"video_urls"?: (string)[]
                  }
                  Update: {
                    "bio_en"?: string | null,"bio_ja"?: string | null,"birth_date"?: string,"committed_on"?: string | null,"committed_recorded_by"?: string | null,"committed_university_id"?: string | null,"eiken"?: string | null,"gpa"?: number | null,"grad_year"?: number,"grade"?: number,"handedness"?: Database["public"]['Enums']["handedness"] | null,"ielts"?: number | null,"jta_rank"?: number | null,"name_en"?: string,"name_ja"?: string,"play_style"?: Database["public"]['Enums']["play_style"] | null,"profile_id"?: string,"region"?: string | null,"school_level"?: Database["public"]['Enums']["school_level"],"school_name"?: string | null,"show_academics"?: boolean,"show_birth_year"?: boolean,"show_region"?: boolean,"show_school"?: boolean,"toefl_ibt"?: number | null,"updated_at"?: string,"utr"?: number | null,"verification_status"?: Database["public"]['Enums']["verification_status"],"verified_at"?: string | null,"video_urls"?: (string)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "players_committed_recorded_by_fkey"
      columns: ["committed_recorded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "players_committed_university_id_fkey"
      columns: ["committed_university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "players_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"id": string,"lang": Database["public"]['Enums']["ui_locale"],"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"body": string,"created_at"?: string,"id"?: string,"lang"?: Database["public"]['Enums']["ui_locale"],"video_url"?: string | null
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"id"?: string,"lang"?: Database["public"]['Enums']["ui_locale"],"video_url"?: string | null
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
                    "avatar_url": string | null,"created_at": string,"display_name": string,"id": string,"locale": Database["public"]['Enums']["ui_locale"],"role": Database["public"]['Enums']["user_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"display_name": string,"id": string,"locale"?: Database["public"]['Enums']["ui_locale"],"role": Database["public"]['Enums']["user_role"]
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"display_name"?: string,"id"?: string,"locale"?: Database["public"]['Enums']["ui_locale"],"role"?: Database["public"]['Enums']["user_role"]
                  }
                  Relationships: [
                    
                  ]
                },"recruiters": {
                  Row: {
                    "official_email": string,"profile_id": string,"title": string,"university_id": string,"verification_status": Database["public"]['Enums']["verification_status"],"verified_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "official_email": string,"profile_id": string,"title"?: string,"university_id": string,"verification_status"?: Database["public"]['Enums']["verification_status"],"verified_at"?: string | null
                  }
                  Update: {
                    "official_email"?: string,"profile_id"?: string,"title"?: string,"university_id"?: string,"verification_status"?: Database["public"]['Enums']["verification_status"],"verified_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recruiters_profile_id_fkey"
      columns: ["profile_id"]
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
                    "created_at": string,"handled_at": string | null,"id": string,"reason": string,"reporter_id": string,"status": Database["public"]['Enums']["report_status"],"target_id": string,"target_type": Database["public"]['Enums']["report_target"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"handled_at"?: string | null,"id"?: string,"reason": string,"reporter_id"?: string,"status"?: Database["public"]['Enums']["report_status"],"target_id": string,"target_type": Database["public"]['Enums']["report_target"]
                  }
                  Update: {
                    "created_at"?: string,"handled_at"?: string | null,"id"?: string,"reason"?: string,"reporter_id"?: string,"status"?: Database["public"]['Enums']["report_status"],"target_id"?: string,"target_type"?: Database["public"]['Enums']["report_target"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "reports_reporter_id_fkey"
      columns: ["reporter_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"universities": {
                  Row: {
                    "city": string | null,"conference": string | null,"created_at": string,"description_en": string | null,"description_ja": string | null,"division": string,"email_domains": (string)[],"id": string,"logo_url": string | null,"name": string,"name_ja": string | null,"roster_needs": string | null,"state": string,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"conference"?: string | null,"created_at"?: string,"description_en"?: string | null,"description_ja"?: string | null,"division": string,"email_domains": (string)[],"id"?: string,"logo_url"?: string | null,"name": string,"name_ja"?: string | null,"roster_needs"?: string | null,"state": string,"website"?: string | null
                  }
                  Update: {
                    "city"?: string | null,"conference"?: string | null,"created_at"?: string,"description_en"?: string | null,"description_ja"?: string | null,"division"?: string,"email_domains"?: (string)[],"id"?: string,"logo_url"?: string | null,"name"?: string,"name_ja"?: string | null,"roster_needs"?: string | null,"state"?: string,"website"?: string | null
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
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "university_follows_university_id_fkey"
      columns: ["university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    }
                  ]
                },"watchlist_items": {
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
      foreignKeyName: "watchlist_items_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_directory"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watchlist_items_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "watchlist_items_recruiter_id_fkey"
      columns: ["recruiter_id"]
isOneToOne: false
      referencedRelation: "recruiters"
      referencedColumns: ["profile_id"]
    }
                  ]
                }
          }
          Views: {
            "player_directory": {
                  Row: {
                    "avatar_url": string | null,"bio_en": string | null,"bio_ja": string | null,"birth_year": number | null,"committed_on": string | null,"committed_university_id": string | null,"committed_university_name": string | null,"committed_university_name_ja": string | null,"contact_open_date": string | null,"eiken": string | null,"gpa": number | null,"grad_year": number,"grade": number,"handedness": Database["public"]['Enums']["handedness"] | null,"id": string,"ielts": number | null,"is_minor": boolean | null,"jta_rank": number | null,"name_en": string,"name_ja": string,"play_style": Database["public"]['Enums']["play_style"] | null,"region": string | null,"school_level": Database["public"]['Enums']["school_level"],"school_name": string | null,"toefl_ibt": number | null,"utr": number | null,"verified_at": string | null,"video_urls": (string)[]
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "players_committed_university_id_fkey"
      columns: ["committed_university_id"]
isOneToOne: false
      referencedRelation: "universities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "players_profile_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "admin_clear_commitment":
{ Args: { "pid": string }; Returns: undefined
                           },
"admin_review_player":
{ Args: { "approve": boolean,"pid": string }; Returns: undefined
                           },
"admin_review_recruiter":
{ Args: { "approve": boolean,"rid": string }; Returns: undefined
                           },
"admin_set_commitment":
{ Args: { "pid": string,"signed_on": string,"university": string }; Returns: undefined
                           },
"adult_age":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"can_recruiter_contact":
{ Args: { "pid": string,"rid": string }; Returns: boolean
                           },
"contact_open_date":
{ Args: { "pid": string }; Returns: string
                           },
"contact_open_date_for":
{ Args: { "grad_year": number }; Returns: string
                           },
"current_user_role":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["user_role"]
                           },
"dev_list_mock_emails":
{ Args: Record<PropertyKey, never>; Returns: {
              "body": string,
"created_at": string,
"id": string,
"related_url": string | null,
"subject": string,
"to_email": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "mock_emails"
        isOneToOne: false
        isSetofReturn: true
      } },
"get_guardian_invitation":
{ Args: { "invite_token": string }; Returns: {
              "guardian_email": string,"player_name_en": string,"player_name_ja": string,"status": Database["public"]['Enums']["invitation_status"]
            }[]
                           },
"invite_guardian":
{ Args: { "app_url"?: string,"email": string }; Returns: string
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
{ Args: { "pid": string }; Returns: boolean
                           },
"is_minor":
{ Args: { "pid": string }; Returns: boolean
                           },
"is_public_author":
{ Args: { "uid": string }; Returns: boolean
                           },
"is_verified_recruiter":
{ Args: { "uid": string }; Returns: boolean
                           },
"recompute_player_status":
{ Args: { "pid": string }; Returns: Database["public"]['Enums']["verification_status"]
                           },
"recruiter_contact_block_reason":
{ Args: { "pid": string }; Returns: string
                           },
"recruiter_university_of":
{ Args: { "rid": string }; Returns: string
                           },
"submit_identity_document":
{ Args: { "path": string }; Returns: undefined
                           }
          }
          Enums: {
            "handedness": "right"|"left","invitation_status": "sent"|"accepted"|"expired","play_style": "aggressive_baseliner"|"counter_puncher"|"all_court"|"serve_and_volley","report_status": "open"|"resolved"|"dismissed","report_target": "profile"|"post"|"message","school_level": "junior_high"|"high_school"|"university","ui_locale": "ja"|"en","user_role": "player"|"guardian"|"recruiter"|"admin","verification_status": "draft"|"pending_guardian"|"under_review"|"approved"|"rejected"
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
            "handedness": ["right", "left"],"invitation_status": ["sent", "accepted", "expired"],"play_style": ["aggressive_baseliner", "counter_puncher", "all_court", "serve_and_volley"],"report_status": ["open", "resolved", "dismissed"],"report_target": ["profile", "post", "message"],"school_level": ["junior_high", "high_school", "university"],"ui_locale": ["ja", "en"],"user_role": ["player", "guardian", "recruiter", "admin"],"verification_status": ["draft", "pending_guardian", "under_review", "approved", "rejected"]
          }
        }
} as const
