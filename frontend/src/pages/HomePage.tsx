import { useQuery } from '@tanstack/react-query'

import { apiFetch } from '@/api/http'
import { Card } from '@/components/ui/Card'

type HealthResponse = {
  ok: boolean
  timestamp: string
}

export const HomePage = () => {
  const healthQuery = useQuery<HealthResponse, Error>({
    queryKey: ['health'],
    queryFn: () => apiFetch<HealthResponse>('/api/health'),
  })

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Scaffolded app</h1>

      <Card>
        <div className="text-sm font-medium">Backend health</div>
        {healthQuery.isLoading ? (
          <div className="mt-2 text-sm text-slate-600">Loading…</div>
        ) : healthQuery.isError ? (
          <div className="mt-2 text-sm text-red-700">{healthQuery.error.message}</div>
        ) : (
          <pre className="mt-2 overflow-auto rounded bg-slate-50 p-3 text-xs">
            {JSON.stringify(healthQuery.data, null, 2)}
          </pre>
        )}
      </Card>

      <Card>
        <div className="text-sm text-slate-700">
          This project is scaffolded with React Router, TanStack Query, Zustand and Tailwind.
        </div>
      </Card>
    </div>
  )
}
