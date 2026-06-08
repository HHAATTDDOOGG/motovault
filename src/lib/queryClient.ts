import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes
      gcTime: 1000 * 60 * 10,   // 10 minutes
      retry: 2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 1,
    },
  },
})

// Query key factory
export const queryKeys = {
  motorcycles: {
    all: ['motorcycles'] as const,
    detail: (id: string) => ['motorcycles', id] as const,
  },
  maintenanceTypes: {
    all: ['maintenanceTypes'] as const,
  },
  maintenanceLogs: {
    all: (motorcycleId: string) => ['maintenanceLogs', motorcycleId] as const,
    byType: (motorcycleId: string, typeId: string) => ['maintenanceLogs', motorcycleId, typeId] as const,
  },
  intervalOverrides: {
    all: (motorcycleId: string) => ['intervalOverrides', motorcycleId] as const,
  },
  fuelLogs: {
    all: (motorcycleId: string) => ['fuelLogs', motorcycleId] as const,
  },
  expenses: {
    all: (motorcycleId: string) => ['expenses', motorcycleId] as const,
  },
}
