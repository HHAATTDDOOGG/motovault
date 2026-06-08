import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-white/70 pl-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30',
            'bg-white/[0.06] border border-white/10 backdrop-blur-sm',
            'focus:outline-none focus:ring-2 focus:ring-[rgba(0,102,204,0.5)] focus:border-[rgba(0,102,204,0.4)]',
            'transition-all duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-[rgba(255,59,48,0.5)] focus:ring-[rgba(255,59,48,0.4)]',
            className
          )}
          {...props}
        />
        {hint && !error && (
          <p className="text-xs text-white/40 pl-1">{hint}</p>
        )}
        {error && (
          <p className="text-xs text-[#FF3B30] pl-1">{error}</p>
        )}
      </div>
    )
  }
)

GlassInput.displayName = 'GlassInput'

interface GlassTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

const GlassTextarea = forwardRef<HTMLTextAreaElement, GlassTextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-white/70 pl-1">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30',
            'bg-white/[0.06] border border-white/10 backdrop-blur-sm',
            'focus:outline-none focus:ring-2 focus:ring-[rgba(0,102,204,0.5)] focus:border-[rgba(0,102,204,0.4)]',
            'transition-all duration-200 resize-none',
            error && 'border-[rgba(255,59,48,0.5)]',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-[#FF3B30] pl-1">{error}</p>}
      </div>
    )
  }
)

GlassTextarea.displayName = 'GlassTextarea'

export { GlassInput, GlassTextarea }
