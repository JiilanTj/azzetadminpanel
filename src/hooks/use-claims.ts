import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { claimsService } from '@/lib/api/services/claims.service'
import { extractErrorMessage } from '@/lib/api/error'
import { useAuthStore } from '@/stores/auth.store'
import { canAccessClaims } from '@/lib/constants/roles'
import type { ReviewClaimRequest } from '@/lib/api/types/claims.types'

export const claimKeys = {
  all: ['admin', 'claims'] as const,
  list: (status?: string, page?: number) =>
    [...claimKeys.all, 'list', status ?? 'ALL', page ?? 1] as const,
  stats: () => [...claimKeys.all, 'stats'] as const,
  detail: (id: string) => [...claimKeys.all, 'detail', id] as const,
}

const CLAIMS_PAGE_SIZE = 20

export function useClaimStats() {
  const role = useAuthStore(s => s.admin?.role)
  return useQuery({
    queryKey: claimKeys.stats(),
    queryFn: () => claimsService.getStats(),
    staleTime: 30_000,
    enabled: canAccessClaims(role),
  })
}

export function useClaims(status?: string, page = 1) {
  return useQuery({
    queryKey: claimKeys.list(status, page),
    queryFn: () =>
      claimsService.list({
        status: status && status !== 'ALL' ? status : undefined,
        limit: CLAIMS_PAGE_SIZE,
        offset: (page - 1) * CLAIMS_PAGE_SIZE,
      }),
  })
}

export { CLAIMS_PAGE_SIZE }

export function useClaim(claimId?: string) {
  return useQuery({
    queryKey: claimKeys.detail(claimId ?? ''),
    queryFn: () => claimsService.get(claimId!),
    enabled: !!claimId,
  })
}

export function useAssignClaim(claimId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => claimsService.assign(claimId!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: claimKeys.all })
      toast.success('Claim assigned — now under review')
    },
    onError: (err) => toast.error('Failed to assign claim', { description: extractErrorMessage(err) }),
  })
}

export function useApproveClaim(claimId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body?: ReviewClaimRequest) => claimsService.approve(claimId!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: claimKeys.all })
      toast.success('Claim approved')
    },
    onError: (err) => toast.error('Failed to approve claim', { description: extractErrorMessage(err) }),
  })
}

export function useRejectClaim(claimId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ReviewClaimRequest) => claimsService.reject(claimId!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: claimKeys.all })
      toast.success('Claim rejected')
    },
    onError: (err) => toast.error('Failed to reject claim', { description: extractErrorMessage(err) }),
  })
}

export function useDocumentViewUrl() {
  return useMutation({
    mutationFn: ({ claimId, docId }: { claimId: string; docId: string }) =>
      claimsService.getDocumentViewUrl(claimId, docId),
    onError: (err) => toast.error('Failed to open document', { description: extractErrorMessage(err) }),
  })
}
