import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Plus, Trash2 } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Header } from '@/components/layout/Header'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'
import { GlassInput } from '@/components/glass/GlassInput'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge, CategoryBadge } from '@/components/common/StatusBadge'
import { LoadingScreen } from '@/components/common/LoadingScreen'
import { MaintenanceLogModal } from './MaintenanceLogModal'
import { useAuth } from '@/hooks/useAuth'
import { useMotorcycles } from '@/hooks/useMotorcycle'
import { useMaintenanceLogs, useMaintenanceTypes, useDeleteMaintenanceLog } from '@/hooks/useMaintenanceStatus'
import { formatDate, formatCurrency, formatOdometer } from '@/lib/utils'
import { MAINTENANCE_CATEGORIES } from '@/types'

export function MaintenancePage() {
  const { user }  = useAuth()
  const { data: motorcycles = [], isLoading } = useMotorcycles(user?.id)
  const motorcycle = motorcycles[0] ?? null

  const { data: logs  = [] } = useMaintenanceLogs(motorcycle?.id)
  const { data: types = [] } = useMaintenanceTypes()
  const deleteLog = useDeleteMaintenanceLog()

  const [search, setSearch]           = useState('')
  const [category, setCategory]       = useState('all')
  const [showModal, setShowModal]     = useState(false)
  const [deleteId, setDeleteId]       = useState<string | null>(null)

  const typeMap = new Map(types.map(t => [t.id, t]))

  const filtered = logs.filter(log => {
    const type = typeMap.get(log.maintenance_type_id)
    if (!type) return false
    if (category !== 'all' && type.category !== category) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        type.name.toLowerCase().includes(q) ||
        (log.notes ?? '').toLowerCase().includes(q)
      )
    }
    return true
  })

  if (isLoading) return <LoadingScreen />

  return (
    <AppShell>
      <Header
        title="Service History"
        right={
          motorcycle && (
            <GlassButton variant="primary" size="sm" onClick={() => setShowModal(true)}>
              <Plus size={16} />
              Log
            </GlassButton>
          )
        }
      />

      <div className="px-4 pt-2 pb-4 flex flex-col gap-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
          <GlassInput
            type="search"
            placeholder="Search service history…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Category filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {MAINTENANCE_CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                category === cat.value
                  ? 'bg-[rgba(0,102,204,0.25)] border-[rgba(0,102,204,0.4)] text-[#4499FF]'
                  : 'bg-white/[0.05] border-white/10 text-white/50 hover:text-white/70'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Timeline */}
        {!motorcycle ? (
          <EmptyState
            title="No motorcycle added"
            description="Add your motorcycle first to track service history."
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Search size={28} />}
            title="No service records"
            description={search ? 'No results match your search.' : 'Log your first service to get started.'}
            action={
              !search && (
                <GlassButton variant="primary" size="sm" onClick={() => setShowModal(true)}>
                  <Plus size={14} />
                  Log Service
                </GlassButton>
              )
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((log, i) => {
              const type = typeMap.get(log.maintenance_type_id)
              if (!type) return null
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                >
                  <GlassCard padding="md" className="relative">
                    <div className="flex items-start gap-3">
                      {/* Timeline dot */}
                      <div className="flex flex-col items-center gap-1 pt-1 flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-[#0066CC]" />
                        {i < filtered.length - 1 && (
                          <div className="w-px flex-1 min-h-[24px] bg-white/[0.08]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div>
                            <p className="text-sm font-semibold text-white">{type.name}</p>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <CategoryBadge category={type.category} />
                              <span className="text-xs text-white/35">
                                {formatOdometer(log.odo)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {log.cost && (
                              <span className="text-sm font-semibold text-white/80">
                                {formatCurrency(log.cost)}
                              </span>
                            )}
                            <button
                              onClick={() => setDeleteId(log.id)}
                              className="p-1.5 rounded-lg text-white/20 hover:text-[#FF3B30]
                                         hover:bg-[rgba(255,59,48,0.10)] transition-all duration-200"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-white/40">{formatDate(log.performed_at)}</p>

                        {log.notes && (
                          <p className="text-xs text-white/50 mt-1.5 leading-relaxed">{log.notes}</p>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Log modal */}
      <AnimatePresence>
        {showModal && motorcycle && (
          <ModalOverlay onClose={() => setShowModal(false)}>
            <MaintenanceLogModal
              motorcycle={motorcycle}
              onClose={() => setShowModal(false)}
            />
          </ModalOverlay>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <ModalOverlay onClose={() => setDeleteId(null)}>
            <GlassCard variant="strong" padding="lg">
              <h3 className="text-base font-semibold text-white mb-2">Delete Log?</h3>
              <p className="text-sm text-white/50 mb-5">This action cannot be undone.</p>
              <div className="flex gap-2">
                <GlassButton variant="ghost" className="flex-1" onClick={() => setDeleteId(null)}>
                  Cancel
                </GlassButton>
                <GlassButton
                  variant="danger"
                  className="flex-1"
                  loading={deleteLog.isPending}
                  onClick={async () => {
                    if (!motorcycle) return
                    await deleteLog.mutateAsync({ id: deleteId!, motorcycleId: motorcycle.id })
                    setDeleteId(null)
                  }}
                >
                  Delete
                </GlassButton>
              </div>
            </GlassCard>
          </ModalOverlay>
        )}
      </AnimatePresence>
    </AppShell>
  )
}

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <motion.div
      key="modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm px-4 pb-8"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-lg"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
