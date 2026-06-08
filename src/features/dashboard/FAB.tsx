import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Wrench, Gauge, Fuel, DollarSign } from 'lucide-react'
import type { FABAction } from '@/types'

interface FABProps {
  onAction: (action: FABAction) => void
}

const actions: { id: FABAction; icon: typeof Wrench; label: string; color: string }[] = [
  { id: 'log_maintenance',  icon: Wrench,     label: 'Log Service',      color: '#0066CC' },
  { id: 'update_odometer',  icon: Gauge,      label: 'Update ODO',       color: '#5E5CE6' },
  { id: 'fuel_log',         icon: Fuel,       label: 'Fuel Log',         color: '#30D158' },
  { id: 'expense',          icon: DollarSign, label: 'Add Expense',      color: '#FF9500' },
]

export function FAB({ onAction }: FABProps) {
  const [open, setOpen] = useState(false)

  function handleAction(action: FABAction) {
    setOpen(false)
    onAction(action)
  }

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="fab-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Action buttons */}
      <div className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px)+16px)] right-5 z-50
                      flex flex-col-reverse items-end gap-3">
        <AnimatePresence>
          {open && actions.map(({ id, icon: Icon, label, color }, i) => (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.25, delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
              className="flex items-center gap-3"
            >
              {/* Label */}
              <div className="bg-black/70 backdrop-blur-xl border border-white/10
                              rounded-xl px-3 py-1.5 shadow-lg">
                <span className="text-sm font-medium text-white">{label}</span>
              </div>

              {/* Icon button */}
              <button
                onClick={() => handleAction(id)}
                className="w-12 h-12 rounded-full flex items-center justify-center
                           border border-white/15 backdrop-blur-xl shadow-lg
                           transition-all duration-150 active:scale-95"
                style={{
                  backgroundColor: `${color}26`,
                  boxShadow: `0 0 20px ${color}40`,
                }}
              >
                <Icon size={20} style={{ color }} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main FAB */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileTap={{ scale: 0.92 }}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px)+16px)] right-5 z-50
                   w-14 h-14 rounded-full
                   bg-[rgba(0,48,135,0.85)] border border-[rgba(0,102,204,0.5)]
                   flex items-center justify-center backdrop-blur-xl
                   shadow-[0_0_30px_rgba(0,102,204,0.5),0_8px_24px_rgba(0,0,0,0.5)]
                   transition-all duration-200 hover:bg-[rgba(0,68,160,0.9)]"
        style={{
          bottom: `calc(5rem + env(safe-area-inset-bottom, 0px) + 20px)`,
        }}
      >
        <motion.div
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          {open ? <X size={22} className="text-white" /> : <Plus size={22} className="text-white" />}
        </motion.div>
      </motion.button>
    </>
  )
}
