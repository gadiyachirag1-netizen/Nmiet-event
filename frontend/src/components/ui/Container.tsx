import type { PropsWithChildren } from 'react'

type ContainerProps = PropsWithChildren<{ className?: string }>

export const Container = ({ className = '', children }: ContainerProps) => {
  return <div className={`mx-auto w-full max-w-6xl px-4 ${className}`}>{children}</div>
}
