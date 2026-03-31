import type { Transaction } from '@/types/database'
import type { Product } from '@/types/database'
import type { Profile } from '@/types/database'

export interface RecentTxn extends Transaction {
  profile: Pick<Profile, 'full_name'> | null
  product: Pick<Product, 'product_name' | 'product_code'> | null
}

interface RecentActivityProps {
  transactions: RecentTxn[]
}

export function RecentActivity({ transactions }: RecentActivityProps) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-border-default bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-text-muted uppercase tracking-wide">Recent Activity</h2>
        <p className="py-8 text-center text-text-muted">No transactions yet</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border-default bg-surface p-4">
      <h2 className="mb-3 text-sm font-semibold text-text-muted uppercase tracking-wide">Recent Activity</h2>
      <div className="space-y-3">
        {transactions.map((tx) => (
          <div key={tx.id} className="flex items-center justify-between border-b border-border-default pb-3 last:border-0 last:pb-0">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text-primary">
                {tx.product?.product_name || 'Unknown Product'}
              </p>
              <p className="text-xs text-text-muted">
                {tx.profile?.full_name || 'Unknown'} — {new Date(tx.created_at).toLocaleString()}
              </p>
            </div>
            <div className="ml-3 flex items-center gap-2">
              <span
                className={`text-sm font-bold ${
                  tx.type === 'RECEIVE' ? 'text-text-green' : 'text-text-red'
                }`}
              >
                {tx.type === 'RECEIVE' ? '+' : '-'}{tx.quantity}
              </span>
              <span className="text-xs text-text-muted">{tx.balance_after}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
