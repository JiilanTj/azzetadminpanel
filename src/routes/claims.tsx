import { useState } from 'react'
import { createRoute, Link } from '@tanstack/react-router'
import { authedLayout } from './_authed'
import { roleMiddleware } from '@/middleware/role.middleware'
import { useClaims, useClaimStats, CLAIMS_PAGE_SIZE } from '@/hooks/use-claims'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CLAIM_STATUS_LABELS, claimStatusVariant } from '@/lib/constants/claims'
import type { ClaimStatus } from '@/lib/api/types/claims.types'
import { ChevronRightIcon, FileTextIcon } from '@radix-ui/react-icons'

export const claimsRoute = createRoute({
  getParentRoute: () => authedLayout,
  path: '/claims',
  beforeLoad: roleMiddleware.requireClaimsAccess,
  component: ClaimsPage,
})

const STATUS_FILTERS: { key: string; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'UNDER_REVIEW', label: 'Under Review' },
  { key: 'DISPUTED', label: 'Disputed' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
]

function ClaimsPage() {
  const [filter, setFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const { data: claims, isLoading, error } = useClaims(filter, page)
  const { data: stats } = useClaimStats()

  const hasMore = (claims?.length ?? 0) === CLAIMS_PAGE_SIZE

  const handleFilterChange = (key: string) => {
    setFilter(key)
    setPage(1)
  }

  const formatDate = (dateStr: string) =>
    new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr))

  return (
    <div className="p-6 max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--gray-12) tracking-tight">Company Claims</h1>
          <p className="text-sm text-(--gray-10) mt-1">
            Review entity ownership claims and supporting documents.
            {stats && stats.pending > 0 && (
              <span className="ml-2 text-(--amber-11) font-medium">
                {stats.pending} awaiting assignment
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => handleFilterChange(f.key)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
              filter === f.key
                ? 'bg-(--blue-9) text-white'
                : 'bg-(--gray-3) text-(--gray-11) hover:bg-(--gray-4)',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-(--gray-4) bg-surface overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16 text-(--gray-10)">Loading claims...</div>
        ) : error ? (
          <div className="p-6 text-red-600">Failed to load claims.</div>
        ) : !claims || claims.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <FileTextIcon className="h-10 w-10 text-(--gray-7) mb-3" />
            <p className="text-sm text-(--gray-10)">No claims in this category.</p>
          </div>
        ) : (
          <div className="divide-y divide-(--gray-4)">
            {claims.map((claim) => (
              <Link
                key={claim.id}
                to="/claims/$claimId"
                params={{ claimId: claim.id }}
                className="flex items-center justify-between px-5 py-4 hover:bg-(--gray-2) transition-colors group"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-(--gray-12) truncate">
                    {claim.entity_name}
                  </p>
                  <p className="text-xs text-(--gray-9) mt-0.5">
                    Claimant: {claim.claimant_name || '—'}
                    {' · '}
                    {claim.document_count} docs
                    {' · '}
                    {formatDate(claim.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant={claimStatusVariant(claim.status as ClaimStatus)}>
                    {CLAIM_STATUS_LABELS[claim.status as ClaimStatus]}
                  </Badge>
                  <ChevronRightIcon className="h-4 w-4 text-(--gray-8) group-hover:text-(--gray-11)" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {(page > 1 || hasMore) && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-(--gray-4)">
            <Button
              variant="ghost"
              size="2"
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </Button>
            <span className="text-xs text-(--gray-10)">Page {page}</span>
            <Button
              variant="ghost"
              size="2"
              disabled={!hasMore}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
