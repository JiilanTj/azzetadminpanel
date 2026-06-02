import { HTTPError } from './client'

export interface ApiErrorBody {
  success: false
  error: {
    code: string
    message: string
    domain?: string
  }
}

// -------------------------------------------------------
// Domain Error Maps
// -------------------------------------------------------

const AUTH_MESSAGE_MAP: Record<string, string> = {
  // Auth — credentials
  'UNAUTHORIZED:invalid credentials':                          'Invalid email or password. Please double-check and try again.',
  'UNAUTHORIZED:account is suspended':                         'This account has been suspended. Contact your super administrator.',

  // Auth — MFA verify
  'BAD_REQUEST:invalid mfa code':                              'That code is incorrect or has expired — please check your authenticator app and enter the latest code.',
  'UNAUTHORIZED:invalid or expired mfa token':                 'Your MFA session has expired. Please start the sign-in process again.',
  'UNAUTHORIZED:invalid mfa session':                          'Your MFA session is invalid. Please sign in again.',
  'BAD_REQUEST:mfa is already enabled':                        'Two-factor authentication is already set up for this account.',
  'BAD_REQUEST:mfa setup not initiated':                       'Please initiate MFA setup first.',

  // Token / Session
  'UNAUTHORIZED:invalid access token':                         'Your session is no longer valid. Please sign in again.',
  'UNAUTHORIZED:invalid refresh token':                        'Your session has expired. Please sign in again.',
  'UNAUTHORIZED:missing refresh token':                        'No active session found. Please sign in.',
  'UNAUTHORIZED:invalid or expired token':                     'Your session has expired. Please sign in again.',
  'UNAUTHORIZED:token has been revoked':                       'Your session was revoked. Please sign in again.',

  // Admin management
  'BAD_REQUEST:email already registered':                      'An admin with this email already exists.',
  'BAD_REQUEST:invalid role':                                  'Invalid role specified.',
  'BAD_REQUEST:invalid status':                                'Invalid status specified.',
  'BAD_REQUEST:password must be at least 12 characters':       'Password must be at least 12 characters.',

  // Validation
  'BAD_REQUEST:invalid request body':                          'The request format is invalid. Please check your input.',
  'BAD_REQUEST:email and password are required':               'Email and password are required.',
  'BAD_REQUEST:mfa_token and code are required':               'MFA token and verification code are required.',
  'BAD_REQUEST:code is required':                              'Verification code is required.',
  'BAD_REQUEST:email, name, role, and password are required':  'All fields are required to invite an admin.',

  // Not found
  'NOT_FOUND:admin not found':                                 'Admin account not found.',

  // Server errors
  'INTERNAL_ERROR:failed to list admins':                      'Failed to load admin list. Please try again.',
  'INTERNAL_ERROR:failed to verify token':                     'Something went wrong verifying your session. Please try again.',
  'INTERNAL_ERROR:failed to create mfa session':               'Failed to start MFA verification. Please try again.',
}

const PLAN_MESSAGE_MAP: Record<string, string> = {
  'BAD_REQUEST:name and slug are required':                    'Plan name and slug are required.',
  'BAD_REQUEST:invalid plan type':                             'Plan type must be "free" or "paid".',
  'BAD_REQUEST:trial_days must be > 0 when is_trial is true':  'Trial days must be greater than 0 when trial is enabled.',
  'BAD_REQUEST:feature_key is required':                       'Feature key is required.',
  'BAD_REQUEST:invalid feature_type':                          'Feature type must be "boolean", "quota", or "tier".',
  'BAD_REQUEST:value_bool is required for boolean features':   'A boolean value is required for this feature type.',
  'BAD_REQUEST:value_int is required for quota features':      'A numeric value is required for this feature type.',
  'BAD_REQUEST:value_text is required for tier features':      'A text value is required for this feature type.',

  // Conflict
  'BAD_REQUEST:plan with slug already exists':                 'A plan with this slug already exists. Choose a different slug.',

  // Not found
  'NOT_FOUND:plan not found':                                  'The requested plan could not be found.',

  // Server errors
  'INTERNAL_ERROR:failed to list plans':                       'Failed to load plans. Please try again.',
  'INTERNAL_ERROR:failed to create plan':                      'Failed to create plan. Please try again.',
  'INTERNAL_ERROR:failed to set feature':                      'Failed to update feature. Please try again.',
}

const CLAIM_MESSAGE_MAP: Record<string, string> = {
  'BAD_REQUEST:rejection_reason is required':                'A rejection reason is required.',
  'BAD_REQUEST:invalid status':                              'This action is not allowed for the current claim status.',
  'BAD_REQUEST:claim is not in reviewable status':           'This claim cannot be reviewed in its current status.',
  'FORBIDDEN:insufficient permissions':                      'You do not have permission to perform this claim action.',
  'NOT_FOUND:claim not found':                               'The requested claim could not be found.',
  'INTERNAL_ERROR:failed to assign claim':                   'Failed to assign claim. Please try again.',
  'INTERNAL_ERROR:failed to approve claim':                  'Failed to approve claim. Please try again.',
  'INTERNAL_ERROR:failed to reject claim':                   'Failed to reject claim. Please try again.',
}

const GLOBAL_MESSAGE_MAP: Record<string, string> = {
  ...AUTH_MESSAGE_MAP,
  ...PLAN_MESSAGE_MAP,
  ...CLAIM_MESSAGE_MAP,
}

function friendlyMessage(body: ApiErrorBody): string {
  const { code, message } = body.error
  const key = `${code}:${message.toLowerCase()}`

  // Exact match first
  if (GLOBAL_MESSAGE_MAP[key]) return GLOBAL_MESSAGE_MAP[key]

  // Partial message match
  const partialKey = Object.keys(GLOBAL_MESSAGE_MAP).find(k => {
    const [mapCode, mapMsg] = k.split(':')
    return mapCode === code && message.toLowerCase().includes(mapMsg)
  })
  if (partialKey) return GLOBAL_MESSAGE_MAP[partialKey]

  // Generic fallbacks by code
  switch (code) {
    case 'UNAUTHORIZED':      return 'Authentication failed. Please sign in again.'
    case 'FORBIDDEN':         return 'You don\'t have permission to perform this action.'
    case 'NOT_FOUND':         return 'The requested resource could not be found.'
    case 'TOO_MANY_REQUESTS': return 'Too many attempts. Please wait a moment before trying again.'
    case 'BAD_REQUEST':       return 'The request could not be completed. Please check your input and try again.'
    default:                  return 'Something went wrong. Please try again.'
  }
}

export function extractErrorMessage(err: unknown, defaultMessage = 'Something went wrong. Please try again.'): string {
  if (err instanceof HTTPError) {
    const body = err.data as ApiErrorBody | { message?: string } | undefined

    if (body && 'error' in body && (body as ApiErrorBody).error?.code) {
      return friendlyMessage(body as ApiErrorBody)
    }
    
    return (body as { message?: string } | undefined)?.message 
      ?? err.response.statusText 
      ?? defaultMessage
  }
  
  if (err instanceof Error) return err.message
  return defaultMessage
}
