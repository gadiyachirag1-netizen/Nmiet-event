import { Link } from 'react-router-dom'

import { Card } from '@/components/ui/Card'

export const NotFoundPage = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Not found</h1>
      <Card>
        <div className="text-sm text-slate-700">That page does not exist.</div>
        <div className="mt-3">
          <Link to="/" className="text-sm font-medium text-slate-900 underline">
            Go home
          </Link>
        </div>
      </Card>
    </div>
  )
}
