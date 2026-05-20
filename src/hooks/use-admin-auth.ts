import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminAuthService } from '@/lib/api/services'
import { HTTPError } from '@/lib/api/client'
import { useAuthStore } from '@/stores/auth.store'
import type { LoginRequest, MFAVerifyRequest, MFASetupConfirmRequest } from '@/lib/api/types'

// -------------------------------------------------------
// Query Keys
// -------------------------------------------------------

export const adminAuthKeys = {
  all: ['admin', 'auth'] as const,
  me: () => [...adminAuthKeys.all, 'me'] as const,
}

// -------------------------------------------------------
// Helper — extract a human-readable message from ky errors
// -------------------------------------------------------

async function extractErrorMessage(err: unknown): Promise<string> {
  if (err instanceof HTTPError) {
    try {
      const body = await err.response.clone().json() as {
        error?: { message?: string }
        message?: string
      }
      return body?.error?.message ?? body?.message ?? err.response.statusText
    } catch {
      return err.response.statusText
    }
  }
  if (err instanceof Error) return err.message
  return 'An unexpected error occurred'
}

// -------------------------------------------------------
// useLogin — Step 1 (email + password)
// -------------------------------------------------------

export function useLogin() {
  const { setAuth } = useAuthStore()

  return useMutation({
    mutationFn: (body: LoginRequest) => adminAuthService.login(body),
    onError: async (err) => {
      const msg = await extractErrorMessage(err)
      toast.error('Login failed', { description: msg })
    },
    // NOTE: Callers should inspect `data.requires_mfa` to decide next step:
    //   true  → show MFA input, call useMfaVerify
    //   false → first login, call useMfaSetup
    //
    // Store temp token when MFA not yet set up:
    onSuccess: (data) => {
      if (!data.requires_mfa && data.access_token) {
        // Temp token — only store for MFA setup flow
        setAuth(data.access_token, data.admin)
      }
    },
  })
}

// -------------------------------------------------------
// useMfaVerify — Step 2a (verify TOTP for existing MFA)
// -------------------------------------------------------

export function useMfaVerify() {
  const { setAuth } = useAuthStore()
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (body: MFAVerifyRequest) => adminAuthService.mfaVerify(body),
    onSuccess: (data) => {
      setAuth(data.access_token, data.admin)
      qc.invalidateQueries({ queryKey: adminAuthKeys.me() })
      toast.success(`Welcome back, ${data.admin.name}!`)
    },
    onError: async (err) => {
      const msg = await extractErrorMessage(err)
      toast.error('MFA verification failed', { description: msg })
    },
  })
}

// -------------------------------------------------------
// useMfaSetup — Step 2b first login — initiate MFA setup
// -------------------------------------------------------

export function useMfaSetup() {
  return useMutation({
    mutationFn: () => adminAuthService.mfaSetup(),
    onError: async (err) => {
      const msg = await extractErrorMessage(err)
      toast.error('MFA setup failed', { description: msg })
    },
  })
}

// -------------------------------------------------------
// useMfaConfirm — Step 2b first login — confirm TOTP code
// -------------------------------------------------------

export function useMfaConfirm() {
  const { setAuth } = useAuthStore()
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (body: MFASetupConfirmRequest) => adminAuthService.mfaConfirm(body),
    onSuccess: (data) => {
      setAuth(data.access_token, data.admin)
      qc.invalidateQueries({ queryKey: adminAuthKeys.me() })
      toast.success(`MFA enabled! Welcome, ${data.admin.name}`)
    },
    onError: async (err) => {
      const msg = await extractErrorMessage(err)
      toast.error('MFA confirmation failed', { description: msg })
    },
  })
}

// -------------------------------------------------------
// useLogout
// -------------------------------------------------------

export function useLogout() {
  const { clearAuth } = useAuthStore()
  const qc = useQueryClient()

  return useMutation({
    mutationFn: () => adminAuthService.logout(),
    onSettled: () => {
      clearAuth()
      qc.clear()
    },
    onSuccess: () => toast.success('Signed out successfully'),
    onError: async (err) => {
      const msg = await extractErrorMessage(err)
      toast.error('Logout error', { description: msg })
    },
  })
}

// -------------------------------------------------------
// useMe — Get current admin profile (React Query cached)
// -------------------------------------------------------

export function useMe() {
  const { isAuthenticated } = useAuthStore()

  return useQuery({
    queryKey: adminAuthKeys.me(),
    queryFn: () => adminAuthService.me(),
    enabled: isAuthenticated,
    staleTime: 5 * 60_000, // 5 min
  })
}
