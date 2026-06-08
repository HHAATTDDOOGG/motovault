import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Edit3, Plus, FileDown, LogOut } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Header } from '@/components/layout/Header'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'
import { LoadingScreen } from '@/components/common/LoadingScreen'
import { EmptyState } from '@/components/common/EmptyState'
import { HealthScoreRing } from '@/components/common/HealthScoreRing'
import { MotorcycleForm } from './MotorcycleForm'
import { QRCodeCard } from './QRCodeCard'
import { MaintenanceTypeSettings } from '@/features/maintenance/MaintenanceTypeSettings'
import { useAuth, signOut } from '@/hooks/useAuth'
import { useMotorcycles } from '@/hooks/useMotorcycle'
import { useMaintenanceStatuses } from '@/hooks/useMaintenanceStatus'
import { useHealthScore } from '@/hooks/useHealthScore'
import { useFuelStats } from '@/hooks/useFuelLogs'
import { useExpenses } from '@/hooks/useExpenses'
import { useMaintenanceLogs, useMaintenanceTypes } from '@/hooks/useMaintenanceStatus'
import { exportServiceRecordPDF } from '@/lib/pdfExport'
import { useFuelLogs } from '@/hooks/useFuelLogs'
import { formatOdometer, formatCurrency } from '@/lib/utils'

export function GaragePage() {
  const { user } = useAuth()
  const { data: motorcycles = [], isLoading } = useMotorcycles(user?.id)
  const motorcycle = motorcycles[0] ?? null

  const [showForm, setShowForm] = useState(false)
  const [exporting, setExporting] = useState(false)

  const { statuses } = useMaintenanceStatuses(
    motorcycle?.id,
    motorcycle?.current_odo ?? 0,
    motorcycle?.created_at ?? new Date().toISOString()
  )
  const healthScore = useHealthScore(statuses)
  const { stats: fuelStats } = useFuelStats(motorcycle?.id)
  const { data: expenses = [] } = useExpenses(motorcycle?.id)
  const { data: logs = [] } = useMaintenanceLogs(motorcycle?.id)
  const { data: types = [] } = useMaintenanceTypes()
  const { data: fuelLogs = [] } = useFuelLogs(motorcycle?.id)

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0)

  async function handleExportPDF() {
    if (!motorcycle) return
    setExporting(true)
    try {
      await exportServiceRecordPDF({
        motorcycle,
        maintenanceLogs: logs,
        maintenanceTypes: types,
        fuelLogs,
        expenses,
      })
    } finally {
      setExporting(false)
    }
  }

  if (isLoading) return <LoadingScreen />

  return (
    <AppShell>
      <Header
        title="Garage"
        right={
          <GlassButton variant="ghost" size="sm" onClick={() => signOut()} className="px-2">
            <LogOut size={16} />
          </GlassButton>
        }
      />

      <div className="px-4 pt-2 pb-4 flex flex-col gap-4">
        {!motorcycle ? (
          <EmptyState
            title="No motorcycle yet"
            description="Add your motorcycle to start tracking."
            action={
              <GlassButton variant="primary" onClick={() => setShowForm(true)}>
                <Plus size={16} />
                Add Motorcycle
              </GlassButton>
            }
          />
        ) : (
          <>
            {/* Profile card */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <GlassCard variant="strong" padding="lg" className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[rgba(0,48,135,0.2)] to-transparent
                                pointer-events-none rounded-2xl" />
                <div className="relative flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs text-white/40 uppercase tracking-widest mb-0.5">
                      {motorcycle.year} · {motorcycle.manufacturer}
                    </p>
                    <h2 className="text-2xl font-bold text-white tracking-tight">{motorcycle.name}</h2>
                    <p className="text-sm text-white/50 mt-0.5">{motorcycle.model}</p>
                    {motorcycle.plate_number && (
                      <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-lg
                                      bg-white/[0.07] border border-white/10">
                        <span className="text-xs font-mono font-semibold text-white/70 tracking-wider">
                          {motorcycle.plate_number}
                        </span>
                      </div>
                    )}
                  </div>
                  <HealthScoreRing score={healthScore.score} size="lg" showLabel />
                </div>

                <div className="relative flex items-center gap-2 mt-4">
                  <GlassButton
                    variant="default"
                    size="sm"
                    onClick={() => setShowForm(true)}
                  >
                    <Edit3 size={14} />
                    Edit
                  </GlassButton>
                  <GlassButton
                    variant="default"
                    size="sm"
                    onClick={handleExportPDF}
                    loading={exporting}
                  >
                    <FileDown size={14} />
                    Export PDF
                  </GlassButton>
                </div>
              </GlassCard>
            </motion.div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Odometer"       value={formatOdometer(motorcycle.current_odo)} />
              <StatCard label="Total Expenses" value={formatCurrency(totalExpenses)} />
              <StatCard label="Services Logged" value={String(logs.length)} />
              <StatCard
                label="Avg Fuel Efficiency"
                value={fuelStats.avgKmL ? `${fuelStats.avgKmL.toFixed(1)} km/L` : '—'}
              />
              <StatCard
                label="Overdue Items"
                value={String(healthScore.overdueCount)}
                valueColor="#FF3B30"
              />
              <StatCard
                label="Health Score"
                value={`${Math.round(healthScore.score)}%`}
                valueColor={healthScore.score >= 80 ? '#30D158' : healthScore.score >= 50 ? '#FF9500' : '#FF3B30'}
              />
            </div>

            {/* QR Code */}
            <QRCodeCard motorcycle={motorcycle} />

            {/* Interval settings */}
            <GlassCard padding="lg">
              <h3 className="text-sm font-semibold text-white mb-4">Maintenance Intervals</h3>
              <MaintenanceTypeSettings motorcycle={motorcycle} />
            </GlassCard>
          </>
        )}
      </div>

      {/* Motorcycle form modal */}
      <AnimatePresence>
        {showForm && (
          <ModalOverlay onClose={() => setShowForm(false)}>
            <MotorcycleForm
              existing={motorcycle ?? undefined}
              onClose={() => setShowForm(false)}
            />
          </ModalOverlay>
        )}
      </AnimatePresence>
    </AppShell>
  )
}

function StatCard({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <GlassCard padding="md">
      <p className="text-xs text-white/40 mb-1">{label}</p>
      <p className="text-lg font-bold" style={{ color: valueColor ?? 'white' }}>{value}</p>
    </GlassCard>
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
