import { useState } from 'react'
import { DollarSign } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassInput, GlassTextarea } from '@/components/glass/GlassInput'
import { GlassButton } from '@/components/glass/GlassButton'
import { useAddExpense } from '@/hooks/useExpenses'
import type { Motorcycle } from '@/types'

interface ExpenseModalProps {
  motorcycle: Motorcycle
  onClose: () => void
}

export function ExpenseModal({ motorcycle, onClose }: ExpenseModalProps) {
  const addExpense = useAddExpense()
  const [title, setTitle]   = useState('')
  const [amount, setAmount] = useState('')
  const [notes, setNotes]   = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!title.trim())                           e.title  = 'Required'
    if (!amount || isNaN(parseFloat(amount)))    e.amount = 'Enter a valid amount'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    try {
      await addExpense.mutateAsync({
        motorcycle_id: motorcycle.id,
        title: title.trim(),
        amount: parseFloat(amount),
        notes: notes.trim() || null,
      })
      onClose()
    } catch (e) {
      setErrors({ submit: e instanceof Error ? e.message : 'Save failed' })
    }
  }

  return (
    <GlassCard variant="strong" padding="lg">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-[rgba(255,149,0,0.15)] border border-[rgba(255,149,0,0.25)]
                        flex items-center justify-center">
          <DollarSign size={18} className="text-[#FF9500]" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Add Expense</h3>
          <p className="text-xs text-white/40">{motorcycle.name}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <GlassInput
          label="Description"
          value={title}
          onChange={e => { setTitle(e.target.value); setErrors(v => ({ ...v, title: '' })) }}
          placeholder="Tires, registration, accessories…"
          error={errors.title}
        />
        <GlassInput
          label="Amount (₱)"
          type="number"
          inputMode="decimal"
          value={amount}
          onChange={e => { setAmount(e.target.value); setErrors(v => ({ ...v, amount: '' })) }}
          placeholder="0.00"
          error={errors.amount}
        />
        <GlassTextarea
          label="Notes — optional"
          rows={2}
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Additional details…"
        />

        {errors.submit && (
          <p className="text-sm text-[#FF3B30] bg-[rgba(255,59,48,0.10)] rounded-xl px-3 py-2">
            {errors.submit}
          </p>
        )}

        <div className="flex gap-2">
          <GlassButton variant="ghost" className="flex-1" onClick={onClose}>Cancel</GlassButton>
          <GlassButton
            variant="primary"
            className="flex-1"
            onClick={handleSubmit}
            loading={addExpense.isPending}
          >
            Save
          </GlassButton>
        </div>
      </div>
    </GlassCard>
  )
}
