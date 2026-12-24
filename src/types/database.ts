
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
            "access_grants": {
                  Row: {
                    "approved_by": string | null,"created_at": string,"expires_at": string | null,"id": string,"permission_id": string,"reason_key": string,"requested_at": string,"revoked_at": string | null,"staff_id": string,"starts_at": string | null,"status": Database["public"]['Enums']["access_grant_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_by"?: string | null,"created_at"?: string,"expires_at"?: string | null,"id"?: string,"permission_id": string,"reason_key": string,"requested_at"?: string,"revoked_at"?: string | null,"staff_id": string,"starts_at"?: string | null,"status"?: Database["public"]['Enums']["access_grant_status"]
                  }
                  Update: {
                    "approved_by"?: string | null,"created_at"?: string,"expires_at"?: string | null,"id"?: string,"permission_id"?: string,"reason_key"?: string,"requested_at"?: string,"revoked_at"?: string | null,"staff_id"?: string,"starts_at"?: string | null,"status"?: Database["public"]['Enums']["access_grant_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "access_grants_approved_by_fkey"
      columns: ["approved_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "access_grants_permission_id_fkey"
      columns: ["permission_id"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "access_grants_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ambassador_tasks": {
                  Row: {
                    "ambassador_id": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"decided_at": string | null,"decided_by": string | null,"governorate_id": string,"id": string,"kind": Database["public"]['Enums']["ambassador_task_kind"],"nominated_partner_id": string | null,"photo_file_ids": (string)[],"reason_key": string | null,"status": Database["public"]['Enums']["ambassador_task_status"],"submitted_at": string | null,"title_key": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ambassador_id": string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"governorate_id": string,"id"?: string,"kind": Database["public"]['Enums']["ambassador_task_kind"],"nominated_partner_id"?: string | null,"photo_file_ids"?: (string)[],"reason_key"?: string | null,"status"?: Database["public"]['Enums']["ambassador_task_status"],"submitted_at"?: string | null,"title_key": string,"updated_at"?: string
                  }
                  Update: {
                    "ambassador_id"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"governorate_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["ambassador_task_kind"],"nominated_partner_id"?: string | null,"photo_file_ids"?: (string)[],"reason_key"?: string | null,"status"?: Database["public"]['Enums']["ambassador_task_status"],"submitted_at"?: string | null,"title_key"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ambassador_tasks_ambassador_id_fkey"
      columns: ["ambassador_id"]
isOneToOne: false
      referencedRelation: "ambassadors"
      referencedColumns: ["id"]
    }
                  ]
                },"ambassadors": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"decided_at": string | null,"decided_by": string | null,"governorate_ids": (string)[],"id": string,"motivation": string,"reason_key": string | null,"status": Database["public"]['Enums']["ambassador_application_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"governorate_ids"?: (string)[],"id"?: string,"motivation": string,"reason_key"?: string | null,"status"?: Database["public"]['Enums']["ambassador_application_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"governorate_ids"?: (string)[],"id"?: string,"motivation"?: string,"reason_key"?: string | null,"status"?: Database["public"]['Enums']["ambassador_application_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"application_documents": {
                  Row: {
                    "application_id": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"file_id": string,"file_name": string,"id": string,"kind": Database["public"]['Enums']["application_document_kind"],"mime_type": string,"sha256": string,"size_bytes": number,"uploaded_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id": string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"file_id": string,"file_name": string,"id"?: string,"kind": Database["public"]['Enums']["application_document_kind"],"mime_type": string,"sha256": string,"size_bytes": number,"uploaded_at"?: string
                  }
                  Update: {
                    "application_id"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"file_id"?: string,"file_name"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["application_document_kind"],"mime_type"?: string,"sha256"?: string,"size_bytes"?: number,"uploaded_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "application_documents_application_id_fkey"
      columns: ["application_id"]
isOneToOne: false
      referencedRelation: "assistance_applications"
      referencedColumns: ["id"]
    }
                  ]
                },"assistance_applications": {
                  Row: {
                    "appeal": Json | null,"appeal_status": Database["public"]['Enums']["appeal_status"],"applicant_id": string,"created_at": string,"currency": string,"data_origin": Database["public"]['Enums']["data_origin"],"decision": Json | null,"deleted_at": string | null,"disbursement_status": Database["public"]['Enums']["disbursement_axis_status"],"id": string,"info_request": Json | null,"notes": string | null,"payload": Json | null,"program_id": string,"publication_consent": Json | null,"reference_number": string | null,"requested_amount": number,"reviewer_note": string | null,"status": Database["public"]['Enums']["application_status"],"submitted_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "appeal"?: Json | null,"appeal_status"?: Database["public"]['Enums']["appeal_status"],"applicant_id": string,"created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decision"?: Json | null,"deleted_at"?: string | null,"disbursement_status"?: Database["public"]['Enums']["disbursement_axis_status"],"id"?: string,"info_request"?: Json | null,"notes"?: string | null,"payload"?: Json | null,"program_id": string,"publication_consent"?: Json | null,"reference_number"?: string | null,"requested_amount": number,"reviewer_note"?: string | null,"status"?: Database["public"]['Enums']["application_status"],"submitted_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "appeal"?: Json | null,"appeal_status"?: Database["public"]['Enums']["appeal_status"],"applicant_id"?: string,"created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decision"?: Json | null,"deleted_at"?: string | null,"disbursement_status"?: Database["public"]['Enums']["disbursement_axis_status"],"id"?: string,"info_request"?: Json | null,"notes"?: string | null,"payload"?: Json | null,"program_id"?: string,"publication_consent"?: Json | null,"reference_number"?: string | null,"requested_amount"?: number,"reviewer_note"?: string | null,"status"?: Database["public"]['Enums']["application_status"],"submitted_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assistance_applications_program_id_fkey"
      columns: ["program_id"]
isOneToOne: false
      referencedRelation: "assistance_programs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "assistance_applications_program_id_fkey"
      columns: ["program_id"]
isOneToOne: false
      referencedRelation: "public_programs"
      referencedColumns: ["id"]
    }
                  ]
                },"assistance_programs": {
                  Row: {
                    "created_at": string,"currency": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"description_key": string,"id": string,"kind": Database["public"]['Enums']["program_kind"] | null,"max_amount": number,"min_amount": number,"name_key": string,"status": Database["public"]['Enums']["program_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"description_key": string,"id"?: string,"kind"?: Database["public"]['Enums']["program_kind"] | null,"max_amount": number,"min_amount": number,"name_key": string,"status"?: Database["public"]['Enums']["program_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"description_key"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["program_kind"] | null,"max_amount"?: number,"min_amount"?: number,"name_key"?: string,"status"?: Database["public"]['Enums']["program_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"audit_anchors": {
                  Row: {
                    "anchored_at": string,"anchored_by": string | null,"id": string,"note_key": string | null,"row_hash": string,"seq": number
                  }
                  ComputedFields: never
                  Insert: {
                    "anchored_at"?: string,"anchored_by"?: string | null,"id"?: string,"note_key"?: string | null,"row_hash": string,"seq": number
                  }
                  Update: {
                    "anchored_at"?: string,"anchored_by"?: string | null,"id"?: string,"note_key"?: string | null,"row_hash"?: string,"seq"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_anchors_anchored_by_fkey"
      columns: ["anchored_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"audit_logs": {
                  Row: {
                    "action": string,"actor_id": string | null,"actor_kind": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"meta": NonNullable<Json>,"prev_hash": string,"row_hash": string,"seq": number,"target": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"actor_kind": string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"meta"?: NonNullable<Json>,"prev_hash": string,"row_hash": string,"seq"?: never,"target": string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"actor_kind"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"meta"?: NonNullable<Json>,"prev_hash"?: string,"row_hash"?: string,"seq"?: never,"target"?: string
                  }
                  Relationships: [
                    
                  ]
                },"budget_plans": {
                  Row: {
                    "created_at": string,"currency": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"id": string,"lines": NonNullable<Json>,"name": string,"owner_id": string,"saved_amount": number,"target_date": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"id"?: string,"lines"?: NonNullable<Json>,"name": string,"owner_id": string,"saved_amount"?: number,"target_date"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"id"?: string,"lines"?: NonNullable<Json>,"name"?: string,"owner_id"?: string,"saved_amount"?: number,"target_date"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"charter_pledges": {
                  Row: {
                    "clause_keys": (string)[],"consented_at": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"initiative_key": string,"name_display_consent": boolean,"name_display_consented_at": string | null,"name_display_withdrawn_at": string | null,"updated_at": string,"user_id": string,"withdrawn_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "clause_keys": (string)[],"consented_at"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"initiative_key": string,"name_display_consent"?: boolean,"name_display_consented_at"?: string | null,"name_display_withdrawn_at"?: string | null,"updated_at"?: string,"user_id": string,"withdrawn_at"?: string | null
                  }
                  Update: {
                    "clause_keys"?: (string)[],"consented_at"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"initiative_key"?: string,"name_display_consent"?: boolean,"name_display_consented_at"?: string | null,"name_display_withdrawn_at"?: string | null,"updated_at"?: string,"user_id"?: string,"withdrawn_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"checklists": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"id": string,"items": NonNullable<Json>,"owner_id": string,"template_key": string,"title_key": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"owner_id": string,"template_key": string,"title_key": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"owner_id"?: string,"template_key"?: string,"title_key"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"consents": {
                  Row: {
                    "data_origin": Database["public"]['Enums']["data_origin"],"granted_at": string,"id": string,"kind": Database["public"]['Enums']["consent_kind"],"revoked_at": string | null,"subject_id": string | null,"user_id": string,"version": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data_origin"?: Database["public"]['Enums']["data_origin"],"granted_at"?: string,"id"?: string,"kind": Database["public"]['Enums']["consent_kind"],"revoked_at"?: string | null,"subject_id"?: string | null,"user_id": string,"version": string
                  }
                  Update: {
                    "data_origin"?: Database["public"]['Enums']["data_origin"],"granted_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["consent_kind"],"revoked_at"?: string | null,"subject_id"?: string | null,"user_id"?: string,"version"?: string
                  }
                  Relationships: [
                    
                  ]
                },"content_articles": {
                  Row: {
                    "body_key": string,"body_markdown_key": string | null,"category": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"id": string,"published_at": string | null,"reading_minutes": number | null,"reviewed_at": string | null,"reviewer_name": string | null,"slug": string,"source_keys": (string)[] | null,"summary_key": string | null,"title_key": string,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body_key": string,"body_markdown_key"?: string | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"id"?: string,"published_at"?: string | null,"reading_minutes"?: number | null,"reviewed_at"?: string | null,"reviewer_name"?: string | null,"slug": string,"source_keys"?: (string)[] | null,"summary_key"?: string | null,"title_key": string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "body_key"?: string,"body_markdown_key"?: string | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"id"?: string,"published_at"?: string | null,"reading_minutes"?: number | null,"reviewed_at"?: string | null,"reviewer_name"?: string | null,"slug"?: string,"source_keys"?: (string)[] | null,"summary_key"?: string | null,"title_key"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"dedup_fingerprints": {
                  Row: {
                    "data_origin": Database["public"]['Enums']["data_origin"],"fingerprint": string,"first_seen_at": string,"id": string,"kind": Database["public"]['Enums']["fingerprint_kind"],"last_seen_at": string,"subject_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data_origin"?: Database["public"]['Enums']["data_origin"],"fingerprint": string,"first_seen_at"?: string,"id"?: string,"kind": Database["public"]['Enums']["fingerprint_kind"],"last_seen_at"?: string,"subject_id": string
                  }
                  Update: {
                    "data_origin"?: Database["public"]['Enums']["data_origin"],"fingerprint"?: string,"first_seen_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["fingerprint_kind"],"last_seen_at"?: string,"subject_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"disbursements": {
                  Row: {
                    "amount": number,"application_id": string,"approved_at": string | null,"beneficiary_confirmed_at": string | null,"checker_id": string | null,"created_at": string,"currency": string,"data_origin": Database["public"]['Enums']["data_origin"],"dispute_note": string | null,"id": string,"maker_id": string | null,"paid_at": string | null,"provider_reference": string | null,"rejection_reason_key": string | null,"status": Database["public"]['Enums']["finance_disbursement_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"application_id": string,"approved_at"?: string | null,"beneficiary_confirmed_at"?: string | null,"checker_id"?: string | null,"created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"dispute_note"?: string | null,"id"?: string,"maker_id"?: string | null,"paid_at"?: string | null,"provider_reference"?: string | null,"rejection_reason_key"?: string | null,"status"?: Database["public"]['Enums']["finance_disbursement_status"],"updated_at"?: string
                  }
                  Update: {
                    "amount"?: number,"application_id"?: string,"approved_at"?: string | null,"beneficiary_confirmed_at"?: string | null,"checker_id"?: string | null,"created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"dispute_note"?: string | null,"id"?: string,"maker_id"?: string | null,"paid_at"?: string | null,"provider_reference"?: string | null,"rejection_reason_key"?: string | null,"status"?: Database["public"]['Enums']["finance_disbursement_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "disbursements_application_id_fkey"
      columns: ["application_id"]
isOneToOne: false
      referencedRelation: "assistance_applications"
      referencedColumns: ["id"]
    }
                  ]
                },"donated_items": {
                  Row: {
                    "category": string,"condition": Database["public"]['Enums']["souk_condition"] | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"delivery_method": Database["public"]['Enums']["souk_delivery_method"] | null,"description": string | null,"district_id": string | null,"donor_id": string | null,"duplicate_flag": boolean,"estimated_value": number | null,"expires_at": string | null,"governorate_id": string | null,"id": string,"image_file_ids": (string)[] | null,"image_fingerprints": (string)[] | null,"no_resale_consent_at": string | null,"rejection_reason_key": string | null,"reserved_for_request_id": string | null,"sale_word_flag": boolean,"status": Database["public"]['Enums']["souk_status"],"title": string | null,"title_key": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"condition"?: Database["public"]['Enums']["souk_condition"] | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"delivery_method"?: Database["public"]['Enums']["souk_delivery_method"] | null,"description"?: string | null,"district_id"?: string | null,"donor_id"?: string | null,"duplicate_flag"?: boolean,"estimated_value"?: number | null,"expires_at"?: string | null,"governorate_id"?: string | null,"id"?: string,"image_file_ids"?: (string)[] | null,"image_fingerprints"?: (string)[] | null,"no_resale_consent_at"?: string | null,"rejection_reason_key"?: string | null,"reserved_for_request_id"?: string | null,"sale_word_flag"?: boolean,"status"?: Database["public"]['Enums']["souk_status"],"title"?: string | null,"title_key": string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: string,"condition"?: Database["public"]['Enums']["souk_condition"] | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"delivery_method"?: Database["public"]['Enums']["souk_delivery_method"] | null,"description"?: string | null,"district_id"?: string | null,"donor_id"?: string | null,"duplicate_flag"?: boolean,"estimated_value"?: number | null,"expires_at"?: string | null,"governorate_id"?: string | null,"id"?: string,"image_file_ids"?: (string)[] | null,"image_fingerprints"?: (string)[] | null,"no_resale_consent_at"?: string | null,"rejection_reason_key"?: string | null,"reserved_for_request_id"?: string | null,"sale_word_flag"?: boolean,"status"?: Database["public"]['Enums']["souk_status"],"title"?: string | null,"title_key"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"donations": {
                  Row: {
                    "amount": number,"anonymous": boolean,"created_at": string,"currency": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"donor_id": string,"id": string,"idempotency_key": string | null,"note": string | null,"program_id": string | null,"provider_reference": string | null,"receipt_number": string | null,"status": Database["public"]['Enums']["donation_status"],"updated_at": string,"verified_at": string | null,"verified_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"anonymous"?: boolean,"created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"donor_id": string,"id"?: string,"idempotency_key"?: string | null,"note"?: string | null,"program_id"?: string | null,"provider_reference"?: string | null,"receipt_number"?: string | null,"status"?: Database["public"]['Enums']["donation_status"],"updated_at"?: string,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Update: {
                    "amount"?: number,"anonymous"?: boolean,"created_at"?: string,"currency"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"donor_id"?: string,"id"?: string,"idempotency_key"?: string | null,"note"?: string | null,"program_id"?: string | null,"provider_reference"?: string | null,"receipt_number"?: string | null,"status"?: Database["public"]['Enums']["donation_status"],"updated_at"?: string,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "donations_program_id_fkey"
      columns: ["program_id"]
isOneToOne: false
      referencedRelation: "assistance_programs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "donations_program_id_fkey"
      columns: ["program_id"]
isOneToOne: false
      referencedRelation: "public_programs"
      referencedColumns: ["id"]
    }
                  ]
                },"edge_rate_limits": {
                  Row: {
                    "bucket_key": string,"hits": number,"updated_at": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bucket_key": string,"hits"?: number,"updated_at"?: string,"window_start": string
                  }
                  Update: {
                    "bucket_key"?: string,"hits"?: number,"updated_at"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"eligibility_assessments": {
                  Row: {
                    "advisory": boolean,"application_id": string,"band_id": string,"breakdown": NonNullable<Json>,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"evaluated_at": string,"flags": NonNullable<Json>,"gate_passed": boolean,"gates": NonNullable<Json>,"id": string,"rule_version": string,"total_score": number
                  }
                  ComputedFields: never
                  Insert: {
                    "advisory"?: boolean,"application_id": string,"band_id": string,"breakdown"?: NonNullable<Json>,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"evaluated_at": string,"flags"?: NonNullable<Json>,"gate_passed": boolean,"gates"?: NonNullable<Json>,"id"?: string,"rule_version": string,"total_score": number
                  }
                  Update: {
                    "advisory"?: boolean,"application_id"?: string,"band_id"?: string,"breakdown"?: NonNullable<Json>,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"evaluated_at"?: string,"flags"?: NonNullable<Json>,"gate_passed"?: boolean,"gates"?: NonNullable<Json>,"id"?: string,"rule_version"?: string,"total_score"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "eligibility_assessments_application_id_fkey"
      columns: ["application_id"]
isOneToOne: true
      referencedRelation: "assistance_applications"
      referencedColumns: ["id"]
    }
                  ]
                },"group_weddings": {
                  Row: {
                    "agreement_id": string | null,"alternate_date": string | null,"budget_version": number | null,"cancellation_reason_key": string | null,"capacity": number,"city": string | null,"co_organizer_ids": (string)[],"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"description": string | null,"description_key": string | null,"district_id": string | null,"governorate_id": string | null,"id": string,"max_group_size": number | null,"organizer_id": string | null,"scheduled_date": string,"status": Database["public"]['Enums']["wedding_status"],"target_count": number | null,"title": string | null,"title_key": string,"updated_at": string,"withdrawal_policy_version": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "agreement_id"?: string | null,"alternate_date"?: string | null,"budget_version"?: number | null,"cancellation_reason_key"?: string | null,"capacity": number,"city"?: string | null,"co_organizer_ids"?: (string)[],"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"description"?: string | null,"description_key"?: string | null,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string,"max_group_size"?: number | null,"organizer_id"?: string | null,"scheduled_date": string,"status"?: Database["public"]['Enums']["wedding_status"],"target_count"?: number | null,"title"?: string | null,"title_key": string,"updated_at"?: string,"withdrawal_policy_version"?: string | null
                  }
                  Update: {
                    "agreement_id"?: string | null,"alternate_date"?: string | null,"budget_version"?: number | null,"cancellation_reason_key"?: string | null,"capacity"?: number,"city"?: string | null,"co_organizer_ids"?: (string)[],"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"description"?: string | null,"description_key"?: string | null,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string,"max_group_size"?: number | null,"organizer_id"?: string | null,"scheduled_date"?: string,"status"?: Database["public"]['Enums']["wedding_status"],"target_count"?: number | null,"title"?: string | null,"title_key"?: string,"updated_at"?: string,"withdrawal_policy_version"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"item_requests": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"decided_at": string | null,"decided_by": string | null,"donor_confirmed_at": string | null,"donor_contact_consent": boolean,"handed_over_at": string | null,"handover_code": string | null,"id": string,"item_id": string,"rated_at": string | null,"rated_by": string | null,"rating": number | null,"rating_note": string | null,"reason": string,"reason_key": string | null,"recipient_confirmed_at": string | null,"recipient_contact_consent": boolean,"requester_id": string,"status": Database["public"]['Enums']["souk_request_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"donor_confirmed_at"?: string | null,"donor_contact_consent"?: boolean,"handed_over_at"?: string | null,"handover_code"?: string | null,"id"?: string,"item_id": string,"rated_at"?: string | null,"rated_by"?: string | null,"rating"?: number | null,"rating_note"?: string | null,"reason": string,"reason_key"?: string | null,"recipient_confirmed_at"?: string | null,"recipient_contact_consent"?: boolean,"requester_id": string,"status"?: Database["public"]['Enums']["souk_request_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"donor_confirmed_at"?: string | null,"donor_contact_consent"?: boolean,"handed_over_at"?: string | null,"handover_code"?: string | null,"id"?: string,"item_id"?: string,"rated_at"?: string | null,"rated_by"?: string | null,"rating"?: number | null,"rating_note"?: string | null,"reason"?: string,"reason_key"?: string | null,"recipient_confirmed_at"?: string | null,"recipient_contact_consent"?: boolean,"requester_id"?: string,"status"?: Database["public"]['Enums']["souk_request_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_requests_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "donated_items"
      referencedColumns: ["id"]
    }
                  ]
                },"job_applications": {
                  Row: {
                    "applicant_id": string,"created_at": string,"cv_file_id": string | null,"data_origin": Database["public"]['Enums']["data_origin"],"decided_by": string | null,"headline": string,"hired_at": string | null,"id": string,"job_id": string,"message": string,"reason_key": string | null,"rejected_at": string | null,"shortlisted_at": string | null,"status": Database["public"]['Enums']["job_application_status"],"submitted_at": string,"updated_at": string,"viewed_at": string | null,"withdrawn_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "applicant_id": string,"created_at"?: string,"cv_file_id"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_by"?: string | null,"headline": string,"hired_at"?: string | null,"id"?: string,"job_id": string,"message": string,"reason_key"?: string | null,"rejected_at"?: string | null,"shortlisted_at"?: string | null,"status"?: Database["public"]['Enums']["job_application_status"],"submitted_at"?: string,"updated_at"?: string,"viewed_at"?: string | null,"withdrawn_at"?: string | null
                  }
                  Update: {
                    "applicant_id"?: string,"created_at"?: string,"cv_file_id"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_by"?: string | null,"headline"?: string,"hired_at"?: string | null,"id"?: string,"job_id"?: string,"message"?: string,"reason_key"?: string | null,"rejected_at"?: string | null,"shortlisted_at"?: string | null,"status"?: Database["public"]['Enums']["job_application_status"],"submitted_at"?: string,"updated_at"?: string,"viewed_at"?: string | null,"withdrawn_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_applications_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "job_opportunities"
      referencedColumns: ["id"]
    }
                  ]
                },"job_opportunities": {
                  Row: {
                    "application_instructions": string | null,"application_method": Database["public"]['Enums']["job_application_method"] | null,"category": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deadline": string | null,"deleted_at": string | null,"description": string | null,"district_id": string | null,"expires_at": string | null,"governorate_id": string | null,"id": string,"partner_id": string | null,"publisher_id": string | null,"publisher_name": string | null,"publisher_terms_accepted_at": string | null,"rejection_reason_key": string | null,"requirements": (string)[] | null,"salary_max": number | null,"salary_min": number | null,"schedule": Database["public"]['Enums']["job_schedule"] | null,"status": Database["public"]['Enums']["job_status"],"title": string | null,"title_key": string,"updated_at": string,"work_type": Database["public"]['Enums']["job_work_type"] | null
                  }
                  ComputedFields: never
                  Insert: {
                    "application_instructions"?: string | null,"application_method"?: Database["public"]['Enums']["job_application_method"] | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deadline"?: string | null,"deleted_at"?: string | null,"description"?: string | null,"district_id"?: string | null,"expires_at"?: string | null,"governorate_id"?: string | null,"id"?: string,"partner_id"?: string | null,"publisher_id"?: string | null,"publisher_name"?: string | null,"publisher_terms_accepted_at"?: string | null,"rejection_reason_key"?: string | null,"requirements"?: (string)[] | null,"salary_max"?: number | null,"salary_min"?: number | null,"schedule"?: Database["public"]['Enums']["job_schedule"] | null,"status"?: Database["public"]['Enums']["job_status"],"title"?: string | null,"title_key": string,"updated_at"?: string,"work_type"?: Database["public"]['Enums']["job_work_type"] | null
                  }
                  Update: {
                    "application_instructions"?: string | null,"application_method"?: Database["public"]['Enums']["job_application_method"] | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deadline"?: string | null,"deleted_at"?: string | null,"description"?: string | null,"district_id"?: string | null,"expires_at"?: string | null,"governorate_id"?: string | null,"id"?: string,"partner_id"?: string | null,"publisher_id"?: string | null,"publisher_name"?: string | null,"publisher_terms_accepted_at"?: string | null,"rejection_reason_key"?: string | null,"requirements"?: (string)[] | null,"salary_max"?: number | null,"salary_min"?: number | null,"schedule"?: Database["public"]['Enums']["job_schedule"] | null,"status"?: Database["public"]['Enums']["job_status"],"title"?: string | null,"title_key"?: string,"updated_at"?: string,"work_type"?: Database["public"]['Enums']["job_work_type"] | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_opportunities_partner_id_fkey"
      columns: ["partner_id"]
isOneToOne: false
      referencedRelation: "partner_businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"locations": {
                  Row: {
                    "created_at": string,"id": string,"level": Database["public"]['Enums']["location_level"],"name_key": string,"parent_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id": string,"level": Database["public"]['Enums']["location_level"],"name_key": string,"parent_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"level"?: Database["public"]['Enums']["location_level"],"name_key"?: string,"parent_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "locations_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "locations"
      referencedColumns: ["id"]
    }
                  ]
                },"login_events": {
                  Row: {
                    "aal": string | null,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"ip_hash": string | null,"occurred_at": string,"outcome": Database["public"]['Enums']["login_event_outcome"],"staff_id": string | null,"user_agent_hash": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "aal"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"ip_hash"?: string | null,"occurred_at"?: string,"outcome": Database["public"]['Enums']["login_event_outcome"],"staff_id"?: string | null,"user_agent_hash"?: string | null
                  }
                  Update: {
                    "aal"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"ip_hash"?: string | null,"occurred_at"?: string,"outcome"?: Database["public"]['Enums']["login_event_outcome"],"staff_id"?: string | null,"user_agent_hash"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "login_events_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body_key": string,"body_params": Json | null,"category": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deep_link": string | null,"id": string,"priority": Database["public"]['Enums']["notification_priority"] | null,"read": boolean,"title_key": string,"type": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body_key": string,"body_params"?: Json | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deep_link"?: string | null,"id"?: string,"priority"?: Database["public"]['Enums']["notification_priority"] | null,"read"?: boolean,"title_key": string,"type"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "body_key"?: string,"body_params"?: Json | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deep_link"?: string | null,"id"?: string,"priority"?: Database["public"]['Enums']["notification_priority"] | null,"read"?: boolean,"title_key"?: string,"type"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"partner_businesses": {
                  Row: {
                    "category": string,"city": string | null,"contact_phone": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"description": string | null,"display_name": string,"district_id": string | null,"governorate_id": string | null,"id": string,"image_file_ids": (string)[] | null,"latitude": number | null,"longitude": number | null,"owner_id": string | null,"rejection_reason_key": string | null,"reverify_after": string | null,"status": Database["public"]['Enums']["partner_status"],"suspension_reason_key": string | null,"terms_accepted_at": string | null,"updated_at": string,"verification_id": string | null,"verified_at": string | null,"whatsapp": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"city"?: string | null,"contact_phone"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"description"?: string | null,"display_name": string,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string,"image_file_ids"?: (string)[] | null,"latitude"?: number | null,"longitude"?: number | null,"owner_id"?: string | null,"rejection_reason_key"?: string | null,"reverify_after"?: string | null,"status"?: Database["public"]['Enums']["partner_status"],"suspension_reason_key"?: string | null,"terms_accepted_at"?: string | null,"updated_at"?: string,"verification_id"?: string | null,"verified_at"?: string | null,"whatsapp"?: string | null
                  }
                  Update: {
                    "category"?: string,"city"?: string | null,"contact_phone"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"description"?: string | null,"display_name"?: string,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string,"image_file_ids"?: (string)[] | null,"latitude"?: number | null,"longitude"?: number | null,"owner_id"?: string | null,"rejection_reason_key"?: string | null,"reverify_after"?: string | null,"status"?: Database["public"]['Enums']["partner_status"],"suspension_reason_key"?: string | null,"terms_accepted_at"?: string | null,"updated_at"?: string,"verification_id"?: string | null,"verified_at"?: string | null,"whatsapp"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"partner_offers": {
                  Row: {
                    "audience": Database["public"]['Enums']["offer_audience"] | null,"category": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"discount_percent": number,"discount_placeholder": boolean,"discount_type": Database["public"]['Enums']["offer_discount_type"] | null,"discount_value": number | null,"governorate_id": string | null,"id": string,"image_file_ids": (string)[] | null,"partner_id": string,"products": (string)[] | null,"published_at": string | null,"rejection_reason_key": string | null,"review_requested_at": string | null,"status": Database["public"]['Enums']["offer_status"],"terms": string | null,"title": string | null,"title_key": string,"updated_at": string,"valid_from": string | null,"valid_until": string | null,"view_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "audience"?: Database["public"]['Enums']["offer_audience"] | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"discount_percent": number,"discount_placeholder"?: boolean,"discount_type"?: Database["public"]['Enums']["offer_discount_type"] | null,"discount_value"?: number | null,"governorate_id"?: string | null,"id"?: string,"image_file_ids"?: (string)[] | null,"partner_id": string,"products"?: (string)[] | null,"published_at"?: string | null,"rejection_reason_key"?: string | null,"review_requested_at"?: string | null,"status"?: Database["public"]['Enums']["offer_status"],"terms"?: string | null,"title"?: string | null,"title_key": string,"updated_at"?: string,"valid_from"?: string | null,"valid_until"?: string | null,"view_count"?: number
                  }
                  Update: {
                    "audience"?: Database["public"]['Enums']["offer_audience"] | null,"category"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"discount_percent"?: number,"discount_placeholder"?: boolean,"discount_type"?: Database["public"]['Enums']["offer_discount_type"] | null,"discount_value"?: number | null,"governorate_id"?: string | null,"id"?: string,"image_file_ids"?: (string)[] | null,"partner_id"?: string,"products"?: (string)[] | null,"published_at"?: string | null,"rejection_reason_key"?: string | null,"review_requested_at"?: string | null,"status"?: Database["public"]['Enums']["offer_status"],"terms"?: string | null,"title"?: string | null,"title_key"?: string,"updated_at"?: string,"valid_from"?: string | null,"valid_until"?: string | null,"view_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "partner_offers_partner_id_fkey"
      columns: ["partner_id"]
isOneToOne: false
      referencedRelation: "partner_businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"partner_verifications": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"decided_at": string | null,"decided_by": string | null,"document_file_ids": (string)[],"id": string,"partner_id": string,"reason_key": string | null,"status": Database["public"]['Enums']["partner_verification_status"],"submitted_by": string,"updated_at": string,"valid_until": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"document_file_ids"?: (string)[],"id"?: string,"partner_id": string,"reason_key"?: string | null,"status"?: Database["public"]['Enums']["partner_verification_status"],"submitted_by": string,"updated_at"?: string,"valid_until"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"document_file_ids"?: (string)[],"id"?: string,"partner_id"?: string,"reason_key"?: string | null,"status"?: Database["public"]['Enums']["partner_verification_status"],"submitted_by"?: string,"updated_at"?: string,"valid_until"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "partner_verifications_partner_id_fkey"
      columns: ["partner_id"]
isOneToOne: false
      referencedRelation: "partner_businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"permissions": {
                  Row: {
                    "action": string,"id": string,"is_sensitive": boolean,"label_key": string,"module": Database["public"]['Enums']["module_key"],"resource": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"id": string,"is_sensitive"?: boolean,"label_key": string,"module": Database["public"]['Enums']["module_key"],"resource": string
                  }
                  Update: {
                    "action"?: string,"id"?: string,"is_sensitive"?: boolean,"label_key"?: string,"module"?: Database["public"]['Enums']["module_key"],"resource"?: string
                  }
                  Relationships: [
                    
                  ]
                },"policy_versions": {
                  Row: {
                    "created_at": string,"id": string,"key": string,"published_at": string | null,"published_by": string | null,"status": Database["public"]['Enums']["policy_version_status"],"value": NonNullable<Json>,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"key": string,"published_at"?: string | null,"published_by"?: string | null,"status"?: Database["public"]['Enums']["policy_version_status"],"value": NonNullable<Json>,"version": number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"key"?: string,"published_at"?: string | null,"published_by"?: string | null,"status"?: Database["public"]['Enums']["policy_version_status"],"value"?: NonNullable<Json>,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "policy_versions_published_by_fkey"
      columns: ["published_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "city": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"display_name": string,"gender": Database["public"]['Enums']["profile_gender"],"id": string,"marital_status": Database["public"]['Enums']["marital_status"],"phone": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"display_name": string,"gender"?: Database["public"]['Enums']["profile_gender"],"id"?: string,"marital_status"?: Database["public"]['Enums']["marital_status"],"phone"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "city"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deleted_at"?: string | null,"display_name"?: string,"gender"?: Database["public"]['Enums']["profile_gender"],"id"?: string,"marital_status"?: Database["public"]['Enums']["marital_status"],"phone"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_city_fkey"
      columns: ["city"]
isOneToOne: false
      referencedRelation: "locations"
      referencedColumns: ["id"]
    }
                  ]
                },"reports": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"detail": string,"id": string,"kind": Database["public"]['Enums']["report_target_kind"],"reason_key": string,"reporter_id": string,"resolution_key": string | null,"resolved_at": string | null,"resolved_by": string | null,"status": Database["public"]['Enums']["report_status"],"target_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"detail": string,"id"?: string,"kind": Database["public"]['Enums']["report_target_kind"],"reason_key": string,"reporter_id": string,"resolution_key"?: string | null,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: Database["public"]['Enums']["report_status"],"target_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"detail"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["report_target_kind"],"reason_key"?: string,"reporter_id"?: string,"resolution_key"?: string | null,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: Database["public"]['Enums']["report_status"],"target_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"role_permissions": {
                  Row: {
                    "permission_id": string,"role_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "permission_id": string,"role_id": string
                  }
                  Update: {
                    "permission_id"?: string,"role_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "role_permissions_permission_id_fkey"
      columns: ["permission_id"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "role_permissions_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    }
                  ]
                },"roles": {
                  Row: {
                    "id": string,"is_executive": boolean,"is_privileged": boolean,"label_key": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"is_executive"?: boolean,"is_privileged"?: boolean,"label_key": string
                  }
                  Update: {
                    "id"?: string,"is_executive"?: boolean,"is_privileged"?: boolean,"label_key"?: string
                  }
                  Relationships: [
                    
                  ]
                },"saved_items": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"kind": Database["public"]['Enums']["saved_item_kind"],"ref_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"kind": Database["public"]['Enums']["saved_item_kind"],"ref_id": string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"kind"?: Database["public"]['Enums']["saved_item_kind"],"ref_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"sod_rules": {
                  Row: {
                    "actions": (Database["public"]['Enums']["sod_action"])[] | null,"allow_override": boolean,"code": string,"id": string,"kind": Database["public"]['Enums']["sod_rule_kind"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actions"?: (Database["public"]['Enums']["sod_action"])[] | null,"allow_override"?: boolean,"code": string,"id": string,"kind": Database["public"]['Enums']["sod_rule_kind"]
                  }
                  Update: {
                    "actions"?: (Database["public"]['Enums']["sod_action"])[] | null,"allow_override"?: boolean,"code"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["sod_rule_kind"]
                  }
                  Relationships: [
                    
                  ]
                },"souk_messages": {
                  Row: {
                    "author_id": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"removed_by": string | null,"reported_by": (string)[],"request_id": string,"status": Database["public"]['Enums']["chat_message_status"],"text": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"removed_by"?: string | null,"reported_by"?: (string)[],"request_id": string,"status"?: Database["public"]['Enums']["chat_message_status"],"text": string,"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"removed_by"?: string | null,"reported_by"?: (string)[],"request_id"?: string,"status"?: Database["public"]['Enums']["chat_message_status"],"text"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "souk_messages_request_id_fkey"
      columns: ["request_id"]
isOneToOne: false
      referencedRelation: "item_requests"
      referencedColumns: ["id"]
    }
                  ]
                },"staff_invitations": {
                  Row: {
                    "accepted_at": string | null,"created_at": string,"email": string,"expires_at": string,"id": string,"invited_by": string,"regions": (string)[],"revoked_at": string | null,"role_id": string,"status": Database["public"]['Enums']["invitation_status"],"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"created_at"?: string,"email": string,"expires_at": string,"id"?: string,"invited_by": string,"regions"?: (string)[],"revoked_at"?: string | null,"role_id": string,"status"?: Database["public"]['Enums']["invitation_status"],"token_hash": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"created_at"?: string,"email"?: string,"expires_at"?: string,"id"?: string,"invited_by"?: string,"regions"?: (string)[],"revoked_at"?: string | null,"role_id"?: string,"status"?: Database["public"]['Enums']["invitation_status"],"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_invitations_invited_by_fkey"
      columns: ["invited_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_invitations_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    }
                  ]
                },"staff_profiles": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"display_name": string,"id": string,"mfa_required": boolean,"status": Database["public"]['Enums']["staff_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"display_name": string,"id"?: string,"mfa_required"?: boolean,"status"?: Database["public"]['Enums']["staff_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"display_name"?: string,"id"?: string,"mfa_required"?: boolean,"status"?: Database["public"]['Enums']["staff_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"staff_role_assignments": {
                  Row: {
                    "created_at": string,"ends_at": string | null,"granted_by": string,"id": string,"reason_key": string,"regions": (string)[],"revoked_at": string | null,"revoked_by": string | null,"role_id": string,"second_approver_id": string | null,"staff_id": string,"starts_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"ends_at"?: string | null,"granted_by": string,"id"?: string,"reason_key": string,"regions"?: (string)[],"revoked_at"?: string | null,"revoked_by"?: string | null,"role_id": string,"second_approver_id"?: string | null,"staff_id": string,"starts_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"ends_at"?: string | null,"granted_by"?: string,"id"?: string,"reason_key"?: string,"regions"?: (string)[],"revoked_at"?: string | null,"revoked_by"?: string | null,"role_id"?: string,"second_approver_id"?: string | null,"staff_id"?: string,"starts_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_role_assignments_granted_by_fkey"
      columns: ["granted_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_revoked_by_fkey"
      columns: ["revoked_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_second_approver_id_fkey"
      columns: ["second_approver_id"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"system_settings": {
                  Row: {
                    "active_policy_version_id": string | null,"key": string,"updated_at": string,"updated_by": string | null,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "active_policy_version_id"?: string | null,"key": string,"updated_at"?: string,"updated_by"?: string | null,"value": NonNullable<Json>
                  }
                  Update: {
                    "active_policy_version_id"?: string | null,"key"?: string,"updated_at"?: string,"updated_by"?: string | null,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "system_settings_active_policy_version_id_fkey"
      columns: ["active_policy_version_id"]
isOneToOne: false
      referencedRelation: "policy_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "system_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"user_roles": {
                  Row: {
                    "data_origin": Database["public"]['Enums']["data_origin"],"granted_at": string,"id": string,"revoked_at": string | null,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data_origin"?: Database["public"]['Enums']["data_origin"],"granted_at"?: string,"id"?: string,"revoked_at"?: string | null,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "data_origin"?: Database["public"]['Enums']["data_origin"],"granted_at"?: string,"id"?: string,"revoked_at"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"volunteer_profiles": {
                  Row: {
                    "availability": (boolean)[] | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"governorate_ids": (string)[] | null,"help_types": (Database["public"]['Enums']["volunteer_help_type"])[] | null,"id": string,"note": string | null,"skill_key": string,"skills": (string)[] | null,"status": Database["public"]['Enums']["volunteer_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "availability"?: (boolean)[] | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"governorate_ids"?: (string)[] | null,"help_types"?: (Database["public"]['Enums']["volunteer_help_type"])[] | null,"id"?: string,"note"?: string | null,"skill_key": string,"skills"?: (string)[] | null,"status"?: Database["public"]['Enums']["volunteer_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "availability"?: (boolean)[] | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"governorate_ids"?: (string)[] | null,"help_types"?: (Database["public"]['Enums']["volunteer_help_type"])[] | null,"id"?: string,"note"?: string | null,"skill_key"?: string,"skills"?: (string)[] | null,"status"?: Database["public"]['Enums']["volunteer_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"volunteer_tasks": {
                  Row: {
                    "accepted_at": string | null,"cancelled_at": string | null,"completed_at": string | null,"completion_score": number | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"declined_at": string | null,"governorate_id": string,"id": string,"kind": Database["public"]['Enums']["volunteer_task_kind"],"rated_by": string | null,"rating_note": string | null,"reason_key": string | null,"report": string | null,"reviewed_at": string | null,"status": Database["public"]['Enums']["volunteer_task_status"],"timeliness_score": number | null,"title_key": string,"updated_at": string,"volunteer_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"cancelled_at"?: string | null,"completed_at"?: string | null,"completion_score"?: number | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"declined_at"?: string | null,"governorate_id": string,"id"?: string,"kind": Database["public"]['Enums']["volunteer_task_kind"],"rated_by"?: string | null,"rating_note"?: string | null,"reason_key"?: string | null,"report"?: string | null,"reviewed_at"?: string | null,"status"?: Database["public"]['Enums']["volunteer_task_status"],"timeliness_score"?: number | null,"title_key": string,"updated_at"?: string,"volunteer_id": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"cancelled_at"?: string | null,"completed_at"?: string | null,"completion_score"?: number | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"declined_at"?: string | null,"governorate_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["volunteer_task_kind"],"rated_by"?: string | null,"rating_note"?: string | null,"reason_key"?: string | null,"report"?: string | null,"reviewed_at"?: string | null,"status"?: Database["public"]['Enums']["volunteer_task_status"],"timeliness_score"?: number | null,"title_key"?: string,"updated_at"?: string,"volunteer_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "volunteer_tasks_volunteer_id_fkey"
      columns: ["volunteer_id"]
isOneToOne: false
      referencedRelation: "volunteer_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"webhook_events": {
                  Row: {
                    "event_id": string,"id": string,"payload_hash": string,"provider": string,"received_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"id"?: string,"payload_hash": string,"provider": string,"received_at"?: string
                  }
                  Update: {
                    "event_id"?: string,"id"?: string,"payload_hash"?: string,"provider"?: string,"received_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"wedding_agreements": {
                  Row: {
                    "acknowledgements": (string)[],"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"group_id": string,"id": string,"summary_key": string,"updated_at": string,"version_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "acknowledgements"?: (string)[],"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id": string,"id"?: string,"summary_key": string,"updated_at"?: string,"version_id": string
                  }
                  Update: {
                    "acknowledgements"?: (string)[],"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id"?: string,"id"?: string,"summary_key"?: string,"updated_at"?: string,"version_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_agreements_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_agreements_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_agreements_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_agreements_version_id_fkey"
      columns: ["version_id"]
isOneToOne: false
      referencedRelation: "wedding_budgets"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_budget_items": {
                  Row: {
                    "amount": number,"category": Database["public"]['Enums']["wedding_budget_category"],"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"group_id": string,"id": string,"label_key": string,"member_id": string | null,"offer_id": string | null,"scope": Database["public"]['Enums']["wedding_budget_scope"],"updated_at": string,"version_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category": Database["public"]['Enums']["wedding_budget_category"],"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id": string,"id"?: string,"label_key": string,"member_id"?: string | null,"offer_id"?: string | null,"scope"?: Database["public"]['Enums']["wedding_budget_scope"],"updated_at"?: string,"version_id": string
                  }
                  Update: {
                    "amount"?: number,"category"?: Database["public"]['Enums']["wedding_budget_category"],"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id"?: string,"id"?: string,"label_key"?: string,"member_id"?: string | null,"offer_id"?: string | null,"scope"?: Database["public"]['Enums']["wedding_budget_scope"],"updated_at"?: string,"version_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_budget_items_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_budget_items_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_budget_items_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_budget_items_version_id_fkey"
      columns: ["version_id"]
isOneToOne: false
      referencedRelation: "wedding_budgets"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_budgets": {
                  Row: {
                    "adopted_at": string | null,"created_at": string,"custom_shares": NonNullable<Json>,"data_origin": Database["public"]['Enums']["data_origin"],"group_id": string,"id": string,"split_mode": Database["public"]['Enums']["wedding_split_mode"],"status": Database["public"]['Enums']["wedding_budget_version_status"],"updated_at": string,"version": number,"weights": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "adopted_at"?: string | null,"created_at"?: string,"custom_shares"?: NonNullable<Json>,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id": string,"id"?: string,"split_mode"?: Database["public"]['Enums']["wedding_split_mode"],"status"?: Database["public"]['Enums']["wedding_budget_version_status"],"updated_at"?: string,"version": number,"weights"?: NonNullable<Json>
                  }
                  Update: {
                    "adopted_at"?: string | null,"created_at"?: string,"custom_shares"?: NonNullable<Json>,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id"?: string,"id"?: string,"split_mode"?: Database["public"]['Enums']["wedding_split_mode"],"status"?: Database["public"]['Enums']["wedding_budget_version_status"],"updated_at"?: string,"version"?: number,"weights"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_budgets_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_budgets_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_budgets_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_invitations": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"group_id": string,"id": string,"invitee_id": string,"inviter_id": string,"status": Database["public"]['Enums']["group_invitation_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id": string,"id"?: string,"invitee_id": string,"inviter_id": string,"status"?: Database["public"]['Enums']["group_invitation_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id"?: string,"id"?: string,"invitee_id"?: string,"inviter_id"?: string,"status"?: Database["public"]['Enums']["group_invitation_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_invitations_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_invitations_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_invitations_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_join_requests": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"decided_at": string | null,"decided_by": string | null,"display_name_consent": boolean,"group_id": string,"id": string,"message": string,"reason_key": string | null,"status": Database["public"]['Enums']["wedding_join_request_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"display_name_consent"?: boolean,"group_id": string,"id"?: string,"message": string,"reason_key"?: string | null,"status"?: Database["public"]['Enums']["wedding_join_request_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"decided_by"?: string | null,"display_name_consent"?: boolean,"group_id"?: string,"id"?: string,"message"?: string,"reason_key"?: string | null,"status"?: Database["public"]['Enums']["wedding_join_request_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_join_requests_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_join_requests_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_join_requests_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_messages": {
                  Row: {
                    "author_id": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"group_id": string,"id": string,"removed_by": string | null,"reported_by": (string)[],"status": Database["public"]['Enums']["chat_message_status"],"text": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id": string,"id"?: string,"removed_by"?: string | null,"reported_by"?: (string)[],"status"?: Database["public"]['Enums']["chat_message_status"],"text": string,"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id"?: string,"id"?: string,"removed_by"?: string | null,"reported_by"?: (string)[],"status"?: Database["public"]['Enums']["chat_message_status"],"text"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_messages_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_messages_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_messages_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_mutes": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"group_id": string,"id": string,"muted_by": string,"until": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id": string,"id"?: string,"muted_by": string,"until"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"group_id"?: string,"id"?: string,"muted_by"?: string,"until"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_mutes_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_mutes_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_mutes_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_participants": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"display_name_consent": boolean,"group_id": string,"id": string,"joined_at": string,"role": Database["public"]['Enums']["wedding_group_role"],"status": Database["public"]['Enums']["wedding_member_status"],"updated_at": string,"user_id": string,"withdrawn_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"display_name_consent"?: boolean,"group_id": string,"id"?: string,"joined_at"?: string,"role"?: Database["public"]['Enums']["wedding_group_role"],"status"?: Database["public"]['Enums']["wedding_member_status"],"updated_at"?: string,"user_id": string,"withdrawn_at"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"display_name_consent"?: boolean,"group_id"?: string,"id"?: string,"joined_at"?: string,"role"?: Database["public"]['Enums']["wedding_group_role"],"status"?: Database["public"]['Enums']["wedding_member_status"],"updated_at"?: string,"user_id"?: string,"withdrawn_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_participants_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_participants_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_participants_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_polls": {
                  Row: {
                    "created_at": string,"created_by_id": string,"data_origin": Database["public"]['Enums']["data_origin"],"deadline": string,"group_id": string,"id": string,"kind": Database["public"]['Enums']["wedding_poll_kind"],"options": NonNullable<Json>,"question_key": string,"quorum_percent": number,"status": Database["public"]['Enums']["wedding_poll_status"],"tie_break": Database["public"]['Enums']["wedding_tie_break_rule"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by_id": string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deadline": string,"group_id": string,"id"?: string,"kind": Database["public"]['Enums']["wedding_poll_kind"],"options": NonNullable<Json>,"question_key": string,"quorum_percent": number,"status"?: Database["public"]['Enums']["wedding_poll_status"],"tie_break": Database["public"]['Enums']["wedding_tie_break_rule"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by_id"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"deadline"?: string,"group_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["wedding_poll_kind"],"options"?: NonNullable<Json>,"question_key"?: string,"quorum_percent"?: number,"status"?: Database["public"]['Enums']["wedding_poll_status"],"tie_break"?: Database["public"]['Enums']["wedding_tie_break_rule"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_polls_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_polls_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_polls_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_service_requests": {
                  Row: {
                    "category_key": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"decided_at": string | null,"group_id": string,"id": string,"message": string,"partner_id": string,"reply": string | null,"status": Database["public"]['Enums']["wedding_service_request_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_key": string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"group_id": string,"id"?: string,"message": string,"partner_id": string,"reply"?: string | null,"status"?: Database["public"]['Enums']["wedding_service_request_status"],"updated_at"?: string
                  }
                  Update: {
                    "category_key"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"decided_at"?: string | null,"group_id"?: string,"id"?: string,"message"?: string,"partner_id"?: string,"reply"?: string | null,"status"?: Database["public"]['Enums']["wedding_service_request_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_service_requests_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "group_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_service_requests_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "my_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_service_requests_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "public_weddings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_service_requests_partner_id_fkey"
      columns: ["partner_id"]
isOneToOne: false
      referencedRelation: "partner_businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_shares": {
                  Row: {
                    "approved": boolean,"approved_at": string | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"updated_at": string,"user_id": string,"version_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved"?: boolean,"approved_at"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"updated_at"?: string,"user_id": string,"version_id": string
                  }
                  Update: {
                    "approved"?: boolean,"approved_at"?: string | null,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"updated_at"?: string,"user_id"?: string,"version_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_shares_version_id_fkey"
      columns: ["version_id"]
isOneToOne: false
      referencedRelation: "wedding_budgets"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_votes": {
                  Row: {
                    "cast_at": string,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"option_id": string,"poll_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cast_at"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"option_id": string,"poll_id": string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "cast_at"?: string,"created_at"?: string,"data_origin"?: Database["public"]['Enums']["data_origin"],"id"?: string,"option_id"?: string,"poll_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_votes_poll_id_fkey"
      columns: ["poll_id"]
isOneToOne: false
      referencedRelation: "wedding_polls"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "my_permissions": {
                  Row: {
                    "permission_id": string,"regions": (string)[]
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "role_permissions_permission_id_fkey"
      columns: ["permission_id"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["id"]
    }
                  ]
                },"my_reports": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"detail": string,"id": string,"kind": Database["public"]['Enums']["report_target_kind"],"reason_key": string,"reporter_id": string,"resolution_key": string | null,"resolved_at": string | null,"resolved_by": string | null,"status": Database["public"]['Enums']["report_status"],"target_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                           "created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"detail"?: string | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["report_target_kind"] | null,"reason_key"?: string | null,"reporter_id"?: string | null,"resolution_key"?: string | null,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: Database["public"]['Enums']["report_status"] | null,"target_id"?: string | null,"updated_at"?: string | null
                         }
                        Update: {
                           "created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"detail"?: string | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["report_target_kind"] | null,"reason_key"?: string | null,"reporter_id"?: string | null,"resolution_key"?: string | null,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: Database["public"]['Enums']["report_status"] | null,"target_id"?: string | null,"updated_at"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"my_role_assignments": {
                  Row: {
                    "created_at": string,"ends_at": string | null,"granted_by": string,"id": string,"reason_key": string,"regions": (string)[],"revoked_at": string | null,"revoked_by": string | null,"role_id": string,"second_approver_id": string | null,"staff_id": string,"starts_at": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "staff_role_assignments_granted_by_fkey"
      columns: ["granted_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_revoked_by_fkey"
      columns: ["revoked_by"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_second_approver_id_fkey"
      columns: ["second_approver_id"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_role_assignments_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"my_saves": {
                  Row: {
                    "created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"id": string,"kind": Database["public"]['Enums']["saved_item_kind"],"ref_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["saved_item_kind"] | null,"ref_id"?: string | null,"updated_at"?: string | null,"user_id"?: string | null
                         }
                        Update: {
                           "created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["saved_item_kind"] | null,"ref_id"?: string | null,"updated_at"?: string | null,"user_id"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"my_volunteer_tasks": {
                  Row: {
                    "accepted_at": string | null,"cancelled_at": string | null,"completed_at": string | null,"completion_score": number | null,"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"declined_at": string | null,"governorate_id": string,"id": string,"kind": Database["public"]['Enums']["volunteer_task_kind"],"rated_by": string | null,"rating_note": string | null,"reason_key": string | null,"report": string | null,"reviewed_at": string | null,"status": Database["public"]['Enums']["volunteer_task_status"],"timeliness_score": number | null,"title_key": string,"updated_at": string,"volunteer_id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "accepted_at"?: string | null,"cancelled_at"?: string | null,"completed_at"?: string | null,"completion_score"?: number | null,"created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"declined_at"?: string | null,"governorate_id"?: string | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["volunteer_task_kind"] | null,"rated_by"?: string | null,"rating_note"?: string | null,"reason_key"?: string | null,"report"?: string | null,"reviewed_at"?: string | null,"status"?: Database["public"]['Enums']["volunteer_task_status"] | null,"timeliness_score"?: number | null,"title_key"?: string | null,"updated_at"?: string | null,"volunteer_id"?: string | null
                         }
                        Update: {
                           "accepted_at"?: string | null,"cancelled_at"?: string | null,"completed_at"?: string | null,"completion_score"?: number | null,"created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"declined_at"?: string | null,"governorate_id"?: string | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["volunteer_task_kind"] | null,"rated_by"?: string | null,"rating_note"?: string | null,"reason_key"?: string | null,"report"?: string | null,"reviewed_at"?: string | null,"status"?: Database["public"]['Enums']["volunteer_task_status"] | null,"timeliness_score"?: number | null,"title_key"?: string | null,"updated_at"?: string | null,"volunteer_id"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "volunteer_tasks_volunteer_id_fkey"
      columns: ["volunteer_id"]
isOneToOne: false
      referencedRelation: "volunteer_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"my_weddings": {
                  Row: {
                    "agreement_id": string | null,"alternate_date": string | null,"budget_version": number | null,"cancellation_reason_key": string | null,"capacity": number,"city": string | null,"co_organizer_ids": (string)[],"created_at": string,"data_origin": Database["public"]['Enums']["data_origin"],"deleted_at": string | null,"description": string | null,"description_key": string | null,"district_id": string | null,"governorate_id": string | null,"id": string,"max_group_size": number | null,"organizer_id": string | null,"scheduled_date": string,"status": Database["public"]['Enums']["wedding_status"],"target_count": number | null,"title": string | null,"title_key": string,"updated_at": string,"withdrawal_policy_version": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "agreement_id"?: string | null,"alternate_date"?: string | null,"budget_version"?: number | null,"cancellation_reason_key"?: string | null,"capacity"?: number | null,"city"?: string | null,"co_organizer_ids"?: (string)[] | null,"created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"deleted_at"?: string | null,"description"?: string | null,"description_key"?: string | null,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string | null,"max_group_size"?: number | null,"organizer_id"?: string | null,"scheduled_date"?: string | null,"status"?: Database["public"]['Enums']["wedding_status"] | null,"target_count"?: number | null,"title"?: string | null,"title_key"?: string | null,"updated_at"?: string | null,"withdrawal_policy_version"?: string | null
                         }
                        Update: {
                           "agreement_id"?: string | null,"alternate_date"?: string | null,"budget_version"?: number | null,"cancellation_reason_key"?: string | null,"capacity"?: number | null,"city"?: string | null,"co_organizer_ids"?: (string)[] | null,"created_at"?: string | null,"data_origin"?: Database["public"]['Enums']["data_origin"] | null,"deleted_at"?: string | null,"description"?: string | null,"description_key"?: string | null,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string | null,"max_group_size"?: number | null,"organizer_id"?: string | null,"scheduled_date"?: string | null,"status"?: Database["public"]['Enums']["wedding_status"] | null,"target_count"?: number | null,"title"?: string | null,"title_key"?: string | null,"updated_at"?: string | null,"withdrawal_policy_version"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_articles": {
                  Row: {
                    "category": string | null,"id": string,"reading_minutes": number | null,"reviewed_at": string | null,"slug": string,"summary_key": string | null,"title_key": string
                  }
                  ComputedFields: never
                  Insert: {
                           "category"?: string | null,"id"?: string | null,"reading_minutes"?: number | null,"reviewed_at"?: string | null,"slug"?: string | null,"summary_key"?: string | null,"title_key"?: string | null
                         }
                        Update: {
                           "category"?: string | null,"id"?: string | null,"reading_minutes"?: number | null,"reviewed_at"?: string | null,"slug"?: string | null,"summary_key"?: string | null,"title_key"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_impact": {
                  Row: {
                    "count": number | null,"metric": string | null,"total": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"public_offers": {
                  Row: {
                    "category": string | null,"discount_percent": number,"discount_placeholder": boolean,"discount_type": Database["public"]['Enums']["offer_discount_type"] | null,"governorate_id": string | null,"id": string,"partner_id": string,"title": string | null,"title_key": string,"valid_until": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "partner_offers_partner_id_fkey"
      columns: ["partner_id"]
isOneToOne: false
      referencedRelation: "partner_businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"public_programs": {
                  Row: {
                    "currency": string,"description_key": string,"id": string,"kind": Database["public"]['Enums']["program_kind"] | null,"max_amount": number,"min_amount": number,"name_key": string
                  }
                  ComputedFields: never
                  Insert: {
                           "currency"?: string | null,"description_key"?: string | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["program_kind"] | null,"max_amount"?: number | null,"min_amount"?: number | null,"name_key"?: string | null
                         }
                        Update: {
                           "currency"?: string | null,"description_key"?: string | null,"id"?: string | null,"kind"?: Database["public"]['Enums']["program_kind"] | null,"max_amount"?: number | null,"min_amount"?: number | null,"name_key"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_settings": {
                  Row: {
                    "key": string,"updated_at": string,"value": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                           "key"?: string | null,"updated_at"?: string | null,"value"?: never
                         }
                        Update: {
                           "key"?: string | null,"updated_at"?: string | null,"value"?: never
                         }
                        Relationships: [
                    
                  ]
                },"public_weddings": {
                  Row: {
                    "capacity": number,"district_id": string | null,"governorate_id": string | null,"id": string,"scheduled_month": string | null,"status": Database["public"]['Enums']["wedding_status"],"title": string | null,"title_key": string
                  }
                  ComputedFields: never
                  Insert: {
                           "capacity"?: number | null,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string | null,"scheduled_month"?: never,"status"?: Database["public"]['Enums']["wedding_status"] | null,"title"?: string | null,"title_key"?: string | null
                         }
                        Update: {
                           "capacity"?: number | null,"district_id"?: string | null,"governorate_id"?: string | null,"id"?: string | null,"scheduled_month"?: never,"status"?: Database["public"]['Enums']["wedding_status"] | null,"title"?: string | null,"title_key"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "append_my_audit":
{ Args: { "p_action": string,"p_meta"?: Json,"p_target": string }; Returns: string
                           },
"confirm_disbursement_received":
{ Args: { "p_disbursement_id": string,"p_note": string,"p_outcome": string }; Returns: Json
                           },
"consume_rate_limit":
{ Args: { "p_key": string,"p_limit": number,"p_window_seconds": number }; Returns: Json
                           },
"create_donation_intent":
{ Args: { "p_amount": number,"p_anonymous": boolean,"p_idempotency_key": string,"p_note": string,"p_program_id": string }; Returns: Json
                           },
"expire_offers":
{ Args: { "p_now"?: string }; Returns: Json
                           },
"export_my_data":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_application_timeline":
{ Args: { "p_application_id": string }; Returns: {
              "action": string,"created_at": string,"id": string,"to_status": string
            }[]
                           },
"record_webhook_event":
{ Args: { "p_event_id": string,"p_payload_hash": string,"p_provider": string }; Returns: boolean
                           },
"request_account_deletion":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"submit_application":
{ Args: { "p_consent_version": string,"p_documents": Json,"p_evaluation": Json,"p_fingerprints": Json,"p_notes": string,"p_payload": Json,"p_program_id": string,"p_requested_amount": number }; Returns: Json
                           },
"verify_audit_chain":
{ Args: Record<PropertyKey, never>; Returns: Json
                           }
          }
          Enums: {
            "access_grant_status": "requested"|"active"|"expired"|"revoked","admin_role": "super_admin"|"platform_admin"|"operations_manager"|"assistance_reviewer"|"financial_reviewer"|"finance_officer"|"partner_manager"|"wedding_manager"|"content_manager"|"volunteer_manager"|"customer_support"|"auditor","ambassador_application_status": "pending"|"approved"|"rejected","ambassador_task_kind": "nominate_partner"|"activity_photos","ambassador_task_status": "assigned"|"submitted"|"accepted"|"rejected","app_role": "guest"|"member"|"applicant"|"donor"|"partner_owner"|"ambassador"|"volunteer","appeal_record_status": "pending"|"resolved","appeal_status": "none"|"open"|"resolved","application_document_kind": "identity"|"income_proof"|"engagement_proof"|"other","application_status": "draft"|"submitted"|"under_review"|"info_required"|"committee_review"|"approved"|"rejected"|"waitlisted"|"suspended"|"withdrawn"|"closed","chat_message_status": "visible"|"reported"|"removed","checklist_item_state": "purchased"|"available"|"needed"|"optional","consent_kind": "terms"|"privacy"|"processing"|"verification"|"publication","data_origin": "demo"|"real","disbursement_axis_status": "none"|"proposed"|"approved"|"paid_recorded"|"confirmed","donation_status": "pending"|"confirmed"|"declined"|"intent_created"|"provider_pending"|"provider_confirmed"|"verified"|"cancelled","finance_disbursement_status": "pending"|"proposed"|"approved"|"paid_recorded"|"confirmed"|"disputed"|"rejected","fingerprint_kind": "identity"|"phone"|"document","group_invitation_status": "pending"|"accepted"|"declined"|"revoked","invitation_status": "pending"|"accepted"|"expired"|"revoked","job_application_method": "in_app"|"external_instructions","job_application_status": "submitted"|"viewed"|"shortlisted"|"rejected"|"hired"|"withdrawn","job_schedule": "full_time"|"part_time"|"shifts"|"flexible","job_status": "draft"|"open"|"closed"|"pending_review"|"expired"|"rejected","job_work_type": "daily"|"professional"|"freelance"|"internship","location_level": "governorate"|"district"|"area","login_event_outcome": "success"|"failure","marital_status": "single"|"engaged"|"married"|"divorced"|"widowed","module_key": "auth"|"rbac"|"dashboard"|"assist"|"reviews"|"fin"|"weddings"|"partners"|"souk"|"jobs"|"volunteers"|"cms"|"users"|"report"|"notifications"|"audit"|"settings","notification_priority": "low"|"normal"|"high"|"urgent","offer_audience": "everyone"|"beneficiaries"|"engaged","offer_discount_type": "percent"|"fixed"|"gift"|"service","offer_status": "draft"|"active"|"expired"|"in_review"|"approved"|"rejected"|"cancelled","partner_status": "draft"|"verified"|"suspended"|"pending_verification"|"rejected"|"expired","partner_verification_status": "pending"|"verified"|"rejected"|"expired","plan_category": "mahr"|"housing"|"furniture"|"appliances"|"clothing"|"gold"|"ceremony"|"photography"|"hospitality"|"extra","policy_version_status": "draft"|"published"|"superseded","profile_gender": "male"|"female"|"unspecified","program_kind": "grant"|"partial"|"qard_hasan"|"in_kind"|"donor_contribution","program_status": "draft"|"open"|"closed"|"archived","report_status": "open"|"reviewing"|"resolved"|"dismissed","report_target_kind": "offer"|"souk_item"|"souk_chat_message"|"job","saved_item_kind": "offer"|"job"|"article","sod_action": "disbursement.approve"|"review.cast_vote"|"export.approve"|"role.grant","sod_rule_kind": "distinct-actors"|"exclusive-role"|"two-person"|"conflict-self"|"conflict-related","souk_condition": "new"|"good"|"acceptable","souk_delivery_method": "self_pickup"|"donor_delivers"|"volunteer_help","souk_request_status": "pending"|"accepted"|"rejected"|"cancelled"|"handed_over","souk_status": "available"|"reserved"|"claimed"|"draft"|"pending_review"|"handed_over"|"withdrawn"|"expired"|"rejected","staff_status": "invited"|"active"|"suspended"|"disabled","volunteer_help_type": "donation_delivery"|"wedding_coordination"|"partner_visits","volunteer_status": "active"|"inactive","volunteer_task_kind": "donation_delivery"|"wedding_coordination"|"partner_visits","volunteer_task_status": "assigned"|"accepted"|"declined"|"completed"|"reviewed"|"cancelled","wedding_budget_category": "hall"|"artists"|"baraa"|"sound_light"|"water_drinks"|"hospitality"|"organization"|"clothing"|"other","wedding_budget_scope": "shared"|"individual","wedding_budget_version_status": "draft"|"adopted"|"superseded","wedding_group_role": "organizer"|"co_organizer"|"member","wedding_join_request_status": "pending"|"approved"|"rejected","wedding_member_status": "active"|"withdrawn"|"removed","wedding_poll_kind": "date"|"venue"|"other","wedding_poll_status": "open"|"closed","wedding_service_request_status": "sent"|"accepted"|"declined"|"cancelled","wedding_split_mode": "equal"|"weighted"|"custom","wedding_status": "draft"|"open"|"closed"|"completed"|"planning"|"agreed"|"cancelled","wedding_tie_break_rule": "organizer_vote"|"option_order"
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
            "access_grant_status": ["requested", "active", "expired", "revoked"],"admin_role": ["super_admin", "platform_admin", "operations_manager", "assistance_reviewer", "financial_reviewer", "finance_officer", "partner_manager", "wedding_manager", "content_manager", "volunteer_manager", "customer_support", "auditor"],"ambassador_application_status": ["pending", "approved", "rejected"],"ambassador_task_kind": ["nominate_partner", "activity_photos"],"ambassador_task_status": ["assigned", "submitted", "accepted", "rejected"],"app_role": ["guest", "member", "applicant", "donor", "partner_owner", "ambassador", "volunteer"],"appeal_record_status": ["pending", "resolved"],"appeal_status": ["none", "open", "resolved"],"application_document_kind": ["identity", "income_proof", "engagement_proof", "other"],"application_status": ["draft", "submitted", "under_review", "info_required", "committee_review", "approved", "rejected", "waitlisted", "suspended", "withdrawn", "closed"],"chat_message_status": ["visible", "reported", "removed"],"checklist_item_state": ["purchased", "available", "needed", "optional"],"consent_kind": ["terms", "privacy", "processing", "verification", "publication"],"data_origin": ["demo", "real"],"disbursement_axis_status": ["none", "proposed", "approved", "paid_recorded", "confirmed"],"donation_status": ["pending", "confirmed", "declined", "intent_created", "provider_pending", "provider_confirmed", "verified", "cancelled"],"finance_disbursement_status": ["pending", "proposed", "approved", "paid_recorded", "confirmed", "disputed", "rejected"],"fingerprint_kind": ["identity", "phone", "document"],"group_invitation_status": ["pending", "accepted", "declined", "revoked"],"invitation_status": ["pending", "accepted", "expired", "revoked"],"job_application_method": ["in_app", "external_instructions"],"job_application_status": ["submitted", "viewed", "shortlisted", "rejected", "hired", "withdrawn"],"job_schedule": ["full_time", "part_time", "shifts", "flexible"],"job_status": ["draft", "open", "closed", "pending_review", "expired", "rejected"],"job_work_type": ["daily", "professional", "freelance", "internship"],"location_level": ["governorate", "district", "area"],"login_event_outcome": ["success", "failure"],"marital_status": ["single", "engaged", "married", "divorced", "widowed"],"module_key": ["auth", "rbac", "dashboard", "assist", "reviews", "fin", "weddings", "partners", "souk", "jobs", "volunteers", "cms", "users", "report", "notifications", "audit", "settings"],"notification_priority": ["low", "normal", "high", "urgent"],"offer_audience": ["everyone", "beneficiaries", "engaged"],"offer_discount_type": ["percent", "fixed", "gift", "service"],"offer_status": ["draft", "active", "expired", "in_review", "approved", "rejected", "cancelled"],"partner_status": ["draft", "verified", "suspended", "pending_verification", "rejected", "expired"],"partner_verification_status": ["pending", "verified", "rejected", "expired"],"plan_category": ["mahr", "housing", "furniture", "appliances", "clothing", "gold", "ceremony", "photography", "hospitality", "extra"],"policy_version_status": ["draft", "published", "superseded"],"profile_gender": ["male", "female", "unspecified"],"program_kind": ["grant", "partial", "qard_hasan", "in_kind", "donor_contribution"],"program_status": ["draft", "open", "closed", "archived"],"report_status": ["open", "reviewing", "resolved", "dismissed"],"report_target_kind": ["offer", "souk_item", "souk_chat_message", "job"],"saved_item_kind": ["offer", "job", "article"],"sod_action": ["disbursement.approve", "review.cast_vote", "export.approve", "role.grant"],"sod_rule_kind": ["distinct-actors", "exclusive-role", "two-person", "conflict-self", "conflict-related"],"souk_condition": ["new", "good", "acceptable"],"souk_delivery_method": ["self_pickup", "donor_delivers", "volunteer_help"],"souk_request_status": ["pending", "accepted", "rejected", "cancelled", "handed_over"],"souk_status": ["available", "reserved", "claimed", "draft", "pending_review", "handed_over", "withdrawn", "expired", "rejected"],"staff_status": ["invited", "active", "suspended", "disabled"],"volunteer_help_type": ["donation_delivery", "wedding_coordination", "partner_visits"],"volunteer_status": ["active", "inactive"],"volunteer_task_kind": ["donation_delivery", "wedding_coordination", "partner_visits"],"volunteer_task_status": ["assigned", "accepted", "declined", "completed", "reviewed", "cancelled"],"wedding_budget_category": ["hall", "artists", "baraa", "sound_light", "water_drinks", "hospitality", "organization", "clothing", "other"],"wedding_budget_scope": ["shared", "individual"],"wedding_budget_version_status": ["draft", "adopted", "superseded"],"wedding_group_role": ["organizer", "co_organizer", "member"],"wedding_join_request_status": ["pending", "approved", "rejected"],"wedding_member_status": ["active", "withdrawn", "removed"],"wedding_poll_kind": ["date", "venue", "other"],"wedding_poll_status": ["open", "closed"],"wedding_service_request_status": ["sent", "accepted", "declined", "cancelled"],"wedding_split_mode": ["equal", "weighted", "custom"],"wedding_status": ["draft", "open", "closed", "completed", "planning", "agreed", "cancelled"],"wedding_tie_break_rule": ["organizer_vote", "option_order"]
          }
        }
} as const
