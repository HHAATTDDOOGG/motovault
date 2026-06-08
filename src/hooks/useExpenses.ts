import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import { supabase } from '@/lib/supabase'
import { queryKeys } from '@/lib/queryClient'
import type { Expense } from '@/types'
import type { Database } from '@/types/database'

type ExpenseInsert = Database['public']['Tables']['expenses']['Insert']

export function useExpenses(motorcycleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.expenses.all(motorcycleId ?? ''),
    queryFn: async () => {
      if (!motorcycleId) return []
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('motorcycle_id', motorcycleId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Expense[]
    },
    enabled: !!motorcycleId,
  })
}

export function useExpenseStats(motorcycleId: string | undefined) {
  const { data: expenses = [] } = useExpenses(motorcycleId)

  return useMemo(() => {
    const now = new Date()
    const currentMonth = format(now, 'yyyy-MM')
    const currentYear  = format(now, 'yyyy')

    const monthlyTotal = expenses
      .filter(e => e.created_at.startsWith(currentMonth))
      .reduce((s, e) => s + e.amount, 0)

    const yearlyTotal = expenses
      .filter(e => e.created_at.startsWith(currentYear))
      .reduce((s, e) => s + e.amount, 0)

    const totalAll = expenses.reduce((s, e) => s + e.amount, 0)

    // Last 6 months breakdown
    const monthlyBreakdown: { month: string; total: number }[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = format(d, 'yyyy-MM')
      const label = format(d, 'MMM')
      const total = expenses
        .filter(e => e.created_at.startsWith(key))
        .reduce((s, e) => s + e.amount, 0)
      monthlyBreakdown.push({ month: label, total })
    }

    // Group by month for display
    const grouped: Record<string, Expense[]> = {}
    for (const e of expenses) {
      const key = format(parseISO(e.created_at), 'MMMM yyyy')
      if (!grouped[key]) grouped[key] = []
      grouped[key].push(e)
    }

    return { monthlyTotal, yearlyTotal, totalAll, monthlyBreakdown, grouped }
  }, [expenses])
}

export function useAddExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: ExpenseInsert) => {
      const { data, error } = await supabase
        .from('expenses')
        .insert(values)
        .select()
        .single()
      if (error) throw error
      return data as Expense
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.expenses.all(data.motorcycle_id) })
    },
  })
}

export function useDeleteExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, motorcycleId }: { id: string; motorcycleId: string }) => {
      const { error } = await supabase.from('expenses').delete().eq('id', id)
      if (error) throw error
      return motorcycleId
    },
    onSuccess: (motorcycleId) => {
      qc.invalidateQueries({ queryKey: queryKeys.expenses.all(motorcycleId) })
    },
  })
}
