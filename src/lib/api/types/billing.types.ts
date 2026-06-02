export type InvoiceStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'refunded'

export interface InvoiceResponse {
  id: string
  workspace_id: string
  subscription_id: string
  invoice_number: string
  amount: number
  currency: string
  status: InvoiceStatus
  description?: string | null
  due_date: string
  paid_at?: string | null
  created_at: string
}
