import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { adminAuthService } from '@/lib/api/services'
import { extractErrorMessage } from '@/lib/api/error'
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
// useLogin — Step 1 (email + password)
// -------------------------------------------------------

export function useLogin() {
  const { setAuth } = useAuthStore()

  return useMutation({
    mutationFn: (body: LoginRequest) => adminAuthService.login(body),
    onError: (err) => {
      const msg = extractErrorMessage(err)
      toast.error('Login failed', { description: msg })
    },
    // NOTE: Callers should inspect `data.requires_mfa` to decide next step:
    //   true  → show MFA input, call useMfaVerify
    //   false → first login, call useMfaSetup
    //
    // Store temp token when MFA not yet set up:
    onSuccess: (data) => {
      if (!data.requires_mfa && data.access_token && data.admin) {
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
    onError: (err) => {
      const msg = extractErrorMessage(err)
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
    onError: (err) => {
      const msg = extractErrorMessage(err)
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
    onError: (err) => {
      const msg = extractErrorMessage(err)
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
    onError: (err) => {
      const msg = extractErrorMessage(err)
      toast.error('Logout error', { description: msg })
    },
  })
}

// -------------------------------------------------------
// useMe — Get current admin profile (React Query cached)
// -------------------------------------------------------

export function useMe() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  const accessToken = useAuthStore(s => s.accessToken)
  const setAuth = useAuthStore(s => s.setAuth)

  const query = useQuery({
    queryKey: adminAuthKeys.me(),
    queryFn: () => adminAuthService.me(),
    enabled: isAuthenticated,
    staleTime: 5 * 60_000, // 5 min
  })

  useEffect(() => {
    if (query.data && accessToken) {
      setAuth(accessToken, query.data)
    }
  }, [query.data, accessToken, setAuth])

  return query
}
