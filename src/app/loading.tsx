import Link from 'next/link'

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-text-muted border-t-text-blue" />
    </div>
  )
}
