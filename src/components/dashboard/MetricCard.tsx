import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: number | string
  icon: React.ReactNode
  color: 'blue' | 'red' | 'green' | 'yellow'
}

const colorMap = {
  blue: 'text-text-blue',
  red: 'text-text-red',
  green: 'text-text-green',
  yellow: 'text-yellow',
}

export function MetricCard({ label, value, icon, color }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-border-default bg-surface p-4">
      <div className="flex items-center gap-3">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg bg-base', colorMap[color])}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-text-muted">{label}</p>
          <p className="text-2xl font-bold text-text-primary">{value}</p>
        </div>
      </div>
    </div>
  )
}
