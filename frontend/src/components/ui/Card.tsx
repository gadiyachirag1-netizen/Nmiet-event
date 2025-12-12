import type { PropsWithChildren } from 'react'

type CardProps = PropsWithChildren<{ className?: string }>

export const Card = ({ className = '', children }: CardProps) => {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </div>
  )
}
