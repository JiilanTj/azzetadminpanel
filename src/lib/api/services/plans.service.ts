import { apiClient } from '../client'
import type { APIResponse } from '../types/shared.types'
import type {
  PlanResponse,
  CreatePlanRequest,
  UpdatePlanRequest,
  SetFeatureRequest,
  PlanMessageResponse,
  FeatureResponse,
} from '../types/plans.types'

export const plansService = {
  /**
   * Get all plans (including inactive).
   */
  getPlans: () =>
    apiClient
      .get('admin/plans')
      .json<APIResponse<PlanResponse[]>>()
      .then(r => r.data),

  /**
   * Get a specific plan by ID including its features.
   */
  getPlanById: (id: string) =>
    apiClient
      .get(`admin/plans/${id}`)
      .json<APIResponse<PlanResponse>>()
      .then(r => r.data),

  /**
   * Create a new plan.
   */
  createPlan: (body: CreatePlanRequest) =>
    apiClient
      .post('admin/plans', { json: body })
      .json<APIResponse<PlanResponse>>()
      .then(r => r.data),

  /**
   * Update an existing plan.
   */
  updatePlan: (id: string, body: UpdatePlanRequest) =>
    apiClient
      .patch(`admin/plans/${id}`, { json: body })
      .json<APIResponse<PlanMessageResponse>>()
      .then(r => r.data),

  /**
   * Soft delete a plan.
   */
  deletePlan: (id: string) =>
    apiClient
      .delete(`admin/plans/${id}`)
      .json<APIResponse<PlanMessageResponse>>()
      .then(r => r.data),

  /**
   * Set or update a feature for a plan.
   */
  setPlanFeature: (id: string, body: SetFeatureRequest) =>
    apiClient
      .post(`admin/plans/${id}/features`, { json: body })
      .json<APIResponse<FeatureResponse>>()
      .then(r => r.data),

  deletePlanFeature: (id: string, featureKey: string) =>
    apiClient
      .delete(`admin/plans/${id}/features/${encodeURIComponent(featureKey)}`)
      .json<APIResponse<PlanMessageResponse>>()
      .then(r => r.data),
}
