import Link from 'next/link'

export function QuickActions() {
  return (
    <Link
      href="/scan"
      className="flex items-center justify-center gap-2 rounded-lg bg-text-blue px-6 py-4 text-lg font-bold text-base transition-colors hover:bg-text-blue/80"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M3 7V5a2 2 0 0 1 2-2h2" />
        <path d="M17 3h2a2 2 0 0 1 2 2v2" />
        <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
        <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
        <line x1="7" x2="17" y1="12" y2="12" />
      </svg>
      Scan Now
    </Link>
  )
}
