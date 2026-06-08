import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { urlBase64ToUint8Array } from '@/lib/utils'

type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported'

interface PushState {
  permission: PermissionState
  isSubscribed: boolean
  isLoading: boolean
  subscribe: () => Promise<void>
  unsubscribe: () => Promise<void>
}

export function usePushNotifications(userId: string | undefined): PushState {
  const [permission, setPermission]     = useState<PermissionState>('default')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading]       = useState(false)

  useEffect(() => {
    if (!('Notification' in window)) {
      setPermission('unsupported')
      return
    }
    setPermission(Notification.permission as PermissionState)
  }, [])

  useEffect(() => {
    if (!userId || !('serviceWorker' in navigator)) return

    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription()
      setIsSubscribed(!!sub)
    })
  }, [userId])

  const subscribe = useCallback(async () => {
    if (!userId) return
    setIsLoading(true)

    try {
      const reg = await navigator.serviceWorker.ready
      const permission = await Notification.requestPermission()

      if (permission !== 'granted') {
        setPermission(permission as PermissionState)
        return
      }

      setPermission('granted')

      const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY as string
      const applicationServerKey = urlBase64ToUint8Array(vapidKey)

      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      })

      const subJson = subscription.toJSON()

      await supabase.from('push_subscriptions').upsert(
        {
          user_id:  userId,
          endpoint: subJson.endpoint!,
          p256dh:   subJson.keys!['p256dh'],
          auth:     subJson.keys!['auth'],
        },
        { onConflict: 'endpoint' }
      )

      setIsSubscribed(true)
    } catch (err) {
      console.error('Push subscription failed:', err)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  const unsubscribe = useCallback(async () => {
    if (!userId) return
    setIsLoading(true)

    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()

      if (sub) {
        await sub.unsubscribe()
        await supabase
          .from('push_subscriptions')
          .delete()
          .eq('endpoint', sub.endpoint)
      }

      setIsSubscribed(false)
    } catch (err) {
      console.error('Push unsubscribe failed:', err)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  return { permission, isSubscribed, isLoading, subscribe, unsubscribe }
}
