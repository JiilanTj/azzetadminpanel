import { apiClient } from '../client'
import type { APIResponse } from '../types/shared.types'
import type {
  ClaimListItem,
  ClaimDetail,
  ClaimStatsResponse,
  ReviewClaimRequest,
  DocumentViewResponse,
  ClaimAuditEntry,
} from '../types/claims.types'

export const claimsService = {
  list: (params?: { status?: string; limit?: number; offset?: number }) =>
    apiClient
      .get('admin/claims', { searchParams: params })
      .json<APIResponse<ClaimListItem[]>>()
      .then(r => r.data),

  getStats: () =>
    apiClient
      .get('admin/claims/stats')
      .json<APIResponse<ClaimStatsResponse>>()
      .then(r => r.data),

  get: (claimId: string) =>
    apiClient
      .get(`admin/claims/${claimId}`)
      .json<APIResponse<ClaimDetail>>()
      .then(r => r.data),

  assign: (claimId: string) =>
    apiClient
      .post(`admin/claims/${claimId}/assign`)
      .json<APIResponse<{ status: string }>>()
      .then(r => r.data),

  approve: (claimId: string, body?: ReviewClaimRequest) =>
    apiClient
      .post(`admin/claims/${claimId}/approve`, { json: body ?? {} })
      .json<APIResponse<{ status: string }>>()
      .then(r => r.data),

  reject: (claimId: string, body: ReviewClaimRequest) =>
    apiClient
      .post(`admin/claims/${claimId}/reject`, { json: body })
      .json<APIResponse<{ status: string }>>()
      .then(r => r.data),

  getAuditLog: (claimId: string) =>
    apiClient
      .get(`admin/claims/${claimId}/audit`)
      .json<APIResponse<ClaimAuditEntry[]>>()
      .then(r => r.data),

  getDocumentViewUrl: (claimId: string, docId: string) =>
    apiClient
      .get(`admin/claims/${claimId}/documents/${docId}/view`)
      .json<APIResponse<DocumentViewResponse>>()
      .then(r => r.data),
}
