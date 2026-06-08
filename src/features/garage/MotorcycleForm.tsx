import { useState } from 'react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassInput } from '@/components/glass/GlassInput'
import { GlassButton } from '@/components/glass/GlassButton'
import { useCreateMotorcycle, useUpdateMotorcycle } from '@/hooks/useMotorcycle'
import type { Motorcycle } from '@/types'

interface MotorcycleFormProps {
  existing?: Motorcycle
  onClose: () => void
  onSuccess?: (m: Motorcycle) => void
}

export function MotorcycleForm({ existing, onClose, onSuccess }: MotorcycleFormProps) {
  const create = useCreateMotorcycle()
  const update = useUpdateMotorcycle()

  const [form, setForm] = useState({
    name:         existing?.name         ?? '',
    manufacturer: existing?.manufacturer ?? '',
    model:        existing?.model        ?? '',
    year:         existing?.year         ? String(existing.year) : '',
    plate_number: existing?.plate_number ?? '',
    current_odo:  existing?.current_odo  ? String(existing.current_odo) : '0',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim())         e.name         = 'Required'
    if (!form.manufacturer.trim()) e.manufacturer = 'Required'
    if (!form.model.trim())        e.model        = 'Required'
    const yr = parseInt(form.year, 10)
    if (!form.year || isNaN(yr) || yr < 1900 || yr > new Date().getFullYear() + 1)
      e.year = 'Enter a valid year'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    const payload = {
      name:         form.name.trim(),
      manufacturer: form.manufacturer.trim(),
      model:        form.model.trim(),
      year:         parseInt(form.year, 10),
      plate_number: form.plate_number.trim() || null,
      current_odo:  parseInt(form.current_odo, 10) || 0,
    }
    try {
      if (existing) {
        const result = await update.mutateAsync({ id: existing.id, ...payload })
        onSuccess?.(result)
      } else {
        const result = await create.mutateAsync(payload)
        onSuccess?.(result)
      }
      onClose()
    } catch (e) {
      setErrors({ submit: e instanceof Error ? e.message : 'Save failed' })
    }
  }

  const isPending = create.isPending || update.isPending

  function field(key: keyof typeof form, label: string, rest: Record<string, unknown> = {}) {
    return (
      <GlassInput
        label={label}
        value={form[key]}
        onChange={e => { setForm(v => ({ ...v, [key]: e.target.value })); setErrors(v => ({ ...v, [key]: '' })) }}
        error={errors[key]}
        {...rest}
      />
    )
  }

  return (
    <GlassCard variant="strong" padding="lg">
      <h3 className="text-base font-semibold text-white mb-5">
        {existing ? 'Edit Motorcycle' : 'Add Motorcycle'}
      </h3>

      <div className="flex flex-col gap-4 max-h-[65vh] overflow-y-auto pr-1">
        {field('name', 'Nickname', { placeholder: 'My NMAX, Beast, etc.' })}

        <div className="flex gap-2">
          {field('manufacturer', 'Brand', { placeholder: 'Yamaha' })}
          {field('year', 'Year', { type: 'number', inputMode: 'numeric', placeholder: '2023' })}
        </div>

        {field('model', 'Model', { placeholder: 'NMAX 155' })}

        <div className="flex gap-2">
          {field('plate_number', 'Plate (optional)', { placeholder: 'ABC 123' })}
          {field('current_odo', 'Current ODO (km)', { type: 'number', inputMode: 'numeric' })}
        </div>

        {errors.submit && (
          <p className="text-sm text-[#FF3B30] bg-[rgba(255,59,48,0.10)] rounded-xl px-3 py-2">
            {errors.submit}
          </p>
        )}
      </div>

      <div className="flex gap-2 mt-5">
        <GlassButton variant="ghost" className="flex-1" onClick={onClose}>Cancel</GlassButton>
        <GlassButton variant="primary" className="flex-1" onClick={handleSubmit} loading={isPending}>
          {existing ? 'Save Changes' : 'Add Motorcycle'}
        </GlassButton>
      </div>
    </GlassCard>
  )
}
