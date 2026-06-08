import { useState } from 'react'
import { format } from 'date-fns'
import { Wrench } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassInput, GlassTextarea } from '@/components/glass/GlassInput'
import { GlassButton } from '@/components/glass/GlassButton'
import { useLogMaintenance, useMaintenanceTypes } from '@/hooks/useMaintenanceStatus'
import { useUpdateOdometer } from '@/hooks/useMotorcycle'
import type { Motorcycle } from '@/types'

interface MaintenanceLogModalProps {
  motorcycle: Motorcycle
  onClose: () => void
  preselectedTypeId?: string
}

export function MaintenanceLogModal({ motorcycle, onClose, preselectedTypeId }: MaintenanceLogModalProps) {
  const { data: types = [] } = useMaintenanceTypes()
  const logMaintenance = useLogMaintenance()
  const updateOdo = useUpdateOdometer()

  const [typeId, setTypeId]   = useState(preselectedTypeId ?? '')
  const [odo, setOdo]         = useState(String(motorcycle.current_odo))
  const [cost, setCost]       = useState('')
  const [notes, setNotes]     = useState('')
  const [date, setDate]       = useState(format(new Date(), 'yyyy-MM-dd'))
  const [errors, setErrors]   = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!typeId)          e.type = 'Select a maintenance type'
    if (!odo || isNaN(parseInt(odo))) e.odo = 'Enter a valid odometer reading'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    const odoNum = parseInt(odo, 10)
    try {
      await logMaintenance.mutateAsync({
        motorcycle_id: motorcycle.id,
        maintenance_type_id: typeId,
        odo: odoNum,
        cost: cost ? parseFloat(cost) : null,
        notes: notes || null,
        performed_at: date,
      })
      // Update odometer if higher than current
      if (odoNum > motorcycle.current_odo) {
        await updateOdo.mutateAsync({ id: motorcycle.id, odo: odoNum })
      }
      onClose()
    } catch (e) {
      setErrors({ submit: e instanceof Error ? e.message : 'Save failed' })
    }
  }

  // Group types by category
  const grouped: Record<string, typeof types> = {}
  for (const t of types) {
    if (!grouped[t.category]) grouped[t.category] = []
    grouped[t.category].push(t)
  }

  return (
    <GlassCard variant="strong" padding="lg">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-[rgba(0,102,204,0.2)] border border-[rgba(0,102,204,0.3)]
                        flex items-center justify-center">
          <Wrench size={18} className="text-[#0066CC]" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Log Service</h3>
          <p className="text-xs text-white/40">{motorcycle.name}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-1">
        {/* Maintenance Type */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-white/70 pl-1">Service Type</label>
          <select
            value={typeId}
            onChange={e => { setTypeId(e.target.value); setErrors(v => ({ ...v, type: '' })) }}
            className="w-full rounded-xl px-4 py-3 text-sm text-white
                       bg-white/[0.06] border border-white/10 backdrop-blur-sm
                       focus:outline-none focus:ring-2 focus:ring-[rgba(0,102,204,0.5)]
                       transition-all duration-200"
            style={{ colorScheme: 'dark' }}
          >
            <option value="" disabled className="bg-[#1a1a1a]">Select service type…</option>
            {Object.entries(grouped).map(([cat, items]) => (
              <optgroup key={cat} label={cat} className="bg-[#1a1a1a]">
                {items.map(t => (
                  <option key={t.id} value={t.id} className="bg-[#1a1a1a]">{t.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          {errors.type && <p className="text-xs text-[#FF3B30] pl-1">{errors.type}</p>}
        </div>

        <GlassInput
          label="Odometer (km)"
          type="number"
          inputMode="numeric"
          value={odo}
          onChange={e => { setOdo(e.target.value); setErrors(v => ({ ...v, odo: '' })) }}
          error={errors.odo}
        />

        <GlassInput
          label="Cost (₱) — optional"
          type="number"
          inputMode="decimal"
          value={cost}
          onChange={e => setCost(e.target.value)}
          placeholder="0.00"
        />

        <GlassInput
          label="Date performed"
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />

        <GlassTextarea
          label="Notes — optional"
          rows={2}
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Parts used, shop name, observations…"
        />

        {errors.submit && (
          <p className="text-sm text-[#FF3B30] bg-[rgba(255,59,48,0.10)] rounded-xl px-3 py-2">
            {errors.submit}
          </p>
        )}
      </div>

      <div className="flex gap-2 mt-5">
        <GlassButton variant="ghost" className="flex-1" onClick={onClose}>
          Cancel
        </GlassButton>
        <GlassButton
          variant="primary"
          className="flex-1"
          onClick={handleSubmit}
          loading={logMaintenance.isPending || updateOdo.isPending}
        >
          Save Log
        </GlassButton>
      </div>
    </GlassCard>
  )
}
