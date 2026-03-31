import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/types/database'
import type { Profile } from '@/types/database'

export const dynamic = 'force-dynamic'

interface TransactionRow {
  id: string
  product_id: string | null
  user_id: string | null
  type: string
  quantity: number
  balance_after: number
  created_at: string
  product: Pick<Product, 'product_name' | 'product_code'> | null
  profile: Pick<Profile, 'full_name'> | null
}

interface TransactionsPageProps {
  searchParams: { page?: string }
}

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const supabase = createClient()
  const page = parseInt(searchParams.page ?? '1')
  const pageSize = 20
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const [transactionsResult, countResult] = await Promise.all([
    supabase
      .from('transactions')
      .select('id, product_id, user_id, type, quantity, balance_after, created_at, products(product_name, product_code)')
      .order('created_at', { ascending: false })
      .range(from, to),
    supabase.from('transactions').select('id', { count: 'exact', head: true }),
  ])

  const txns = (transactionsResult.data ?? []) as (TransactionRow & {
    products: Pick<Product, 'product_name' | 'product_code'> | null
  })[]

  const userIds = [...new Set(txns.map((t) => t.user_id).filter(Boolean))] as string[]
  const profiles = userIds.length > 0
    ? await supabase.from('profiles').select('id, full_name').in('id', userIds)
    : { data: [] }

  const profileMap = new Map(
    (profiles.data ?? []).map((p) => [p.id, p])
  )

  const transactions: TransactionRow[] = txns.map((tx) => ({
    ...tx,
    profile: tx.user_id ? (profileMap.get(tx.user_id) as Pick<Profile, 'full_name'> | null ?? null) : null,
    product: tx.products,
  }))

  const totalPages = Math.ceil((countResult.count ?? 0) / pageSize)

  return (
    <div className="space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold text-text-primary md:text-2xl">Transaction History</h1>

      {transactions.length === 0 ? (
        <div className="rounded-lg border border-border-default bg-surface p-8 text-center">
          <p className="text-text-muted">No transactions yet.</p>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-lg border border-border-default bg-surface p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ${
                        tx.type === 'RECEIVE'
                          ? 'bg-text-green/10 text-text-green'
                          : 'bg-text-red/10 text-text-red'
                      }`}
                    >
                      {tx.type === 'RECEIVE' ? '+' : '-'}{tx.quantity}
                    </span>
                    <p className="truncate text-sm font-medium text-text-primary">
                      {tx.product?.product_name ?? 'Unknown'}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {tx.profile?.full_name ?? 'Unknown'} · {tx.product?.product_code} · {new Date(tx.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="ml-3 text-right">
                  <p className="text-sm font-mono text-text-primary">{tx.balance_after}</p>
                  <p className="text-xs text-text-muted">balance</p>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {page > 1 && (
                <Link
                  href={`/transactions?page=${page - 1}`}
                  className="min-h-touch rounded-md border border-border-default px-4 py-2 text-sm font-medium text-text-muted hover:bg-overlay/30"
                >
                  Previous
                </Link>
              )}
              <span className="text-sm text-text-muted">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={`/transactions?page=${page + 1}`}
                  className="min-h-touch rounded-md border border-border-default px-4 py-2 text-sm font-medium text-text-muted hover:bg-overlay/30"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
