'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { createClient } from '@/lib/supabase/client'
import type { Product } from '@/types/database'
import { ProductForm } from '@/components/products/ProductForm'

interface ProductDetailPageProps {
  product: Product
}

export function ProductDetailClient({ product }: ProductDetailPageProps) {
  const router = useRouter()
  const supabase = createClient()
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    const { error } = await supabase.from('products').delete().eq('id', product.id)
    if (error) {
      alert(error.message)
      setDeleting(false)
      return
    }
    router.push('/products')
    router.refresh()
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${product.product_code}</title>
          <style>
            body { display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; font-family: monospace; }
            .label { text-align: center; padding: 20px; }
            .label h2 { margin: 8px 0 4px; font-size: 18px; }
            .label p { margin: 2px 0; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="label">
            <img src="${document.querySelector('svg')?.outerHTML ?? ''}" width="150" height="150" />
            <h2>${product.product_name}</h2>
            <p>${product.product_code}</p>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  const isLowStock = product.qty <= product.min_qty

  if (showEdit) {
    return (
      <div className="p-4 md:p-6">
        <h1 className="mb-6 text-xl font-bold text-text-primary md:text-2xl">Edit Product</h1>
        <div className="mx-auto max-w-lg rounded-lg border border-border-default bg-surface p-6">
          <ProductForm product={product} mode="edit" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center gap-2 text-sm text-text-muted">
        <Link href="/products" className="hover:text-text-blue">Products</Link>
        <span>/</span>
        <span className="text-text-primary">{product.product_name}</span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border-default bg-surface p-6 space-y-4">
          <div>
            <p className="text-xs font-medium uppercase text-text-muted">Product Name</p>
            <p className="text-lg font-bold text-text-primary">{product.product_name}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-text-muted">Product Code</p>
            <p className="font-mono text-sm text-text-blue">{product.product_code}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium uppercase text-text-muted">Quantity</p>
              <p className={`text-2xl font-bold ${isLowStock ? 'text-text-red' : 'text-text-green'}`}>
                {product.qty}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-text-muted">Unit</p>
              <p className="text-lg font-medium text-text-primary capitalize">{product.unit}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-text-muted">Min Qty</p>
              <p className="text-lg font-medium text-text-primary">{product.min_qty}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-text-muted">Max Qty</p>
              <p className="text-lg font-medium text-text-primary">{product.max_qty || '—'}</p>
            </div>
          </div>
          {isLowStock && (
            <div className="rounded-md bg-text-red/10 p-3 text-sm text-text-red">
              Low stock alert: quantity is at or below minimum level.
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowEdit(true)}
              className="min-h-touch flex-1 rounded-md border border-border-default px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-overlay/30"
            >
              Edit
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className="min-h-touch flex-1 rounded-md border border-text-red/30 px-4 py-2.5 text-sm font-medium text-text-red transition-colors hover:bg-text-red/10"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-lg border border-border-default bg-surface p-6">
          <p className="mb-4 text-xs font-medium uppercase text-text-muted">QR Code</p>
          <div className="rounded-lg bg-white p-4">
            <QRCodeSVG
              value={product.product_code}
              size={180}
              level="M"
              bgColor="#ffffff"
              fgColor="#1a1b26"
            />
          </div>
          <button
            onClick={handlePrint}
            className="mt-4 min-h-touch rounded-md bg-text-blue px-6 py-2.5 text-sm font-medium text-base transition-colors hover:bg-text-blue/80"
          >
            Print Label
          </button>
        </div>
      </div>

      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg border border-border-default bg-surface p-6">
            <h2 className="text-lg font-bold text-text-primary">Delete Product</h2>
            <p className="mt-2 text-sm text-text-muted">
              Are you sure you want to delete <strong className="text-text-primary">{product.product_name}</strong>?
              This will also delete all related transactions. This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowDelete(false)}
                className="min-h-touch flex-1 rounded-md border border-border-default px-4 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-overlay/30"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="min-h-touch flex-1 rounded-md bg-text-red px-4 py-2.5 text-sm font-medium text-base transition-colors hover:bg-text-red/80 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
