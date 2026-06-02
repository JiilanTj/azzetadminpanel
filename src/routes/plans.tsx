import { createRoute } from '@tanstack/react-router'
import { authedLayout } from './_authed'
import { roleMiddleware } from '@/middleware/role.middleware'
import { usePlans, useDeletePlan, useCreatePlan, useUpdatePlan, useSetPlanFeature, useDeletePlanFeature, usePlan } from '@/hooks/use-plans'
import type { PlanResponse } from '@/lib/api/types'
import { PlusIcon, DotsHorizontalIcon, CheckIcon, Cross2Icon } from '@radix-ui/react-icons'
import { formatIDR, cn } from '@/lib/utils'
import { useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CurrencyInput } from '@/components/ui/currency-input'

export const plansRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/plans',
  beforeLoad: roleMiddleware.requirePlansAccess,
  component: PlansPage,
})

function PlansPage() {
  const { data: plans, isLoading, error } = usePlans()
  const deletePlan = useDeletePlan()

  const [editingPlan, setEditingPlan] = useState<PlanResponse | null>(null)
  const [managingFeaturesPlan, setManagingFeaturesPlan] = useState<PlanResponse | null>(null)
  const [deletingPlan, setDeletingPlan] = useState<PlanResponse | null>(null)

  return (
    <div className="p-6 max-w-[1400px] mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--gray-12) tracking-tight">Subscription Plans</h1>
          <p className="text-sm text-(--gray-10) mt-1">Manage platform subscription tiers, pricing, and features.</p>
        </div>
        <CreatePlanDialog>
          <button className="flex items-center gap-2 bg-(--blue-9) hover:bg-(--blue-10) text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
            <PlusIcon className="h-4 w-4" />
            Create Plan
          </button>
        </CreatePlanDialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-(--gray-10)">Loading plans...</div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200">Failed to load plans.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans?.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-2xl bg-surface p-6 shadow-sm border transition-all duration-200 hover:shadow-md",
                plan.tier === 2 ? "border-(--blue-9) ring-1 ring-(--blue-9)/20" : "border-(--gray-4)",
                !plan.is_active && "opacity-60 grayscale"
              )}
            >
              {/* Popular Badge Example */}
              {plan.tier === 2 && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-(--blue-9) text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  MOST POPULAR
                </div>
              )}

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-(--gray-12)">{plan.name}</h3>
                  <p className="text-sm text-(--gray-10) mt-1">{plan.description}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-1.5 rounded-md text-(--gray-9) hover:bg-(--gray-3) transition-colors">
                      <DotsHorizontalIcon className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => setEditingPlan(plan)}>Edit Plan</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setManagingFeaturesPlan(plan)}>Manage Features</DropdownMenuItem>
                    <DropdownMenuItem 
                      destructive
                      onClick={() => setDeletingPlan(plan)}
                    >
                      Delete Plan
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-(--gray-12)">
                    {plan.type === 'free' ? 'Free' : formatIDR(plan.price_monthly)}
                  </span>
                  {plan.type === 'paid' && <span className="text-sm font-medium text-(--gray-10)">/mo</span>}
                </div>
                {plan.type === 'paid' && plan.price_yearly > 0 && (
                  <p className="text-xs text-(--gray-9) mt-1">
                    or {formatIDR(plan.price_yearly)} /year
                  </p>
                )}
                {plan.is_trial && plan.trial_days > 0 && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[var(--blue-a3)] text-[var(--blue-11)] text-[11px] font-bold tracking-wide uppercase">
                    <CheckIcon className="h-3 w-3" />
                    {plan.trial_days}-day free trial
                  </div>
                )}
              </div>

              <div className="space-y-3 mb-8 flex-1">
                {plan.features && plan.features.length > 0 ? (
                  plan.features.map(f => {
                    const isBool = f.feature_type === 'boolean'
                    const valueStr = isBool 
                      ? (f.value_bool ? 'Yes' : 'No') 
                      : (f.feature_type === 'quota' ? (f.value_int === -1 ? 'Unlimited' : f.value_int) : f.value_text)
                    return (
                      <FeatureItem 
                        key={f.feature_key} 
                        text={`${f.feature_key}: ${valueStr}`} 
                        included={isBool ? !!f.value_bool : true} 
                      />
                    )
                  })
                ) : (
                  <div className="text-sm text-(--gray-9) italic">No features configured.</div>
                )}
              </div>

              <div className="flex gap-2 w-full mt-auto">
                <button 
                  onClick={() => setEditingPlan(plan)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-colors border",
                    plan.tier === 2 
                      ? "bg-(--blue-9) hover:bg-(--blue-10) text-white border-transparent shadow-sm" 
                      : "bg-surface hover:bg-(--gray-2) text-(--gray-12) border-(--gray-5)"
                  )}
                >
                  Edit Plan
                </button>
                <button 
                  onClick={() => setManagingFeaturesPlan(plan)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-colors border",
                    plan.tier === 2 
                      ? "bg-(--blue-3) hover:bg-(--blue-4) text-(--blue-11) border-transparent" 
                      : "bg-(--gray-2) hover:bg-(--gray-3) text-(--gray-11) border-(--gray-5)"
                  )}
                >
                  Features
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialogs controlled by state */}
      <EditPlanDialog plan={editingPlan} onClose={() => setEditingPlan(null)} />
      <ManageFeaturesDialog plan={managingFeaturesPlan} onClose={() => setManagingFeaturesPlan(null)} />
      <DeleteConfirmDialog
        plan={deletingPlan}
        onClose={() => setDeletingPlan(null)}
        onConfirm={() => {
          if (deletingPlan) {
            deletePlan.mutate(deletingPlan.id, {
              onSuccess: () => setDeletingPlan(null),
            })
          }
        }}
        isPending={deletePlan.isPending}
      />
    </div>
  )
}

function FeatureItem({ text, included }: { text: string, included: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 text-sm", included ? "text-(--gray-11)" : "text-(--gray-8) opacity-50")}>
      <div className={cn("flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full", included ? "bg-[var(--blue-a3)] text-[var(--blue-11)]" : "bg-[var(--gray-3)] text-[var(--gray-9)]")}>
        {included ? <CheckIcon className="w-3 h-3" /> : <Cross2Icon className="w-3 h-3" />}
      </div>
      {text}
    </div>
  )
}

function CreatePlanDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const createPlan = useCreatePlan()
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    createPlan.mutate({
      name: formData.get('name') as string,
      slug: formData.get('slug') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as 'free' | 'paid',
      tier: Number(formData.get('tier')),
      price_monthly: Number(formData.get('price_monthly')),
      price_yearly: Number(formData.get('price_yearly')),
      is_trial: formData.get('is_trial') === 'on',
      trial_days: Number(formData.get('trial_days') || 0),
    }, {
      onSuccess: () => setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Create New Plan</DialogTitle>
            <DialogDescription>
              Add a new subscription tier to the platform.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="name">Plan Name</Label>
              <Input id="name" name="name" placeholder="e.g. Professional" required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" placeholder="e.g. professional" required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="type">Type</Label>
              <select 
                id="type" 
                name="type" 
                className="w-full h-9 rounded-md border border-(--gray-6) bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-(--blue-9)"
              >
                <option value="paid">Paid</option>
                <option value="free">Free</option>
              </select>
            </div>

            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" placeholder="Brief description" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price_monthly">Monthly Price (IDR)</Label>
              <CurrencyInput id="price_monthly" name="price_monthly" defaultValue={0} required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price_yearly">Yearly Price (IDR)</Label>
              <CurrencyInput id="price_yearly" name="price_yearly" defaultValue={0} required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tier">Tier Level</Label>
              <Input id="tier" name="tier" type="number" defaultValue="0" min="0" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trial_days">Trial Days</Label>
              <Input id="trial_days" name="trial_days" type="number" defaultValue="0" min="0" />
            </div>
            
            <div className="col-span-2 flex items-center gap-2 mt-2">
              <input type="checkbox" id="is_trial" name="is_trial" className="w-4 h-4 rounded border-(--gray-6) text-(--blue-9) focus:ring-(--blue-9)" />
              <Label htmlFor="is_trial" className="font-normal cursor-pointer">Enable Free Trial</Label>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <DialogClose asChild>
              <button type="button" className="px-4 py-2 rounded-lg text-sm font-medium border border-(--gray-6) text-(--gray-11) hover:bg-(--gray-3) transition-colors">
                Cancel
              </button>
            </DialogClose>
            <button 
              type="submit" 
              disabled={createPlan.isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-(--blue-9) hover:bg-(--blue-10) text-white transition-colors shadow-sm disabled:opacity-50"
            >
              {createPlan.isPending ? 'Creating...' : 'Create Plan'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditPlanDialog({ plan, onClose }: { plan: PlanResponse | null, onClose: () => void }) {
  const updatePlan = useUpdatePlan()
  
  if (!plan) return null
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    updatePlan.mutate({
      id: plan.id,
      data: {
        name: formData.get('name') as string,
        slug: formData.get('slug') as string,
        description: formData.get('description') as string,
        type: formData.get('type') as 'free' | 'paid',
        tier: Number(formData.get('tier')),
        price_monthly: Number(formData.get('price_monthly')),
        price_yearly: Number(formData.get('price_yearly')),
        is_trial: formData.get('is_trial') === 'on',
        is_active: formData.get('is_active') === 'on',
        trial_days: Number(formData.get('trial_days') || 0),
      }
    }, {
      onSuccess: () => onClose()
    })
  }

  return (
    <Dialog open={!!plan} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Edit Plan</DialogTitle>
            <DialogDescription>
              Update details for {plan.name} plan.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="edit_name">Plan Name</Label>
              <Input id="edit_name" name="name" defaultValue={plan.name} required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="edit_slug">Slug</Label>
              <Input id="edit_slug" name="slug" defaultValue={plan.slug} required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="edit_type">Type</Label>
              <select 
                id="edit_type" 
                name="type" 
                defaultValue={plan.type}
                className="w-full h-9 rounded-md border border-(--gray-6) bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-(--blue-9)"
              >
                <option value="paid">Paid</option>
                <option value="free">Free</option>
              </select>
            </div>

            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="edit_description">Description</Label>
              <Input id="edit_description" name="description" defaultValue={plan.description ?? ''} required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_price_monthly">Monthly Price (IDR)</Label>
              <CurrencyInput id="edit_price_monthly" name="price_monthly" defaultValue={plan.price_monthly} required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_price_yearly">Yearly Price (IDR)</Label>
              <CurrencyInput id="edit_price_yearly" name="price_yearly" defaultValue={plan.price_yearly} required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_tier">Tier Level</Label>
              <Input id="edit_tier" name="tier" type="number" defaultValue={plan.tier} min="0" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_trial_days">Trial Days</Label>
              <Input id="edit_trial_days" name="trial_days" type="number" defaultValue={plan.trial_days} min="0" />
            </div>
            
            <div className="col-span-2 flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="edit_is_trial" name="is_trial" defaultChecked={plan.is_trial} className="w-4 h-4 rounded border-(--gray-6) text-(--blue-9) focus:ring-(--blue-9)" />
                <Label htmlFor="edit_is_trial" className="font-normal cursor-pointer">Free Trial</Label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="edit_is_active" name="is_active" defaultChecked={plan.is_active} className="w-4 h-4 rounded border-(--gray-6) text-(--blue-9) focus:ring-(--blue-9)" />
                <Label htmlFor="edit_is_active" className="font-normal cursor-pointer">Active</Label>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-medium border border-(--gray-6) text-(--gray-11) hover:bg-(--gray-3) transition-colors">
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={updatePlan.isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-(--blue-9) hover:bg-(--blue-10) text-white transition-colors shadow-sm disabled:opacity-50"
            >
              {updatePlan.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ManageFeaturesDialog({ plan, onClose }: { plan: PlanResponse | null, onClose: () => void }) {
  const { data: planDetail, isLoading } = usePlan(plan?.id || '')
  const setFeature = useSetPlanFeature()
  const deleteFeature = useDeletePlanFeature()
  
  const [featureType, setFeatureType] = useState<'boolean' | 'quota' | 'tier'>('boolean')

  if (!plan) return null

  const handleAddFeature = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    setFeature.mutate({
      id: plan.id,
      data: {
        feature_key: formData.get('feature_key') as string,
        feature_type: featureType,
        value_bool: featureType === 'boolean' ? formData.get('value_bool') === 'on' : undefined,
        value_int: featureType === 'quota' ? Number(formData.get('value_int')) : undefined,
        value_text: featureType === 'tier' ? formData.get('value_text') as string : undefined,
      }
    }, {
      onSuccess: () => {
        const form = e.target as HTMLFormElement
        form.reset()
        setFeatureType('boolean')
      }
    })
  }

  return (
    <Dialog open={!!plan} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Features for {plan.name}</DialogTitle>
          <DialogDescription>
            Configure the features and quotas available for this subscription tier.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-sm text-(--gray-10)">Loading features...</div>
        ) : (
          <div className="flex flex-col gap-6 mt-4">
            <div className="bg-(--gray-2) rounded-xl p-4 border border-(--gray-4)">
              <h4 className="font-semibold text-sm mb-3 text-(--gray-12)">Set Feature Rule</h4>
              <form onSubmit={handleAddFeature} className="grid grid-cols-1 sm:grid-cols-[1fr_120px_1fr_100px] gap-3 items-end">
                <div className="space-y-1.5">
                  <Label className="text-xs">Feature Key</Label>
                  <Input name="feature_key" placeholder="e.g. max_users" required className="h-9 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Type</Label>
                  <select 
                    name="feature_type" 
                    value={featureType}
                    onChange={(e) => setFeatureType(e.target.value as 'boolean' | 'quota' | 'tier')}
                    className="w-full h-9 rounded-md border border-(--gray-6) bg-transparent px-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-(--blue-9)"
                  >
                    <option value="boolean">Boolean</option>
                    <option value="quota">Quota</option>
                    <option value="tier">Tier Text</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Value</Label>
                  {featureType === 'boolean' && (
                    <div className="h-9 flex items-center px-2">
                      <input type="checkbox" name="value_bool" className="w-4 h-4 rounded border-(--gray-6) text-(--blue-9) focus:ring-(--blue-9)" />
                      <span className="ml-2 text-sm text-(--gray-11)">Enabled</span>
                    </div>
                  )}
                  {featureType === 'quota' && (
                    <Input name="value_int" type="number" placeholder="-1 for unlimited" required className="h-9 text-sm" />
                  )}
                  {featureType === 'tier' && (
                    <Input name="value_text" placeholder="e.g. basic" required className="h-9 text-sm" />
                  )}
                </div>
                <button type="submit" disabled={setFeature.isPending} className="h-9 rounded-lg bg-(--blue-9) text-white text-sm font-medium px-3 shadow-sm hover:bg-(--blue-10) disabled:opacity-50">
                  {setFeature.isPending ? 'Saving...' : 'Save'}
                </button>
              </form>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-3 text-(--gray-12)">Current Features</h4>
              {planDetail?.features && planDetail.features.length > 0 ? (
                <div className="border border-(--gray-4) rounded-xl overflow-hidden divide-y divide-(--gray-4)">
                  {planDetail.features.map(f => (
                    <div key={f.feature_key} className="flex justify-between items-center p-3 text-sm hover:bg-(--gray-2) transition-colors">
                      <div className="flex flex-col">
                        <span className="font-medium text-(--gray-12)">{f.feature_key}</span>
                        <span className="text-xs text-(--gray-9) mt-0.5 capitalize">{f.feature_type} Type</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="font-mono text-[13px] bg-surface border border-(--gray-5) px-2.5 py-1 rounded-md text-(--gray-12) shadow-sm">
                          {f.feature_type === 'boolean' && (f.value_bool ? 'true' : 'false')}
                          {f.feature_type === 'quota' && f.value_int}
                          {f.feature_type === 'tier' && f.value_text}
                        </div>
                        <button
                          type="button"
                          disabled={deleteFeature.isPending}
                          onClick={() => {
                            if (!plan || !confirm(`Remove feature "${f.feature_key}"?`)) return
                            deleteFeature.mutate({ id: plan.id, featureKey: f.feature_key })
                          }}
                          className="text-xs text-(--red-11) hover:text-(--red-12) px-2 py-1 rounded-md hover:bg-(--red-2) disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-(--gray-9) py-6 border border-dashed border-(--gray-6) rounded-xl text-center">
                  No features configured for this plan.
                </div>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="mt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-medium bg-(--gray-3) text-(--gray-12) hover:bg-(--gray-4) transition-colors">
            Close
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteConfirmDialog({ 
  plan, 
  onClose, 
  onConfirm,
  isPending
}: { 
  plan: PlanResponse | null
  onClose: () => void
  onConfirm: () => void
  isPending: boolean
}) {
  if (!plan) return null

  return (
    <Dialog open={!!plan} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete Plan</DialogTitle>
          <DialogDescription>
            Apakah kamu yakin ingin menghapus plan <span className="font-semibold text-(--gray-12)">{plan.name}</span>? 
            Tindakan ini tidak bisa dibatalkan dan akan mempengaruhi semua pelanggan aktif plan ini.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-[var(--red-a2)] border border-[var(--red-a5)] mt-2">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--red-a3)] flex items-center justify-center">
            <Cross2Icon className="w-4 h-4 text-[var(--red-11)]" />
          </div>
          <div className="text-sm">
            <p className="font-medium text-[var(--red-11)]">Peringatan: Aksi Permanen</p>
            <p className="text-(--gray-10) text-xs mt-0.5">Plan "{plan.name}" dan seluruh konfigurasi fiturnya akan dihapus.</p>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <button
              type="button"
              className="px-4 py-2 rounded-lg text-sm font-medium border border-(--gray-6) text-(--gray-11) hover:bg-(--gray-3) transition-colors"
            >
              Batal
            </button>
          </DialogClose>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--red-9)] hover:bg-[var(--red-10)] text-white transition-colors shadow-sm disabled:opacity-50"
          >
            {isPending ? 'Menghapus...' : 'Ya, Hapus Plan'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
