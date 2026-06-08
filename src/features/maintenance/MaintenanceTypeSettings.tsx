import { useState } from 'react'
import { Settings2, ChevronDown, ChevronUp } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassInput } from '@/components/glass/GlassInput'
import { GlassButton } from '@/components/glass/GlassButton'
import { CategoryBadge } from '@/components/common/StatusBadge'
import { useMaintenanceTypes, useIntervalOverrides, useUpsertIntervalOverride } from '@/hooks/useMaintenanceStatus'
import type { Motorcycle, MaintenanceType, IntervalOverride } from '@/types'

interface MaintenanceTypeSettingsProps {
  motorcycle: Motorcycle
}

export function MaintenanceTypeSettings({ motorcycle }: MaintenanceTypeSettingsProps) {
  const { data: types = [] }    = useMaintenanceTypes()
  const { data: overrides = [] } = useIntervalOverrides(motorcycle.id)
  const upsert = useUpsertIntervalOverride()

  const overrideMap: Record<string, IntervalOverride> = {}
  for (const o of overrides) overrideMap[o.maintenance_type_id] = o

  // Group by category
  const grouped: Record<string, MaintenanceType[]> = {}
  for (const t of types) {
    if (!grouped[t.category]) grouped[t.category] = []
    grouped[t.category].push(t)
  }

  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 mb-1">
        <Settings2 size={16} className="text-white/40" />
        <h3 className="text-sm font-semibold text-white/70">Service Intervals</h3>
      </div>

      {Object.entries(grouped).map(([cat, items]) => (
        <GlassCard key={cat} padding="none" className="overflow-hidden">
          <button
            onClick={() => setExpanded(v => v === cat ? null : cat)}
            className="w-full flex items-center gap-3 px-4 py-3"
          >
            <CategoryBadge category={cat} />
            <span className="flex-1 text-left text-sm text-white/60">
              {items.length} items
            </span>
            {expanded === cat
              ? <ChevronUp size={16} className="text-white/30" />
              : <ChevronDown size={16} className="text-white/30" />
            }
          </button>

          {expanded === cat && (
            <div className="border-t border-white/[0.06] divide-y divide-white/[0.04]">
              {items.map(type => (
                <IntervalRow
                  key={type.id}
                  type={type}
                  override={overrideMap[type.id]}
                  motorcycleId={motorcycle.id}
                  onSave={(km, months) =>
                    upsert.mutateAsync({
                      motorcycle_id: motorcycle.id,
                      maintenance_type_id: type.id,
                      interval_km: km,
                      interval_months: months,
                    })
                  }
                />
              ))}
            </div>
          )}
        </GlassCard>
      ))}
    </div>
  )
}

interface IntervalRowProps {
  type: MaintenanceType
  override: IntervalOverride | undefined
  motorcycleId: string
  onSave: (km: number | null, months: number | null) => Promise<unknown>
}

function IntervalRow({ type, override, onSave }: IntervalRowProps) {
  const effectiveKm     = override?.interval_km     ?? type.interval_km
  const effectiveMonths = override?.interval_months ?? type.interval_months

  const [editing, setEditing] = useState(false)
  const [km, setKm]           = useState(effectiveKm !== null ? String(effectiveKm) : '')
  const [months, setMonths]   = useState(effectiveMonths !== null ? String(effectiveMonths) : '')
  const [saving, setSaving]   = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(
        km     ? parseInt(km, 10)     : null,
        months ? parseInt(months, 10) : null
      )
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  function handleCancel() {
    setKm(effectiveKm !== null ? String(effectiveKm) : '')
    setMonths(effectiveMonths !== null ? String(effectiveMonths) : '')
    setEditing(false)
  }

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-white">{type.name}</span>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-[#0066CC] font-medium hover:text-[#4499FF] transition-colors"
          >
            Edit
          </button>
        )}
      </div>

      {!editing ? (
        <div className="flex gap-3 flex-wrap">
          {effectiveKm && (
            <span className="text-xs text-white/40">
              Every {effectiveKm.toLocaleString()} km
              {override?.interval_km && <span className="text-[#0066CC] ml-1">*</span>}
            </span>
          )}
          {effectiveMonths && (
            <span className="text-xs text-white/40">
              Every {effectiveMonths} months
              {override?.interval_months && <span className="text-[#0066CC] ml-1">*</span>}
            </span>
          )}
          {!effectiveKm && !effectiveMonths && (
            <span className="text-xs text-white/25">No interval set</span>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <GlassInput
              label="Every (km)"
              type="number"
              inputMode="numeric"
              value={km}
              onChange={e => setKm(e.target.value)}
              placeholder={type.interval_km ? String(type.interval_km) : '—'}
              className="flex-1"
            />
            <GlassInput
              label="Every (months)"
              type="number"
              inputMode="numeric"
              value={months}
              onChange={e => setMonths(e.target.value)}
              placeholder={type.interval_months ? String(type.interval_months) : '—'}
              className="flex-1"
            />
          </div>
          <div className="flex gap-2">
            <GlassButton variant="ghost" size="sm" className="flex-1" onClick={handleCancel}>
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={handleSave}
              loading={saving}
            >
              Save
            </GlassButton>
          </div>
          {override && (
            <p className="text-xs text-[#0066CC]">* Custom interval active</p>
          )}
        </div>
      )}
    </div>
  )
}
