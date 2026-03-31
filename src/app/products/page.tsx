import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/types/database'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
  const supabase = createClient()
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('product_name', { ascending: true })

  const productList = (products ?? []) as Product[]

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-text-primary md:text-2xl">Products</h1>
        <Link
          href="/products/new"
          className="flex min-h-touch items-center gap-2 rounded-md bg-text-blue px-4 py-2 text-sm font-medium text-base transition-colors hover:bg-text-blue/80"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          Add Product
        </Link>
      </div>

      {productList.length === 0 ? (
        <div className="rounded-lg border border-border-default bg-surface p-8 text-center">
          <p className="text-text-muted">No products yet. Create your first product to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-default">
                <th className="px-4 py-3 font-medium text-text-muted">Code</th>
                <th className="px-4 py-3 font-medium text-text-muted">Name</th>
                <th className="px-4 py-3 text-right font-medium text-text-muted">Qty</th>
                <th className="hidden px-4 py-3 text-right font-medium text-text-muted sm:table-cell">Min</th>
                <th className="hidden px-4 py-3 font-medium text-text-muted md:table-cell">Unit</th>
                <th className="px-4 py-3 font-medium text-text-muted">Status</th>
              </tr>
            </thead>
            <tbody>
              {productList.map((product) => {
                const isLowStock = product.qty <= product.min_qty
                return (
                  <tr key={product.id} className="border-b border-border-default last:border-0 hover:bg-overlay/10">
                    <td className="px-4 py-3">
                      <Link href={`/products/${product.id}`} className="font-mono text-xs text-text-blue hover:underline">
                        {product.product_code}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/products/${product.id}`} className="font-medium text-text-primary hover:underline">
                        {product.product_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-text-primary">
                      {product.qty}
                    </td>
                    <td className="hidden px-4 py-3 text-right font-mono text-text-muted sm:table-cell">
                      {product.min_qty}
                    </td>
                    <td className="hidden px-4 py-3 text-text-muted md:table-cell">
                      {product.unit}
                    </td>
                    <td className="px-4 py-3">
                      {isLowStock ? (
                        <span className="inline-flex items-center rounded-full bg-text-red/10 px-2 py-0.5 text-xs font-medium text-text-red">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-text-green/10 px-2 py-0.5 text-xs font-medium text-text-green">
                          In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
