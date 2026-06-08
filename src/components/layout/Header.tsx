import { cn } from '@/lib/utils'

interface HeaderProps {
  title?: string
  left?: React.ReactNode
  right?: React.ReactNode
  transparent?: boolean
  className?: string
}

export function Header({ title, left, right, transparent = false, className }: HeaderProps) {
  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-30 pt-safe',
        !transparent && 'bg-black/50 backdrop-blur-2xl border-b border-white/[0.06]',
        className
      )}
    >
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3 min-w-[60px]">
          {left}
        </div>

        {title && (
          <h1 className="text-base font-semibold text-white tracking-tight absolute left-1/2 -translate-x-1/2">
            {title}
          </h1>
        )}

        <div className="flex items-center gap-2 min-w-[60px] justify-end">
          {right}
        </div>
      </div>
    </header>
  )
}
