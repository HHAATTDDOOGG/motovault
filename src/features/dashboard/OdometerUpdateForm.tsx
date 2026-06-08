import { useState } from 'react'
import { motion } from 'framer-motion'
import { Gauge } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassInput } from '@/components/glass/GlassInput'
import { GlassButton } from '@/components/glass/GlassButton'
import { useUpdateOdometer } from '@/hooks/useMotorcycle'
import type { Motorcycle } from '@/types'

interface OdometerUpdateFormProps {
  motorcycle: Motorcycle
  onClose: () => void
}

export function OdometerUpdateForm({ motorcycle, onClose }: OdometerUpdateFormProps) {
  const [value, setValue] = useState(String(motorcycle.current_odo))
  const [error, setError] = useState('')
  const updateOdo = useUpdateOdometer()

  async function handleSubmit() {
    const num = parseInt(value, 10)
    if (isNaN(num) || num < 0) {
      setError('Please enter a valid odometer reading')
      return
    }
    if (num < motorcycle.current_odo) {
      setError(`Cannot be less than current ODO (${motorcycle.current_odo.toLocaleString()} km)`)
      return
    }
    try {
      await updateOdo.mutateAsync({ id: motorcycle.id, odo: num })
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
    >
      <GlassCard variant="strong" padding="lg">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[rgba(94,92,230,0.2)] border border-[rgba(94,92,230,0.3)]
                          flex items-center justify-center">
            <Gauge size={18} className="text-[#5E5CE6]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Update Odometer</h3>
            <p className="text-xs text-white/40">Current: {motorcycle.current_odo.toLocaleString()} km</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <GlassInput
            label="New odometer reading (km)"
            type="number"
            inputMode="numeric"
            value={value}
            onChange={e => { setValue(e.target.value); setError('') }}
            placeholder={String(motorcycle.current_odo)}
            error={error}
            autoFocus
          />

          <div className="flex gap-2">
            <GlassButton variant="ghost" className="flex-1" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              className="flex-1"
              onClick={handleSubmit}
              loading={updateOdo.isPending}
            >
              Update
            </GlassButton>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}
