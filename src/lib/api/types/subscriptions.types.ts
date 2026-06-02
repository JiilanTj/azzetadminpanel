export type SubscriptionStatus = 'active' | 'trial' | 'expired' | 'cancelled' | 'pending_payment'

export interface AdminSubscriptionResponse {
  id: string
  workspace_id: string
  plan_id: string
  plan_name?: string | null
  plan_slug?: string | null
  status: SubscriptionStatus
  billing_cycle?: string | null
  started_at: string
  expires_at?: string | null
  trial_ends_at?: string | null
  cancelled_at?: string | null
  created_at: string
}
