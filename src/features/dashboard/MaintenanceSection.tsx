import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { MaintenanceItem } from './MaintenanceItem'
import { cn } from '@/lib/utils'
import type { MaintenanceStatusItem, MaintenanceStatus } from '@/types'

interface MaintenanceSectionProps {
  status: MaintenanceStatus
  items: MaintenanceStatusItem[]
  defaultOpen?: boolean
}

const sectionConfig: Record<MaintenanceStatus, {
  label: string
  color: string
  emptyText: string
  icon: string
}> = {
  overdue:  {
    label: 'Overdue',
    color: 'text-[#FF3B30]',
    emptyText: 'Nothing overdue',
    icon: '🔴',
  },
  due_soon: {
    label: 'Due Soon',
    color: 'text-[#FF9500]',
    emptyText: 'Nothing due soon',
    icon: '🟠',
  },
  healthy:  {
    label: 'Healthy',
    color: 'text-[#30D158]',
    emptyText: 'All items are healthy',
    icon: '🟢',
  },
}

export function MaintenanceSection({ status, items, defaultOpen = true }: MaintenanceSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const cfg = sectionConfig[status]

  return (
    <div>
      {/* Section header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 w-full mb-2 group"
      >
        <span className="text-base">{cfg.icon}</span>
        <span className={cn('text-sm font-semibold', cfg.color)}>{cfg.label}</span>
        <span className="text-xs text-white/30 font-medium ml-0.5">
          ({items.length})
        </span>
        <div className="flex-1" />
        <motion.div
          animate={{ rotate: open ? 0 : -90 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={16} className="text-white/30 group-hover:text-white/50" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="section-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            {items.length === 0 ? (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-sm text-white/30">{cfg.emptyText}</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {items.map((item, i) => (
                  <MaintenanceItem key={item.type.id} item={item} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
