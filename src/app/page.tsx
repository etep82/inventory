import { createClient } from '@/lib/supabase/server'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import type { RecentTxn } from '@/components/dashboard/RecentActivity'
import type { Transaction } from '@/types/database'
import type { Product } from '@/types/database'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = createClient()

  const [productsResult, transactionsResult, recentResult] = await Promise.all([
    supabase.from('products').select('qty, min_qty'),
    supabase.from('transactions').select('id').gte('created_at', new Date().toISOString().split('T')[0]),
    supabase
      .from('transactions')
      .select('id, type, quantity, balance_after, created_at, user_id, product_id, products(product_name, product_code)')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const products = (productsResult.data ?? []) as { qty: number; min_qty: number }[]
  const todayTxnCount = transactionsResult.data?.length ?? 0

  const recentTxns = (recentResult.data ?? []) as (Transaction & {
    products: Pick<Product, 'product_name' | 'product_code'> | null
  })[]

  const userIds = [...new Set(recentTxns.map((t) => t.user_id).filter(Boolean))] as string[]
  const profiles = userIds.length > 0
    ? await supabase.from('profiles').select('id, full_name').in('id', userIds)
    : { data: [] }

  const profileMap = new Map(
    (profiles.data ?? []).map((p) => [p.id, p])
  )

  const recentTransactions: RecentTxn[] = recentTxns.map((tx) => ({
    ...tx,
    profile: tx.user_id ? (profileMap.get(tx.user_id) ?? null) : null,
    product: tx.products ?? null,
  }))

  const totalSKUs = products.length
  const lowStockCount = products.filter((p) => p.qty <= p.min_qty).length

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-xl font-bold text-text-primary md:text-2xl">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Total SKUs"
          value={totalSKUs}
          color="blue"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          }
        />
        <MetricCard
          label="Low Stock Alerts"
          value={lowStockCount}
          color="red"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
          }
        />
        <MetricCard
          label="Today's Transactions"
          value={todayTxnCount}
          color="green"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l4 2" />
            </svg>
          }
        />
      </div>

      <QuickActions />

      <RecentActivity transactions={recentTransactions} />
    </div>
  )
}
