import type { ClaimStatus, ClaimDocumentType } from '@/lib/api/types/claims.types'

export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  DISPUTED: 'Disputed',
}

export const CLAIM_DOC_LABELS: Record<ClaimDocumentType, string> = {
  NPWP: 'NPWP',
  NIB: 'NIB',
  SIUP: 'SIUP',
  AKTA_PENDIRIAN: 'Akta Pendirian',
  AKTA_PERUBAHAN: 'Akta Perubahan',
  KTP_DIREKTUR: 'KTP Direktur',
  SURAT_KUASA: 'Surat Kuasa',
  OTHER: 'Other',
}

export function claimStatusVariant(status: ClaimStatus): 'gray' | 'soft' | 'warning' | 'success' | 'error' {
  switch (status) {
    case 'DRAFT': return 'gray'
    case 'SUBMITTED':
    case 'UNDER_REVIEW':
    case 'DISPUTED': return 'warning'
    case 'APPROVED': return 'success'
    case 'REJECTED': return 'error'
    default: return 'gray'
  }
}
