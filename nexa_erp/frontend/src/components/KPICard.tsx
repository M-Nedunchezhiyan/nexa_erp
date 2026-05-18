import { LucideIcon } from 'lucide-react'

interface KPICardProps {
  title: string
  value: number | string | undefined
  icon?: LucideIcon
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple'
  alert?: boolean
}

const colorMap = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  green: 'bg-green-50 text-green-600 border-green-100',
  yellow: 'bg-yellow-50 text-yellow-600 border-yellow-100',
  red: 'bg-red-50 text-red-600 border-red-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
}

export default function KPICard({ title, value, icon: Icon, color = 'blue', alert }: KPICardProps) {
  const scheme = alert && (value as number) > 0 ? 'red' : color

  return (
    <div className={`rounded-xl border p-4 ${colorMap[scheme]} transition-shadow hover:shadow-md`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium uppercase tracking-wide opacity-70">{title}</span>
        {Icon && <Icon size={16} className="opacity-60" />}
      </div>
      <p className="text-3xl font-bold">
        {value === undefined ? (
          <span className="inline-block w-12 h-8 bg-current opacity-10 rounded animate-pulse" />
        ) : (
          value
        )}
      </p>
      {alert && (value as number) > 0 && (
        <p className="text-xs mt-1 opacity-75">Needs attention</p>
      )}
    </div>
  )
}
