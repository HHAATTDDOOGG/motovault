import { cn } from '@/lib/utils'
import { BottomNav } from './BottomNav'

interface AppShellProps {
  children: React.ReactNode
  className?: string
}

export function AppShell({ children, className }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full
                        bg-[rgba(0,48,135,0.15)] blur-[80px]" />
        <div className="absolute top-1/3 -right-20 w-60 h-60 rounded-full
                        bg-[rgba(0,102,204,0.10)] blur-[60px]" />
        <div className="absolute -bottom-20 left-1/4 w-48 h-48 rounded-full
                        bg-[rgba(0,48,135,0.12)] blur-[50px]" />
      </div>

      {/* Main content */}
      <main
        className={cn(
          'relative z-10',
          'pt-[calc(3.5rem+env(safe-area-inset-top,0px))]',
          'pb-[calc(5rem+env(safe-area-inset-bottom,0px))]',
          className
        )}
      >
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
