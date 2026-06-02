export type PlanType = 'free' | 'paid'

export interface FeatureResponse {
  feature_key: string
  feature_type: 'boolean' | 'quota' | 'tier' | string
  value_bool?: boolean
  value_int?: number
  value_text?: string
}

export interface PlanListResponse {
  created_at: string
  description?: string | null
  id: string
  is_active: boolean
  is_trial: boolean
  name: string
  price_monthly: number
  price_yearly: number
  slug: string
  tier: number
  trial_days: number
  type: PlanType
}

export interface PlanResponse extends PlanListResponse {
  features: FeatureResponse[]
  updated_at: string
}

export interface CreatePlanRequest {
  description: string
  is_trial: boolean
  name: string
  price_monthly: number
  price_yearly: number
  slug: string
  tier: number
  trial_days: number
  type: PlanType
}

export interface UpdatePlanRequest {
  description?: string
  is_active?: boolean
  is_trial?: boolean
  name?: string
  price_monthly?: number
  price_yearly?: number
  slug?: string
  tier?: number
  trial_days?: number
  type?: PlanType
}

export interface SetFeatureRequest {
  feature_key: string
  feature_type: 'boolean' | 'quota' | 'tier'
  value_bool?: boolean
  value_int?: number
  value_text?: string
}

export interface PlanMessageResponse {
  message: string
}
