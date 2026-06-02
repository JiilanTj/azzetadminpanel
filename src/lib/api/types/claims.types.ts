export type ClaimStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'DISPUTED'

export type ClaimDocumentType =
  | 'NPWP'
  | 'NIB'
  | 'SIUP'
  | 'AKTA_PENDIRIAN'
  | 'AKTA_PERUBAHAN'
  | 'KTP_DIREKTUR'
  | 'SURAT_KUASA'
  | 'OTHER'

export interface ClaimListItem {
  id: string
  entity_id: string
  entity_name: string
  entity_type: string
  status: ClaimStatus
  claimant_name: string
  document_count: number
  created_at: string
  updated_at: string
}

export interface ClaimDocument {
  id: string
  claim_id: string
  document_type: ClaimDocumentType
  file_name: string
  file_size: number
  mime_type: string
  upload_status: string
  created_at: string
}

export interface ClaimAuditEntry {
  id: string
  claim_id: string
  actor_id: string
  actor_type: string
  action: string
  old_status?: string
  new_status?: string
  details?: Record<string, unknown>
  created_at: string
}

export interface ClaimDetail {
  id: string
  entity_id: string
  entity_name: string
  entity_type: string
  status: ClaimStatus
  created_at: string
  updated_at: string
  claimant_user_id: string
  claimant_entity_id: string
  /** Present on list responses only; detail endpoint does not include this field. */
  claimant_name?: string
  reviewer_id?: string
  reviewed_at?: string
  rejection_reason?: string
  dispute_reason?: string
  notes?: string
  documents: ClaimDocument[]
  audit_log: ClaimAuditEntry[]
}

export interface ReviewClaimRequest {
  notes?: string
  rejection_reason?: string
}

export interface ClaimStatsResponse {
  pending: number
}

export interface DocumentViewResponse {
  view_url: string
}
