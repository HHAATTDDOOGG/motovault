import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { AuthGuard } from '@/features/auth/AuthGuard'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { MaintenancePage } from '@/features/maintenance/MaintenancePage'
import { GaragePage } from '@/features/garage/GaragePage'
import { FuelPage } from '@/features/fuel/FuelPage'
import { ExpensePage } from '@/features/expenses/ExpensePage'

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <AuthGuard>
                  <DashboardPage />
                </AuthGuard>
              }
            />
            <Route
              path="/maintenance"
              element={
                <AuthGuard>
                  <MaintenancePage />
                </AuthGuard>
              }
            />
            <Route
              path="/garage"
              element={
                <AuthGuard>
                  <GaragePage />
                </AuthGuard>
              }
            />
            <Route
              path="/fuel"
              element={
                <AuthGuard>
                  <FuelPage />
                </AuthGuard>
              }
            />
            <Route
              path="/expenses"
              element={
                <AuthGuard>
                  <ExpensePage />
                </AuthGuard>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
