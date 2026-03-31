'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/AuthProvider'
import type { Product } from '@/types/database'

interface ManualSearchProps {
  onSelect: (product: Product) => void
}

export function ManualSearch({ onSelect }: ManualSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Product[]>([])
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const supabase = createClient()

  const search = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setResults([])
      return
    }

    setSearching(true)
    const { data } = await supabase
      .from('products')
      .select('*')
      .or(`product_code.ilike.%${searchQuery}%,product_name.ilike.%${searchQuery}%`)
      .limit(10)

    setResults(data ?? [])
    setSearching(false)
  }, [supabase])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(query), 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, search])

  return (
    <div className="space-y-2">
      <div className="relative">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by code or name..."
          className="w-full rounded-md border border-border-default bg-base py-2.5 pl-10 pr-3 text-text-primary placeholder-text-muted focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
        />
      </div>

      {results.length > 0 && (
        <div className="rounded-lg border border-border-default bg-surface max-h-48 overflow-y-auto">
          {results.map((product) => (
            <button
              key={product.id}
              onClick={() => {
                onSelect(product)
                setQuery('')
                setResults([])
              }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-overlay/20 border-b border-border-default last:border-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text-primary">{product.product_name}</p>
                <p className="text-xs font-mono text-text-muted">{product.product_code}</p>
              </div>
              <span className="ml-2 text-sm font-mono text-text-primary">{product.qty} {product.unit}</span>
            </button>
          ))}
        </div>
      )}

      {query.length >= 2 && searching && (
        <p className="text-center text-sm text-text-muted">Searching...</p>
      )}

      {query.length >= 2 && !searching && results.length === 0 && (
        <p className="text-center text-sm text-text-muted">No products found</p>
      )}
    </div>
  )
}

interface TransactionDialogProps {
  product: Product
  onClose: () => void
  onComplete: () => void
}

export function TransactionDialog({ product, onClose, onComplete }: TransactionDialogProps) {
  const { user } = useAuth()
  const [type, setType] = useState<'RECEIVE' | 'ISSUE'>('RECEIVE')
  const [quantity, setQuantity] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const qty = parseInt(quantity)
    if (!qty || qty <= 0) {
      setError('Quantity must be greater than 0')
      setLoading(false)
      return
    }

    if (type === 'ISSUE' && product.qty < qty) {
      setError(`Insufficient stock. Current: ${product.qty} ${product.unit}, requested: ${qty}`)
      setLoading(false)
      return
    }

    const { data, error } = await supabase.rpc('process_transaction', {
      p_product_id: product.id,
      p_user_id: user!.id,
      p_type: type,
      p_quantity: qty,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)

    setTimeout(() => {
      onComplete()
    }, 1200)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl border border-border-default bg-surface sm:rounded-2xl p-6">
        {success ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-text-green/10">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-text-green">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-lg font-bold text-text-primary">Transaction Complete</p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-text-primary">{product.product_name}</h2>
              <button onClick={onClose} className="min-h-touch min-w-touch flex items-center justify-center text-text-muted hover:text-text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="mb-4 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-text-primary">{product.qty}</span>
              <span className="text-sm text-text-muted">{product.unit} in stock</span>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => setType('RECEIVE')}
                className={`min-h-touch rounded-md border-2 px-4 py-3 text-center font-bold transition-colors ${
                  type === 'RECEIVE'
                    ? 'border-text-green bg-text-green/10 text-text-green'
                    : 'border-border-default text-text-muted hover:border-text-green/50'
                }`}
              >
                + Receive
              </button>
              <button
                onClick={() => setType('ISSUE')}
                className={`min-h-touch rounded-md border-2 px-4 py-3 text-center font-bold transition-colors ${
                  type === 'ISSUE'
                    ? 'border-text-red bg-text-red/10 text-text-red'
                    : 'border-border-default text-text-muted hover:border-text-red/50'
                }`}
              >
                - Issue
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="quantity" className="mb-1 block text-sm font-medium text-text-primary">
                  Quantity
                </label>
                <input
                  id="quantity"
                  type="number"
                  min={1}
                  max={type === 'ISSUE' ? product.qty : undefined}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-md border border-border-default bg-base px-3 py-3 text-center text-2xl font-bold text-text-primary focus:border-text-blue focus:outline-none focus:ring-1 focus:ring-text-blue"
                  placeholder="0"
                  autoFocus
                />
              </div>

              {error && (
                <div className="mb-4 rounded-md bg-text-red/10 p-3 text-sm text-text-red">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`min-h-touch w-full rounded-md py-3 text-lg font-bold text-base transition-colors disabled:opacity-50 ${
                  type === 'RECEIVE'
                    ? 'bg-text-green hover:bg-text-green/80'
                    : 'bg-text-red hover:bg-text-red/80'
                }`}
              >
                {loading ? 'Processing...' : type === 'RECEIVE' ? 'Receive Stock' : 'Issue Stock'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
