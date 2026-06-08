import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Trash2, DollarSign } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Header } from '@/components/layout/Header'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingScreen } from '@/components/common/LoadingScreen'
import { ExpenseModal } from './ExpenseModal'
import { useAuth } from '@/hooks/useAuth'
import { useMotorcycles } from '@/hooks/useMotorcycle'
import { useExpenses, useExpenseStats, useDeleteExpense } from '@/hooks/useExpenses'
import { formatDate, formatCurrency } from '@/lib/utils'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from 'recharts'

export function ExpensePage() {
  const { user } = useAuth()
  const { data: motorcycles = [], isLoading } = useMotorcycles(user?.id)
  const motorcycle = motorcycles[0] ?? null
  const { data: expenses = [] } = useExpenses(motorcycle?.id)
  const stats = useExpenseStats(motorcycle?.id)
  const deleteExpense = useDeleteExpense()
  const [showModal, setShowModal] = useState(false)

  if (isLoading) return <LoadingScreen />

  return (
    <AppShell>
      <Header
        title="Expenses"
        right={
          motorcycle && (
            <GlassButton variant="primary" size="sm" onClick={() => setShowModal(true)}>
              <Plus size={16} />
              Add
            </GlassButton>
          )
        }
      />

      <div className="px-4 pt-2 pb-4 flex flex-col gap-4">
        {!motorcycle ? (
          <EmptyState title="No motorcycle" description="Add your motorcycle first." />
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-3">
              <GlassCard padding="md">
                <p className="text-xs text-white/40 mb-1">This Month</p>
                <p className="text-xl font-bold text-white">
                  {formatCurrency(stats.monthlyTotal)}
                </p>
              </GlassCard>
              <GlassCard padding="md">
                <p className="text-xs text-white/40 mb-1">This Year</p>
                <p className="text-xl font-bold text-[#FF9500]">
                  {formatCurrency(stats.yearlyTotal)}
                </p>
              </GlassCard>
            </div>

            {/* Bar chart */}
            {stats.monthlyBreakdown.some(m => m.total > 0) && (
              <GlassCard padding="md">
                <p className="text-xs font-medium text-white/50 mb-3">Last 6 Months</p>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={stats.monthlyBreakdown} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                      dataKey="month"
                      stroke="rgba(255,255,255,0.2)"
                      tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                    />
                    <YAxis
                      stroke="rgba(255,255,255,0.2)"
                      tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                      tickFormatter={v => `₱${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(20,20,20,0.9)',
                        border: '1px solid rgba(255,255,255,0.10)',
                        borderRadius: 12,
                        color: 'white',
                        fontSize: 12,
                      }}
                      formatter={(v: number) => [formatCurrency(v), 'Expenses']}
                    />
                    <Bar
                      dataKey="total"
                      fill="rgba(0,102,204,0.6)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            )}

            {/* Expense list grouped by month */}
            {expenses.length === 0 ? (
              <EmptyState
                icon={<DollarSign size={28} />}
                title="No expenses yet"
                description="Track money spent on your motorcycle."
                action={
                  <GlassButton variant="primary" size="sm" onClick={() => setShowModal(true)}>
                    <Plus size={14} />
                    Add Expense
                  </GlassButton>
                }
              />
            ) : (
              Object.entries(stats.grouped).map(([month, items]) => (
                <div key={month}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                      {month}
                    </span>
                    <span className="text-xs font-semibold text-white/50">
                      {formatCurrency(items.reduce((s, e) => s + e.amount, 0))}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {items.map((exp, i) => (
                      <motion.div
                        key={exp.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <GlassCard padding="md">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="w-8 h-8 rounded-xl bg-[rgba(255,149,0,0.12)] border border-[rgba(255,149,0,0.20)]
                                              flex items-center justify-center flex-shrink-0">
                                <DollarSign size={14} className="text-[#FF9500]" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{exp.title}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-white/30">{formatDate(exp.created_at)}</span>
                                  {exp.notes && (
                                    <span className="text-xs text-white/25 truncate">{exp.notes}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0 pl-2">
                              <span className="text-sm font-bold text-white">
                                {formatCurrency(exp.amount)}
                              </span>
                              <button
                                onClick={() => deleteExpense.mutate({ id: exp.id, motorcycleId: motorcycle.id })}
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
                </div>
              ))
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {showModal && motorcycle && (
          <ModalOverlay onClose={() => setShowModal(false)}>
            <ExpenseModal motorcycle={motorcycle} onClose={() => setShowModal(false)} />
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
