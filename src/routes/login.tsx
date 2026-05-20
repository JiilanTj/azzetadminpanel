import { useState } from 'react'
import { createRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  EyeOpenIcon,
  EyeClosedIcon,
  LockClosedIcon,
  ArrowRightIcon,
  CheckCircledIcon,
} from '@radix-ui/react-icons'
import { Button, Checkbox } from '@/components/ui'
import { cn } from '@/lib/utils'
import { rootRoute } from './__root'
import logoSvg from '@/assets/logo.svg'

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
})

/* ---- Floating metric card for the left panel ---- */
function MetricCard({
  label,
  value,
  change,
  positive = true,
  className,
}: {
  label: string
  value: string
  change: string
  positive?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        'absolute rounded-2xl border border-white/10 px-4 py-3.5 shadow-xl w-48',
        className
      )}
      style={{ backdropFilter: 'blur(16px)', background: 'rgba(255,255,255,0.08)' }}
    >
      <p className="text-[11px] font-medium leading-none text-white/50 mb-2.5">{label}</p>
      <p className="text-[22px] font-bold leading-none text-white mb-2">{value}</p>
      <p
        className={cn(
          'text-[11px] font-medium leading-none',
          positive ? 'text-emerald-400' : 'text-red-400'
        )}
      >
        {change}
      </p>
    </div>
  )
}

const FEATURES = [
  'Full control over all user accounts & permissions',
  'Real-time system monitoring & audit trail',
  'Billing management, invoices & subscription control',
]

/* ---- Main page ---- */
function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({ email: '', password: '' })

  const validate = () => {
    const e = { email: '', password: '' }
    if (!email) e.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.'
    if (!password) e.password = 'Password is required.'
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.'
    setErrors(e)
    return !e.email && !e.password
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast.success('Signed in successfully', {
        description: `Welcome back, ${email.split('@')[0]}!`,
      })
      navigate({ to: '/' })
    }, 1600)
  }

  return (
    <div className="min-h-screen flex bg-(--color-background)">

      {/* ============================================================ */}
      {/* LEFT  — branded panel                                         */}
      {/* ============================================================ */}
      <div
        className="hidden lg:flex lg:w-[58%] relative overflow-hidden flex-col"
        style={{ background: 'linear-gradient(145deg, #0b1530 0%, #0f2060 45%, #1a3a8f 100%)' }}
      >
        {/* Decorative blobs */}
        <div
          className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #1d4ed8 0%, transparent 70%)' }}
        />

        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Floating metric cards */}
        <MetricCard
          label="Monthly Revenue"
          value="$2.4M"
          change="↑ 12.4% vs last month"
          positive
          className="top-[22%] right-[8%]"
        />
        <MetricCard
          label="Active Users"
          value="1,247"
          change="↑ 84 new this week"
          positive
          className="top-[43%] right-[8%]"
        />
        <MetricCard
          label="System Uptime"
          value="99.98%"
          change="All systems operational"
          positive
          className="top-[64%] right-[8%]"
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full px-12 py-10">
          {/* Logo + wordmark */}
          <div className="flex items-center gap-3">
            <img src={logoSvg} alt="Azzet" className="h-9 w-9" />
            <span className="text-xl font-bold text-white tracking-tight">Azzet OS</span>
          </div>

          {/* Main copy */}
          <div className="flex-1 flex flex-col justify-center max-w-md">
            <div className="mb-2">
              <span
                className="inline-block text-xs font-semibold px-3 py-1 rounded-full border border-blue-400/30 text-blue-300 mb-6"
                style={{ background: 'rgba(59,130,246,0.12)' }}
              >
                Restricted Access · Admin Only
              </span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Admin Control<br />
              <span style={{ color: '#60a5fa' }}>Center</span> — built<br />
              for your team.
            </h1>
            <p className="text-white/55 text-base leading-relaxed mb-10">
              Full visibility and control over users, workspaces, billing, and
              system health — all in one secure place.
            </p>

            <ul className="flex flex-col gap-3">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-3">
                  <CheckCircledIcon className="h-4 w-4 shrink-0" style={{ color: '#34d399' }} />
                  <span className="text-sm text-white/70">{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom */}
          <p className="text-white/30 text-xs">
            © {new Date().getFullYear()} Azzet Technologies. All rights reserved.
          </p>
        </div>
      </div>

      {/* ============================================================ */}
      {/* RIGHT — form panel                                            */}
      {/* ============================================================ */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 sm:px-12">

        {/* Mobile logo (only shown < lg) */}
        <div className="lg:hidden flex items-center gap-2 mb-10">
          <img src={logoSvg} alt="Azzet" className="h-8 w-8" />
          <span className="text-lg font-bold text-(--gray-12)">Azzet OS</span>
        </div>

        <div className="w-full max-w-[400px]">

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-(--gray-12) mb-1.5">Admin Sign In</h2>
            <p className="text-sm text-(--gray-10)">
              This portal is restricted to authorized administrators only.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-sm font-medium text-(--gray-12)">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@azzet.io"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: '' })) }}
                className={cn(
                  'flex h-10 w-full rounded-lg border px-3 text-sm',
                  'bg-(--gray-1) text-(--gray-12)',
                  'transition-all duration-200 outline-none',
                  'placeholder:text-(--gray-9)',
                  'focus:ring-2 focus:ring-(--blue-9) focus:ring-offset-0 focus:border-(--blue-8)',
                  errors.email
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-(--gray-6) hover:border-(--gray-8)'
                )}
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-sm font-medium text-(--gray-12)">
                  Password
                </label>
                <button
                  type="button"
                  className="text-xs text-(--blue-11) hover:text-(--blue-9) transition-colors duration-150 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: '' })) }}
                  className={cn(
                    'flex h-10 w-full rounded-lg border px-3 pr-10 text-sm',
                    'bg-(--gray-1) text-(--gray-12)',
                    'transition-all duration-200 outline-none',
                    'placeholder:text-(--gray-9)',
                    'focus:ring-2 focus:ring-(--blue-9) focus:ring-offset-0 focus:border-(--blue-8)',
                    errors.password
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-(--gray-6) hover:border-(--gray-8)'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-(--gray-9) hover:text-(--gray-12) transition-colors duration-150 cursor-pointer"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeClosedIcon className="h-4 w-4" />
                  ) : (
                    <EyeOpenIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember-me"
                checked={rememberMe}
                onCheckedChange={(v) => setRememberMe(v === true)}
                label="Keep me signed in for 30 days"
              />
            </div>

            {/* Submit */}
            <Button
              type="submit"
              variant="solid"
              size="3"
              loading={loading}
              className="w-full mt-1"
              rightIcon={!loading ? <ArrowRightIcon /> : undefined}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-(--gray-5)" />
              <span className="text-xs text-(--gray-9) shrink-0">or continue with</span>
              <div className="flex-1 h-px bg-(--gray-5)" />
            </div>

            {/* SSO */}
            <Button
              type="button"
              variant="outline"
              size="3"
              className="w-full"
              leftIcon={<LockClosedIcon />}
              onClick={() => toast.info('SSO not configured', { description: 'Contact your IT administrator.' })}
            >
              Single Sign-On (SSO)
            </Button>
          </form>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-(--gray-9)">
            Not an admin?{' '}
            <button
              type="button"
              className="text-(--blue-11) hover:text-(--blue-9) font-medium transition-colors duration-150 cursor-pointer"
              onClick={() => toast.info('Contact your administrator to request access.')}
            >
              Request access
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
