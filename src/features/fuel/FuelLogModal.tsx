import { useState } from 'react'
import { Fuel } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassInput } from '@/components/glass/GlassInput'
import { GlassButton } from '@/components/glass/GlassButton'
import { useLogFuel } from '@/hooks/useFuelLogs'
import { useUpdateOdometer } from '@/hooks/useMotorcycle'
import type { Motorcycle } from '@/types'

interface FuelLogModalProps {
  motorcycle: Motorcycle
  onClose: () => void
}

export function FuelLogModal({ motorcycle, onClose }: FuelLogModalProps) {
  const logFuel = useLogFuel()
  const updateOdo = useUpdateOdometer()

  const [odo, setOdo]       = useState(String(motorcycle.current_odo))
  const [liters, setLiters] = useState('')
  const [cost, setCost]     = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    const o = parseInt(odo, 10)
    const l = parseFloat(liters)
    if (isNaN(o) || o < 0)            e.odo = 'Enter valid odometer'
    if (isNaN(l) || l <= 0)           e.liters = 'Enter liters filled'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    const odoNum = parseInt(odo, 10)
    try {
      await logFuel.mutateAsync({
        motorcycle_id: motorcycle.id,
        odo: odoNum,
        liters: parseFloat(liters),
        cost: cost ? parseFloat(cost) : null,
      })
      if (odoNum > motorcycle.current_odo) {
        await updateOdo.mutateAsync({ id: motorcycle.id, odo: odoNum })
      }
      onClose()
    } catch (e) {
      setErrors({ submit: e instanceof Error ? e.message : 'Save failed' })
    }
  }

  return (
    <GlassCard variant="strong" padding="lg">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-[rgba(48,209,88,0.15)] border border-[rgba(48,209,88,0.25)]
                        flex items-center justify-center">
          <Fuel size={18} className="text-[#30D158]" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Log Fuel</h3>
          <p className="text-xs text-white/40">{motorcycle.name}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <GlassInput
          label="Odometer (km)"
          type="number"
          inputMode="numeric"
          value={odo}
          onChange={e => { setOdo(e.target.value); setErrors(v => ({ ...v, odo: '' })) }}
          error={errors.odo}
        />
        <div className="flex gap-2">
          <GlassInput
            label="Liters filled"
            type="number"
            inputMode="decimal"
            value={liters}
            onChange={e => { setLiters(e.target.value); setErrors(v => ({ ...v, liters: '' })) }}
            placeholder="e.g. 5.5"
            error={errors.liters}
          />
          <GlassInput
            label="Cost (₱) optional"
            type="number"
            inputMode="decimal"
            value={cost}
            onChange={e => setCost(e.target.value)}
            placeholder="0.00"
          />
        </div>

        {/* Preview efficiency */}
        {liters && parseFloat(liters) > 0 && odo && parseInt(odo) > motorcycle.current_odo && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[rgba(48,209,88,0.10)] border border-[rgba(48,209,88,0.20)]">
            <Fuel size={14} className="text-[#30D158]" />
            <span className="text-xs text-[#30D158] font-medium">
              {((parseInt(odo) - motorcycle.current_odo) / parseFloat(liters)).toFixed(1)} km/L this fill-up
            </span>
          </div>
        )}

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
            loading={logFuel.isPending}
          >
            Save
          </GlassButton>
        </div>
      </div>
    </GlassCard>
  )
}
