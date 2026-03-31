'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center bg-base p-4">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-text-red/10">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-text-red">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
          </svg>
        </div>
        <h2 className="mb-2 text-lg font-bold text-text-primary">Something went wrong</h2>
        <p className="mb-6 text-sm text-text-muted">
          {error.message || 'An unexpected error occurred.'}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => router.back()}
            className="min-h-touch flex-1 rounded-md border border-border-default px-4 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-overlay/30"
          >
            Go Back
          </button>
          <button
            onClick={reset}
            className="min-h-touch flex-1 rounded-md bg-text-blue px-4 py-2.5 text-sm font-medium text-base transition-colors hover:bg-text-blue/80"
          >
            Try Again
          </button>
        </div>
      </div>
    </main>
  )
}
