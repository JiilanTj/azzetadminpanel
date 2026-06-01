import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { claimsService } from '@/lib/api/services/claims.service'
import { extractErrorMessage } from '@/lib/api/error'
import type { ReviewClaimRequest } from '@/lib/api/types/claims.types'

export const claimKeys = {
  all: ['admin', 'claims'] as const,
  list: (status?: string) => [...claimKeys.all, 'list', status ?? 'ALL'] as const,
  stats: () => [...claimKeys.all, 'stats'] as const,
  detail: (id: string) => [...claimKeys.all, 'detail', id] as const,
}

export function useClaimStats() {
  return useQuery({
    queryKey: claimKeys.stats(),
    queryFn: () => claimsService.getStats(),
    staleTime: 30_000,
  })
}

export function useClaims(status?: string) {
  return useQuery({
    queryKey: claimKeys.list(status),
    queryFn: () =>
      claimsService.list({
        status: status && status !== 'ALL' ? status : undefined,
        limit: 50,
      }),
  })
}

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
