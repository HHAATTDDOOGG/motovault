import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Header } from '@/components/layout/Header'
import { GlassButton } from '@/components/glass/GlassButton'
import { LoadingScreen } from '@/components/common/LoadingScreen'
import { EmptyState } from '@/components/common/EmptyState'
import { MotorcycleCard } from './MotorcycleCard'
import { MaintenanceSection } from './MaintenanceSection'
import { FAB } from './FAB'
import { OdometerUpdateForm } from './OdometerUpdateForm'
import { useAuth } from '@/hooks/useAuth'
import { useMotorcycles } from '@/hooks/useMotorcycle'
import { useMaintenanceStatuses } from '@/hooks/useMaintenanceStatus'
import { useHealthScore } from '@/hooks/useHealthScore'
import { usePushNotifications } from '@/hooks/usePushNotifications'
import type { FABAction } from '@/types'

// Modal imports (defined in their respective feature folders)
import { MaintenanceLogModal }  from '@/features/maintenance/MaintenanceLogModal'
import { FuelLogModal }         from '@/features/fuel/FuelLogModal'
import { ExpenseModal }         from '@/features/expenses/ExpenseModal'

type ModalType = FABAction | 'none'

export function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: motorcycles = [], isLoading } = useMotorcycles(user?.id)
  const [activeModal, setActiveModal] = useState<ModalType>('none')

  const motorcycle = motorcycles[0] ?? null

  const { statuses, grouped, isLoading: statusLoading } = useMaintenanceStatuses(
    motorcycle?.id,
    motorcycle?.current_odo ?? 0,
    motorcycle?.created_at ?? new Date().toISOString()
  )

  const healthScore = useHealthScore(statuses)

  const { permission, isSubscribed, subscribe } = usePushNotifications(user?.id)

  function handleFABAction(action: FABAction) {
    setActiveModal(action)
  }

  if (isLoading) return <LoadingScreen />

  return (
    <AppShell>
      <Header
        left={
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[rgba(0,48,135,0.6)] border border-[rgba(0,102,204,0.3)]
                            flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="5.5" stroke="#4499FF" strokeWidth="1.5"/>
                <circle cx="8" cy="8" r="2.5" fill="#0066CC"/>
                <path d="M8 2.5v1.5M8 12v1.5M2.5 8H4M12 8h1.5" stroke="#4499FF" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-sm font-bold text-white tracking-tight">MotoVault</span>
          </div>
        }
        right={
          <div className="flex items-center gap-1">
            {permission !== 'granted' && !isSubscribed && (
              <GlassButton variant="ghost" size="sm" onClick={subscribe} className="px-2">
                <Bell size={16} className="text-[#FF9500]" />
              </GlassButton>
            )}
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => navigate('/garage')}
              className="px-2"
            >
              <Settings size={16} />
            </GlassButton>
          </div>
        }
        transparent
      />

      <div className="px-4 pt-2 pb-4 flex flex-col gap-5">
        {/* No motorcycle state */}
        {!motorcycle ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <EmptyState
              icon={
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="16" cy="16" r="5" fill="currentColor" fillOpacity="0.3"/>
                  <path d="M16 4v4M16 24v4M4 16h4M24 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              }
              title="Add your motorcycle"
              description="Set up your bike to start tracking maintenance, fuel, and expenses."
              action={
                <GlassButton variant="primary" onClick={() => navigate('/garage')}>
                  Add Motorcycle
                </GlassButton>
              }
            />
          </motion.div>
        ) : (
          <>
            {/* Motorcycle card */}
            <MotorcycleCard
              motorcycle={motorcycle}
              healthScore={healthScore}
              onEditOdo={() => setActiveModal('update_odometer')}
            />

            {/* Maintenance sections */}
            {!statusLoading && (
              <div className="flex flex-col gap-4">
                <MaintenanceSection
                  status="overdue"
                  items={grouped.overdue}
                  defaultOpen={true}
                />
                <MaintenanceSection
                  status="due_soon"
                  items={grouped.dueSoon}
                  defaultOpen={true}
                />
                <MaintenanceSection
                  status="healthy"
                  items={grouped.healthy}
                  defaultOpen={false}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* FAB */}
      {motorcycle && <FAB onAction={handleFABAction} />}

      {/* Modals */}
      <AnimatePresence>
        {activeModal !== 'none' && motorcycle && (
          <ModalOverlay onClose={() => setActiveModal('none')}>
            {activeModal === 'log_maintenance' && (
              <MaintenanceLogModal
                motorcycle={motorcycle}
                onClose={() => setActiveModal('none')}
              />
            )}
            {activeModal === 'update_odometer' && (
              <OdometerUpdateForm
                motorcycle={motorcycle}
                onClose={() => setActiveModal('none')}
              />
            )}
            {activeModal === 'fuel_log' && (
              <FuelLogModal
                motorcycle={motorcycle}
                onClose={() => setActiveModal('none')}
              />
            )}
            {activeModal === 'expense' && (
              <ExpenseModal
                motorcycle={motorcycle}
                onClose={() => setActiveModal('none')}
              />
            )}
          </ModalOverlay>
        )}
      </AnimatePresence>
    </AppShell>
  )
}

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <motion.div
      key="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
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
