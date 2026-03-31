import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-base p-4">
      <div className="w-full max-w-sm text-center">
        <p className="text-6xl font-bold text-text-blue">404</p>
        <h1 className="mt-4 text-lg font-bold text-text-primary">Page Not Found</h1>
        <p className="mt-2 text-sm text-text-muted">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block min-h-touch rounded-md bg-text-blue px-6 py-2.5 text-sm font-medium text-base transition-colors hover:bg-text-blue/80"
        >
          Go Home
        </Link>
      </div>
    </main>
  )
}
