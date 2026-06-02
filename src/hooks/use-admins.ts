import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminsService } from '@/lib/api/services/admins.service'
import { extractErrorMessage } from '@/lib/api/error'
import type { InviteAdminRequest, UpdateAdminRequest } from '@/lib/api/types/admins.types'

export const adminMgmtKeys = {
  all: ['admin', 'admins'] as const,
  list: (page: number, pageSize: number) =>
    [...adminMgmtKeys.all, 'list', page, pageSize] as const,
}

export function useAdmins(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: adminMgmtKeys.list(page, pageSize),
    queryFn: () =>
      adminsService.list({
        limit: pageSize,
        offset: (page - 1) * pageSize,
      }),
  })
}

export function useInviteAdmin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: InviteAdminRequest) => adminsService.invite(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminMgmtKeys.all })
      toast.success('Admin invited successfully')
    },
    onError: (err) =>
      toast.error('Failed to invite admin', { description: extractErrorMessage(err) }),
  })
}

export function useUpdateAdmin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateAdminRequest }) =>
      adminsService.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminMgmtKeys.all })
      toast.success('Admin updated')
    },
    onError: (err) =>
      toast.error('Failed to update admin', { description: extractErrorMessage(err) }),
  })
}

export function useDeleteAdmin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminsService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminMgmtKeys.all })
      toast.success('Admin removed')
    },
    onError: (err) =>
      toast.error('Failed to remove admin', { description: extractErrorMessage(err) }),
  })
}
