// @ts-nocheck
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const DUE_SOON_KM   = 500
const DUE_SOON_DAYS = 30

interface MaintenanceType {
  id: string
  name: string
  interval_km: number | null
  interval_months: number | null
}

interface MaintenanceLog {
  odo: number
  performed_at: string
}

interface Override {
  maintenance_type_id: string
  interval_km: number | null
  interval_months: number | null
}

interface StatusResult {
  typeId: string
  typeName: string
  status: 'overdue' | 'due_soon'
  overdueKm?: number
  overdueDays?: number
  remainingKm?: number
  remainingDays?: number
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

function diffDays(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24))
}

function computeStatus(
  type: MaintenanceType,
  lastLog: MaintenanceLog | null,
  currentOdo: number,
  createdAt: string,
  override: Override | undefined
): StatusResult | null {
  const effectiveKm     = override?.interval_km     ?? type.interval_km
  const effectiveMonths = override?.interval_months ?? type.interval_months

  const baseOdo  = lastLog?.odo ?? 0
  const baseDate = lastLog?.performed_at
    ? new Date(lastLog.performed_at)
    : new Date(createdAt)

  const today = new Date()

  // KM-based check
  if (effectiveKm !== null) {
    const nextDueKm   = baseOdo + effectiveKm
    const remainingKm = nextDueKm - currentOdo

    if (remainingKm < 0) {
      return {
        typeId: type.id,
        typeName: type.name,
        status: 'overdue',
        overdueKm: Math.abs(remainingKm),
      }
    }
    if (remainingKm <= DUE_SOON_KM) {
      return {
        typeId: type.id,
        typeName: type.name,
        status: 'due_soon',
        remainingKm,
      }
    }
  }

  // Time-based check
  if (effectiveMonths !== null) {
    const nextDueDate  = addMonths(baseDate, effectiveMonths)
    const remainingDays = diffDays(nextDueDate, today)

    if (remainingDays < 0) {
      return {
        typeId: type.id,
        typeName: type.name,
        status: 'overdue',
        overdueDays: Math.abs(remainingDays),
      }
    }
    if (remainingDays <= DUE_SOON_DAYS) {
      return {
        typeId: type.id,
        typeName: type.name,
        status: 'due_soon',
        remainingDays,
      }
    }
  }

  return null
}

function buildNotificationMessage(result: StatusResult): { title: string; body: string } {
  if (result.status === 'overdue') {
    const parts: string[] = []
    if (result.overdueKm)   parts.push(`${result.overdueKm.toLocaleString()} km overdue`)
    if (result.overdueDays) parts.push(`${result.overdueDays} days overdue`)
    return {
      title: `⚠️ ${result.typeName} Overdue`,
      body:  parts.join(' · ') || `${result.typeName} is overdue`,
    }
  }
  const parts: string[] = []
  if (result.remainingKm   !== undefined) parts.push(`${result.remainingKm.toLocaleString()} km left`)
  if (result.remainingDays !== undefined) parts.push(`${result.remainingDays} days left`)
  return {
    title: `🔔 ${result.typeName} Due Soon`,
    body:  parts.join(' · ') || `${result.typeName} service coming up`,
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const baseUrl = Deno.env.get('SUPABASE_URL')!

    // 1. Fetch all motorcycles
    const { data: motorcycles, error: motoError } = await supabase
      .from('motorcycles')
      .select('id, user_id, name, current_odo, created_at')

    if (motoError) throw motoError
    if (!motorcycles || motorcycles.length === 0) {
      return new Response(JSON.stringify({ checked: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 2. Fetch all maintenance types
    const { data: types, error: typesError } = await supabase
      .from('maintenance_types')
      .select('id, name, interval_km, interval_months')

    if (typesError) throw typesError

    let totalNotified = 0

    for (const moto of motorcycles) {
      // 3. Fetch latest log per maintenance type for this motorcycle
      const { data: logs } = await supabase
        .from('maintenance_logs')
        .select('maintenance_type_id, odo, performed_at')
        .eq('motorcycle_id', moto.id)
        .order('performed_at', { ascending: false })

      // Latest log per type
      const latestByType: Record<string, MaintenanceLog> = {}
      for (const log of (logs ?? [])) {
        if (!latestByType[log.maintenance_type_id]) {
          latestByType[log.maintenance_type_id] = { odo: log.odo, performed_at: log.performed_at }
        }
      }

      // 4. Fetch overrides for this motorcycle
      const { data: overrides } = await supabase
        .from('maintenance_interval_overrides')
        .select('maintenance_type_id, interval_km, interval_months')
        .eq('motorcycle_id', moto.id)

      const overrideByType: Record<string, Override> = {}
      for (const o of (overrides ?? [])) {
        overrideByType[o.maintenance_type_id] = o
      }

      // 5. Compute status for each type
      const actionable: StatusResult[] = []
      for (const type of (types ?? [])) {
        const result = computeStatus(
          type,
          latestByType[type.id] ?? null,
          moto.current_odo,
          moto.created_at,
          overrideByType[type.id]
        )
        if (result) actionable.push(result)
      }

      if (actionable.length === 0) continue

      // 6. Check if user has push subscriptions
      const { data: subs } = await supabase
        .from('push_subscriptions')
        .select('id')
        .eq('user_id', moto.user_id)
        .limit(1)

      if (!subs || subs.length === 0) continue

      // 7. Send one combined notification per motorcycle
      // Prioritise overdue first
      const overdue  = actionable.filter(r => r.status === 'overdue')
      const dueSoon  = actionable.filter(r => r.status === 'due_soon')

      let notifTitle: string
      let notifBody: string

      if (overdue.length > 0 && dueSoon.length > 0) {
        notifTitle = `⚠️ ${moto.name} needs attention`
        notifBody  = `${overdue.length} overdue · ${dueSoon.length} due soon`
      } else if (overdue.length > 0) {
        if (overdue.length === 1) {
          const msg = buildNotificationMessage(overdue[0])
          notifTitle = msg.title
          notifBody  = msg.body
        } else {
          notifTitle = `⚠️ ${moto.name}: ${overdue.length} items overdue`
          notifBody  = overdue.map(r => r.typeName).join(', ')
        }
      } else {
        if (dueSoon.length === 1) {
          const msg = buildNotificationMessage(dueSoon[0])
          notifTitle = msg.title
          notifBody  = msg.body
        } else {
          notifTitle = `🔔 ${moto.name}: ${dueSoon.length} items due soon`
          notifBody  = dueSoon.map(r => r.typeName).join(', ')
        }
      }

      // 8. Call send-push-notification function
      const sendResp = await fetch(
        `${baseUrl}/functions/v1/send-push-notification`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          },
          body: JSON.stringify({
            user_id: moto.user_id,
            title:   notifTitle,
            body:    notifBody,
            url:     '/',
            tag:     `motovault-${moto.id}`,
          }),
        }
      )

      if (sendResp.ok) totalNotified++
    }

    return new Response(
      JSON.stringify({ checked: motorcycles.length, notified: totalNotified }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error(err)
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
