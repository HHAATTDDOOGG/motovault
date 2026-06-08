import { Component } from 'react'
import type { ReactNode, ErrorInfo } from 'react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
          <GlassCard className="max-w-sm w-full text-center" padding="lg">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-lg font-bold text-white mb-2">Something went wrong</h2>
            <p className="text-sm text-white/50 mb-6">
              {this.state.error?.message ?? 'An unexpected error occurred'}
            </p>
            <GlassButton
              variant="primary"
              className="w-full"
              onClick={() => window.location.reload()}
            >
              Reload App
            </GlassButton>
          </GlassCard>
        </div>
      )
    }

    return this.props.children
  }
}
