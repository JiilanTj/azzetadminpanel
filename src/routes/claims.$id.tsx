import { useState } from 'react'
import { createRoute, Link } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import { authedLayout } from './_authed'
import { roleMiddleware } from '@/middleware/role.middleware'
import { HTTPError } from '@/lib/api/client'
import { useAuthStore } from '@/stores/auth.store'
import { canManageClaimActions } from '@/lib/constants/roles'
import {
  useClaim,
  useAssignClaim,
  useApproveClaim,
  useRejectClaim,
  useDocumentViewUrl,
} from '@/hooks/use-claims'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  CLAIM_STATUS_LABELS,
  CLAIM_DOC_LABELS,
  claimStatusVariant,
} from '@/lib/constants/claims'
import type { ClaimStatus, ClaimDocumentType } from '@/lib/api/types/claims.types'
import {
  ArrowLeftIcon,
  CheckCircledIcon,
  CrossCircledIcon,
  PersonIcon,
  FileTextIcon,
  ExternalLinkIcon,
} from '@radix-ui/react-icons'

export const claimDetailRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/claims/$claimId',
  beforeLoad: roleMiddleware.requireClaimsAccess,
  component: ClaimDetailPage,
})

const rejectSchema = z.object({
  rejection_reason: z.string().min(10, 'Rejection reason must be at least 10 characters'),
  notes: z.string().optional(),
})

type RejectForm = z.infer<typeof rejectSchema>

function ClaimDetailPage() {
  const { claimId } = claimDetailRoute.useParams()
  const adminRole = useAuthStore(s => s.admin?.role)
  const { data: claim, isLoading, isError, error } = useClaim(claimId)
  const assignMutation = useAssignClaim(claimId)
  const approveMutation = useApproveClaim(claimId)
  const rejectMutation = useRejectClaim(claimId)
  const viewDocMutation = useDocumentViewUrl()

  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [approveNotes, setApproveNotes] = useState('')

  const rejectForm = useForm<RejectForm>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { rejection_reason: '', notes: '' },
  })

  const formatDate = (dateStr: string) =>
    new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr))

  const canAssign = canManageClaimActions(adminRole) && (claim?.status === 'SUBMITTED' || claim?.status === 'DISPUTED')
  const canReview = canManageClaimActions(adminRole) && claim?.status === 'UNDER_REVIEW'

  const handleViewDoc = async (docId: string) => {
    try {
      const res = await viewDocMutation.mutateAsync({ claimId, docId })
      window.open(res.view_url, '_blank', 'noopener,noreferrer')
    } catch {
      // toast handled in mutation
    }
  }

  const handleAssign = () => {
    if (!confirm('Assign this claim to yourself and move to Under Review?')) return
    assignMutation.mutate()
  }

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(
        approveNotes.trim() ? { notes: approveNotes.trim() } : undefined,
      )
      setApproveOpen(false)
      setApproveNotes('')
    } catch {
      // toast handled in mutation
    }
  }

  const onReject = rejectForm.handleSubmit(async (data) => {
    try {
      await rejectMutation.mutateAsync({
        rejection_reason: data.rejection_reason,
        notes: data.notes?.trim() || undefined,
      })
      setRejectOpen(false)
      rejectForm.reset()
    } catch {
      // toast handled in mutation
    }
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-(--blue-9) border-t-transparent" />
      </div>
    )
  }

  if (isError) {
    const isNotFound = error instanceof HTTPError && error.response.status === 404
    return (
      <div className="p-6 text-center py-24">
        <p className="text-sm text-(--gray-10)">
          {isNotFound
            ? 'Claim not found.'
            : 'Failed to load claim. Please check your connection and try again.'}
        </p>
        <Link to="/claims" className="text-sm text-(--blue-11) hover:underline mt-2 inline-block">
          Back to claims
        </Link>
      </div>
    )
  }

  if (!claim) {
    return (
      <div className="p-6 text-center py-24">
        <p className="text-sm text-(--gray-10)">Claim not found.</p>
        <Link to="/claims" className="text-sm text-(--blue-11) hover:underline mt-2 inline-block">
          Back to claims
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Link
        to="/claims"
        className="inline-flex items-center gap-1.5 text-sm text-(--gray-10) hover:text-(--gray-12)"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Back to claims
      </Link>

      {/* Header card */}
      <div className="rounded-2xl border border-(--gray-4) bg-surface p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-(--gray-12)">{claim.entity_name}</h1>
            <p className="text-sm text-(--gray-9) mt-1">
              {claim.entity_type === 'BADAN_USAHA' ? 'Business Entity' : 'Individual'}
              {' · Submitted '}
              {formatDate(claim.created_at)}
            </p>
          </div>
          <Badge variant={claimStatusVariant(claim.status as ClaimStatus)}>
            {CLAIM_STATUS_LABELS[claim.status as ClaimStatus]}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-lg bg-(--gray-2) px-4 py-3">
            <p className="text-xs text-(--gray-9) flex items-center gap-1">
              <PersonIcon className="h-3 w-3" /> Claimant
            </p>
            <p className="font-medium text-(--gray-12) mt-0.5">
              {claim.claimant_name || claim.claimant_entity_id || '—'}
            </p>
            <p className="text-xs text-(--gray-9) font-mono mt-1 truncate">{claim.claimant_user_id}</p>
          </div>
          <div className="rounded-lg bg-(--gray-2) px-4 py-3">
            <p className="text-xs text-(--gray-9)">Entity ID</p>
            <p className="font-mono text-xs text-(--gray-12) mt-0.5 truncate">{claim.entity_id}</p>
          </div>
        </div>

        {claim.notes && (
          <div className="rounded-lg bg-(--gray-2) px-4 py-3">
            <p className="text-xs text-(--gray-9)">User notes</p>
            <p className="text-sm text-(--gray-12) mt-0.5">{claim.notes}</p>
          </div>
        )}

        {claim.dispute_reason && (
          <div className="rounded-lg bg-(--amber-2) border border-(--amber-6) px-4 py-3">
            <p className="text-xs text-(--amber-11) font-medium">Dispute reason</p>
            <p className="text-sm text-(--amber-12) mt-0.5">{claim.dispute_reason}</p>
          </div>
        )}

        {claim.rejection_reason && (
          <div className="rounded-lg bg-(--red-2) border border-(--red-6) px-4 py-3">
            <p className="text-xs text-(--red-11) font-medium">Previous rejection</p>
            <p className="text-sm text-(--red-12) mt-0.5">{claim.rejection_reason}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-(--gray-4)">
          {canAssign && (
            <Button
              variant="soft"
              loading={assignMutation.isPending}
              onClick={handleAssign}
            >
              Assign to me
            </Button>
          )}
          {canReview && (
            <>
              <Button
                variant="solid"
                className="gap-1.5"
                onClick={() => setApproveOpen(true)}
              >
                <CheckCircledIcon className="h-4 w-4" />
                Approve
              </Button>
              <Button
                variant="outline"
                className="gap-1.5 text-(--red-11) border-(--red-6) hover:bg-(--red-2)"
                onClick={() => setRejectOpen(true)}
              >
                <CrossCircledIcon className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Documents */}
      <div className="rounded-2xl border border-(--gray-4) bg-surface p-6">
        <h2 className="text-sm font-semibold text-(--gray-12) mb-4">Supporting Documents</h2>
        {!claim.documents || claim.documents.length === 0 ? (
          <p className="text-sm text-(--gray-9) py-4 text-center">No documents uploaded.</p>
        ) : (
          <div className="space-y-2">
            {claim.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-(--gray-3) bg-(--gray-1)"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileTextIcon className="h-4 w-4 text-(--gray-9) shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-(--gray-12) truncate">
                      {CLAIM_DOC_LABELS[doc.document_type as ClaimDocumentType] ?? doc.document_type}
                      {' — '}
                      {doc.file_name}
                    </p>
                    <p className="text-xs text-(--gray-9)">
                      {(doc.file_size / 1024).toFixed(0)} KB · {doc.upload_status}
                    </p>
                  </div>
                </div>
                {doc.upload_status === 'UPLOADED' && (
                  <Button
                    variant="ghost"
                    size="2"
                    loading={viewDocMutation.isPending}
                    onClick={() => handleViewDoc(doc.id)}
                    className="shrink-0 gap-1"
                  >
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                    View
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit log */}
      {claim.audit_log && claim.audit_log.length > 0 && (
        <div className="rounded-2xl border border-(--gray-4) bg-surface p-6">
          <h2 className="text-sm font-semibold text-(--gray-12) mb-4">Audit Trail</h2>
          <div className="space-y-2">
            {claim.audit_log.map((entry) => (
              <div key={entry.id} className="flex gap-3 text-xs border-b border-(--gray-3) pb-2 last:border-0">
                <span className="text-(--gray-9) shrink-0 w-36">{formatDate(entry.created_at)}</span>
                <span className="text-(--gray-12)">
                  <span className="font-medium">{entry.action}</span>
                  {' by '}
                  {entry.actor_type}
                  {entry.new_status && (
                    <span className="text-(--gray-9)">
                      {' → '}
                      {CLAIM_STATUS_LABELS[entry.new_status as ClaimStatus] ?? entry.new_status}
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Approve dialog */}
      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Claim</DialogTitle>
            <DialogDescription>
              The shadow entity will be linked to the claimant and marked as verified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="approve-notes">Reviewer notes (optional)</Label>
            <Textarea
              id="approve-notes"
              rows={3}
              value={approveNotes}
              onChange={(e) => setApproveNotes(e.target.value)}
              placeholder="Internal notes..."
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setApproveOpen(false)}>Cancel</Button>
            <Button variant="solid" loading={approveMutation.isPending} onClick={handleApprove}>
              Confirm Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Claim</DialogTitle>
            <DialogDescription>
              Provide a clear reason — the user can resubmit or dispute after rejection.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onReject} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="rejection-reason">Rejection reason *</Label>
              <Textarea
                id="rejection-reason"
                rows={3}
                {...rejectForm.register('rejection_reason')}
              />
              {rejectForm.formState.errors.rejection_reason && (
                <p className="text-xs text-red-500">
                  {rejectForm.formState.errors.rejection_reason.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reject-notes">Internal notes (optional)</Label>
              <Textarea id="reject-notes" rows={2} {...rejectForm.register('notes')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setRejectOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="solid"
                className="bg-(--red-9) hover:bg-(--red-10)"
                loading={rejectMutation.isPending}
              >
                Confirm Reject
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
