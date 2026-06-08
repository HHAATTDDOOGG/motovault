import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Trash2, Fuel } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Header } from '@/components/layout/Header'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingScreen } from '@/components/common/LoadingScreen'
import { FuelLogModal } from './FuelLogModal'
import { useAuth } from '@/hooks/useAuth'
import { useMotorcycles } from '@/hooks/useMotorcycle'
import { useFuelStats, useDeleteFuelLog } from '@/hooks/useFuelLogs'
import { formatDate, formatCurrency, formatOdometer } from '@/lib/utils'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts'

export function FuelPage() {
  const { user } = useAuth()
  const { data: motorcycles = [], isLoading } = useMotorcycles(user?.id)
  const motorcycle = motorcycles[0] ?? null
  const { stats, logsWithKmL } = useFuelStats(motorcycle?.id)
  const deleteLog = useDeleteFuelLog()
  const [showModal, setShowModal] = useState(false)

  const chartData = [...logsWithKmL]
    .filter(l => l.kmL !== null)
    .slice(0, 15)
    .reverse()
    .map((l, i) => ({
      fill: i + 1,
      kmL: parseFloat((l.kmL ?? 0).toFixed(2)),
      date: formatDate(l.created_at),
    }))

  if (isLoading) return <LoadingScreen />

  return (
    <AppShell>
      <Header
        title="Fuel Tracker"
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
        {!motorcycle ? (
          <EmptyState title="No motorcycle" description="Add your motorcycle first." />
        ) : (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                label="Last Fill-up"
                value={stats.lastKmL ? `${stats.lastKmL.toFixed(1)} km/L` : '—'}
                color="#0066CC"
              />
              <StatCard
                label="Best Efficiency"
                value={stats.bestKmL ? `${stats.bestKmL.toFixed(1)} km/L` : '—'}
                color="#30D158"
              />
              <StatCard
                label="Average"
                value={stats.avgKmL ? `${stats.avgKmL.toFixed(1)} km/L` : '—'}
                color="#FF9500"
              />
              <StatCard
                label="Total Spent"
                value={formatCurrency(stats.totalSpent)}
                color="#FF3B30"
              />
            </div>

            {/* Chart */}
            {chartData.length >= 2 && (
              <GlassCard padding="md">
                <p className="text-xs font-medium text-white/50 mb-3">Efficiency Trend (km/L)</p>
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="fill"
                      stroke="rgba(255,255,255,0.2)"
                      tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                      label={{ value: 'Fill #', position: 'insideBottomRight', offset: -5, fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                    />
                    <YAxis
                      stroke="rgba(255,255,255,0.2)"
                      tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                      domain={['auto', 'auto']}
                    />
                    {stats.avgKmL && (
                      <ReferenceLine
                        y={stats.avgKmL}
                        stroke="rgba(255,149,0,0.5)"
                        strokeDasharray="4 4"
                        label={{ value: 'avg', fill: 'rgba(255,149,0,0.7)', fontSize: 9 }}
                      />
                    )}
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(20,20,20,0.9)',
                        border: '1px solid rgba(255,255,255,0.10)',
                        borderRadius: 12,
                        color: 'white',
                        fontSize: 12,
                      }}
                      formatter={(v: number) => [`${v} km/L`, 'Efficiency']}
                      labelFormatter={l => `Fill #${l}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="kmL"
                      stroke="#0066CC"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#0066CC', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#4499FF' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </GlassCard>
            )}

            {/* Log list */}
            {logsWithKmL.length === 0 ? (
              <EmptyState
                icon={<Fuel size={28} />}
                title="No fuel logs yet"
                description="Track your fill-ups to see efficiency trends."
                action={
                  <GlassButton variant="primary" size="sm" onClick={() => setShowModal(true)}>
                    <Plus size={14} />
                    Log Fill-up
                  </GlassButton>
                }
              />
            ) : (
              <div className="flex flex-col gap-2">
                {logsWithKmL.map((log, i) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <GlassCard padding="md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-[rgba(0,102,204,0.15)] border border-[rgba(0,102,204,0.2)]
                                          flex items-center justify-center flex-shrink-0">
                            <Fuel size={14} className="text-[#0066CC]" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-white">
                                {log.liters} L
                              </span>
                              {log.kmL !== null && (
                                <span className="text-xs font-medium text-[#30D158]">
                                  {log.kmL.toFixed(1)} km/L
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-white/40">{formatOdometer(log.odo)}</span>
                              <span className="text-xs text-white/25">{formatDate(log.created_at)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {log.cost && (
                            <span className="text-sm font-semibold text-white/70">
                              {formatCurrency(log.cost)}
                            </span>
                          )}
                          <button
                            onClick={() => deleteLog.mutate({ id: log.id, motorcycleId: motorcycle.id })}
                            className="p-1.5 rounded-lg text-white/20 hover:text-[#FF3B30]
                                       hover:bg-[rgba(255,59,48,0.10)] transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {showModal && motorcycle && (
          <ModalOverlay onClose={() => setShowModal(false)}>
            <FuelLogModal motorcycle={motorcycle} onClose={() => setShowModal(false)} />
          </ModalOverlay>
        )}
      </AnimatePresence>
    </AppShell>
  )
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <GlassCard padding="md">
      <p className="text-xs text-white/40 mb-1">{label}</p>
      <p className="text-lg font-bold" style={{ color }}>{value}</p>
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
