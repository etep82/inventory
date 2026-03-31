'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Product, ProductUnit } from '@/types/database'

const UNITS: ProductUnit[] = ['pcs', 'rolls', 'sheets', 'meters', 'kg', 'liters', 'boxes']

interface ProductFormProps {
  product?: Product
  mode: 'create' | 'edit'
}

export function ProductForm({ product, mode }: ProductFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    product_code: product?.product_code ?? '',
    product_name: product?.product_name ?? '',
    unit: (product?.unit ?? 'pcs') as ProductUnit,
    qty: product?.qty ?? 0,
    min_qty: product?.min_qty ?? 0,
    max_qty: product?.max_qty ?? 0,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (formData.qty < 0 || formData.min_qty < 0 || formData.max_qty < 0) {
      setError('Quantity values cannot be negative')
      setLoading(false)
      return
    }

    if (mode === 'create') {
      const { error } = await supabase.from('products').insert({
        product_code: formData.product_code,
        product_name: formData.product_name,
        unit: formData.unit,
        qty: formData.qty,
        min_qty: formData.min_qty,
        max_qty: formData.max_qty,
      })

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      router.push('/products')
      router.refresh()
    } else {
      if (!product) return

      const { error } = await supabase
        .from('products')
        .update({
          product_code: formData.product_code,
          product_name: formData.product_name,
          unit: formData.unit,
          min_qty: formData.min_qty,
          max_qty: formData.max_qty,
        })
        .eq('id', product.id)

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      router.push(`/products/${product.id}`)
      router.refresh()
    }
  }

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-500/10 p-3 text-sm text-text-red">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="product_code" className="mb-1 block text-sm font-medium text-text-primary">
          Product Code
        </label>
        <input
          id="product_code"
          type="text"
          required
          value={formData.product_code}
          onChange={(e) => handleChange('product_code', e.target.value)}
          disabled={mode === 'edit'}
          className="w-full rounded-md border border-border-default bg-base px-3 py-2.5 text-text-primary placeholder-text-muted focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue disabled:opacity-50"
          placeholder="e.g. ALU-SHT-001"
        />
      </div>

      <div>
        <label htmlFor="product_name" className="mb-1 block text-sm font-medium text-text-primary">
          Product Name
        </label>
        <input
          id="product_name"
          type="text"
          required
          value={formData.product_name}
          onChange={(e) => handleChange('product_name', e.target.value)}
          className="w-full rounded-md border border-border-default bg-base px-3 py-2.5 text-text-primary placeholder-text-muted focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
          placeholder="e.g. Aluminum Sheet 4x8"
        />
      </div>

      <div>
        <label htmlFor="unit" className="mb-1 block text-sm font-medium text-text-primary">
          Unit
        </label>
        <select
          id="unit"
          value={formData.unit}
          onChange={(e) => handleChange('unit', e.target.value)}
          className="w-full rounded-md border border-border-default bg-base px-3 py-2.5 text-text-primary focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
        >
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u.charAt(0).toUpperCase() + u.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {mode === 'create' && (
        <div>
          <label htmlFor="qty" className="mb-1 block text-sm font-medium text-text-primary">
            Initial Quantity
          </label>
          <input
            id="qty"
            type="number"
            min={0}
            value={formData.qty}
            onChange={(e) => handleChange('qty', parseInt(e.target.value) || 0)}
            className="w-full rounded-md border border-border-default bg-base px-3 py-2.5 text-text-primary placeholder-text-muted focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="min_qty" className="mb-1 block text-sm font-medium text-text-primary">
            Min Qty
          </label>
          <input
            id="min_qty"
            type="number"
            min={0}
            value={formData.min_qty}
            onChange={(e) => handleChange('min_qty', parseInt(e.target.value) || 0)}
            className="w-full rounded-md border border-border-default bg-base px-3 py-2.5 text-text-primary placeholder-text-muted focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
          />
        </div>
        <div>
          <label htmlFor="max_qty" className="mb-1 block text-sm font-medium text-text-primary">
            Max Qty
          </label>
          <input
            id="max_qty"
            type="number"
            min={0}
            value={formData.max_qty}
            onChange={(e) => handleChange('max_qty', parseInt(e.target.value) || 0)}
            className="w-full rounded-md border border-border-default bg-base px-3 py-2.5 text-text-primary placeholder-text-muted focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="min-h-touch flex-1 rounded-md border border-border-default px-4 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-overlay/30"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="min-h-touch flex-1 rounded-md bg-text-blue px-4 py-2.5 text-sm font-medium text-base transition-colors hover:bg-text-blue/80 disabled:opacity-50"
        >
          {loading ? 'Saving...' : mode === 'create' ? 'Create Product' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
