import { Card } from '@/components/ui/Card'

export const AboutPage = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">About</h1>
      <Card>
        <div className="text-sm text-slate-700">
          Put your event content here. This page exists mainly as a routing/layout example.
        </div>
      </Card>
    </div>
  )
}
