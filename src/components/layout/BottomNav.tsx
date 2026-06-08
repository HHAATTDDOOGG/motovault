import { NavLink } from 'react-router-dom'
import { Home, Wrench, Gauge, Fuel, DollarSign } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/',            icon: Home,       label: 'Home'       },
  { to: '/maintenance', icon: Wrench,     label: 'Service'    },
  { to: '/garage',      icon: Gauge,      label: 'Garage'     },
  { to: '/fuel',        icon: Fuel,       label: 'Fuel'       },
  { to: '/expenses',    icon: DollarSign, label: 'Expenses'   },
]

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40
                    bg-black/60 backdrop-blur-2xl border-t border-white/[0.08]
                    pb-safe">
      <div className="flex items-center justify-around px-2 pt-2 pb-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl',
                'transition-all duration-200 min-w-[56px]',
                isActive
                  ? 'text-[#0066CC]'
                  : 'text-white/40 hover:text-white/60'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className={cn(
                  'relative flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-200',
                  isActive && 'bg-[rgba(0,102,204,0.2)]'
                )}>
                  <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
                  {isActive && (
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#0066CC]" />
                  )}
                </div>
                <span className={cn(
                  'text-[10px] font-medium tracking-wide transition-all duration-200',
                  isActive ? 'text-[#0066CC]' : 'text-white/30'
                )}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
