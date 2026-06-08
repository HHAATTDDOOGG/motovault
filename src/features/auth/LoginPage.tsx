import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Chrome, CheckCircle } from 'lucide-react'
import { useAuth, signInWithGoogle, signInWithMagicLink } from '@/hooks/useAuth'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'
import { GlassInput } from '@/components/glass/GlassInput'

export function LoginPage() {
  const { user, loading } = useAuth()
  const [email, setEmail]       = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')

  if (!loading && user) return <Navigate to="/" replace />

  async function handleGoogle() {
    setGoogleLoading(true)
    setError('')
    try {
      await signInWithGoogle()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Google login failed')
      setGoogleLoading(false)
    }
  }

  async function handleMagicLink() {
    if (!email.trim()) {
      setError('Please enter your email address')
      return
    }
    setEmailLoading(true)
    setError('')
    try {
      await signInWithMagicLink(email.trim())
      setEmailSent(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send magic link')
    } finally {
      setEmailLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6 overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full
                        bg-[rgba(0,48,135,0.25)] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full
                        bg-[rgba(0,102,204,0.15)] blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[600px] h-[200px] bg-[rgba(0,48,135,0.10)] blur-[80px] rotate-12" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0,  scale: 1 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1,   opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="w-20 h-20 rounded-[22px] mb-4
                       bg-[rgba(0,48,135,0.7)] border border-[rgba(0,102,204,0.4)]
                       flex items-center justify-center
                       shadow-[0_0_60px_rgba(0,102,204,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]
                       backdrop-blur-xl"
          >
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
              <circle cx="22" cy="22" r="15" stroke="#4499FF" strokeWidth="2"/>
              <circle cx="22" cy="22" r="6"  fill="#0066CC"/>
              <path d="M22 7v5M22 32v5M7 22h5M32 22h5" stroke="#4499FF" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="22" cy="22" r="11" stroke="rgba(0,102,204,0.4)" strokeWidth="1.5" strokeDasharray="3 4"/>
            </svg>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="text-center"
          >
            <h1 className="text-3xl font-bold text-white tracking-tight">MotoVault</h1>
            <p className="text-sm text-white/40 mt-1">Your motorcycle's memory</p>
          </motion.div>
        </div>

        {/* Card */}
        <GlassCard variant="strong" padding="lg">
          {emailSent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4"
            >
              <CheckCircle className="w-12 h-12 text-[#30D158] mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-white mb-2">Check your email</h2>
              <p className="text-sm text-white/50 mb-4">
                We sent a magic link to <span className="text-white/80 font-medium">{email}</span>
              </p>
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={() => { setEmailSent(false); setEmail('') }}
                className="mx-auto"
              >
                Use a different email
              </GlassButton>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="text-center mb-2">
                <h2 className="text-lg font-semibold text-white">Sign in to MotoVault</h2>
                <p className="text-sm text-white/40 mt-0.5">Track your ride's health</p>
              </div>

              {/* Google */}
              <GlassButton
                variant="default"
                size="lg"
                className="w-full"
                onClick={handleGoogle}
                loading={googleLoading}
              >
                <Chrome size={18} />
                Continue with Google
              </GlassButton>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-white/30 font-medium">or</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              {/* Magic Link */}
              <GlassInput
                type="email"
                label="Email address"
                placeholder="you@example.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                onKeyDown={e => e.key === 'Enter' && handleMagicLink()}
                error={error}
              />

              <GlassButton
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleMagicLink}
                loading={emailLoading}
              >
                <Mail size={18} />
                Send Magic Link
              </GlassButton>

              <p className="text-xs text-white/25 text-center leading-relaxed">
                By continuing, you agree to our terms of service and privacy policy.
              </p>
            </div>
          )}
        </GlassCard>

        <p className="text-center text-xs text-white/20 mt-6">
          MotoVault v1.0 · Secure &amp; Private
        </p>
      </motion.div>
    </div>
  )
}
