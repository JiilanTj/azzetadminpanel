import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { plansService } from '@/lib/api/services'
import { extractErrorMessage } from '@/lib/api/error'
import type {
  CreatePlanRequest,
  UpdatePlanRequest,
  SetFeatureRequest,
} from '@/lib/api/types'

// -------------------------------------------------------
// Query Keys
// -------------------------------------------------------

export const planKeys = {
  all: ['admin', 'plans'] as const,
  list: () => [...planKeys.all, 'list'] as const,
  detail: (id: string) => [...planKeys.all, 'detail', id] as const,
}


// -------------------------------------------------------
// Hooks
// -------------------------------------------------------

/**
 * Fetch all plans
 */
export function usePlans() {
  return useQuery({
    queryKey: planKeys.list(),
    queryFn: () => plansService.getPlans(),
  })
}

/**
 * Fetch plan by ID
 */
export function usePlan(id: string) {
  return useQuery({
    queryKey: planKeys.detail(id),
    queryFn: () => plansService.getPlanById(id),
    enabled: !!id,
  })
}

/**
 * Create a new plan
 */
export function useCreatePlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreatePlanRequest) => plansService.createPlan(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.list() })
      toast.success('Plan created successfully')
    },
    onError: (err) => {
      const msg = extractErrorMessage(err, 'Failed to create plan.')
      toast.error('Error creating plan', { description: msg })
    },
  })
}

/**
 * Update an existing plan
 */
export function useUpdatePlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlanRequest }) => plansService.updatePlan(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: planKeys.list() })
      queryClient.invalidateQueries({ queryKey: planKeys.detail(variables.id) })
      toast.success('Plan updated successfully')
    },
    onError: (err) => {
      const msg = extractErrorMessage(err, 'Failed to update plan.')
      toast.error('Error updating plan', { description: msg })
    },
  })
}

/**
 * Soft delete a plan
 */
export function useDeletePlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => plansService.deletePlan(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: planKeys.list() })
      queryClient.invalidateQueries({ queryKey: planKeys.detail(id) })
      toast.success('Plan deleted successfully')
    },
    onError: (err) => {
      const msg = extractErrorMessage(err, 'Failed to delete plan.')
      toast.error('Error deleting plan', { description: msg })
    },
  })
}

/**
 * Delete a feature from a plan
 */
export function useDeletePlanFeature() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, featureKey }: { id: string; featureKey: string }) =>
      plansService.deletePlanFeature(id, featureKey),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: planKeys.list() })
      queryClient.invalidateQueries({ queryKey: planKeys.detail(variables.id) })
      toast.success('Plan feature removed')
    },
    onError: (err) => {
      const msg = extractErrorMessage(err, 'Failed to remove plan feature.')
      toast.error('Error removing feature', { description: msg })
    },
  })
}

/**
 * Set or update a feature for a plan
 */
export function useSetPlanFeature() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SetFeatureRequest }) => plansService.setPlanFeature(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: planKeys.list() })
      queryClient.invalidateQueries({ queryKey: planKeys.detail(variables.id) })
      toast.success('Plan feature updated')
    },
    onError: (err) => {
      const msg = extractErrorMessage(err, 'Failed to update plan feature.')
      toast.error('Error updating feature', { description: msg })
    },
  })
}
