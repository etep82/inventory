'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { QRScanner } from '@/components/scan/QRScanner'
import { ManualSearch, TransactionDialog } from '@/components/scan/TransactionDialog'
import type { Product } from '@/types/database'

export default function ScanPage() {
  const [scannerActive, setScannerActive] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [lookupError, setLookupError] = useState('')
  const supabase = createClient()

  const handleScan = useCallback(async (code: string) => {
    setLookupError('')

    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('product_code', code)
      .single()

    if (!data) {
      setLookupError(`Product not found: ${code}`)
      return
    }

    setSelectedProduct(data)
    setScannerActive(false)
  }, [supabase])

  const handleManualSelect = useCallback((product: Product) => {
    setSelectedProduct(product)
    setScannerActive(false)
  }, [])

  const handleTransactionComplete = useCallback(() => {
    setSelectedProduct(null)
    setLookupError('')
    setScannerActive(true)
  }, [])

  return (
    <div className="space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold text-text-primary md:text-2xl">Scan</h1>

      {!selectedProduct ? (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-muted">Camera Scanner</p>
              <button
                onClick={() => setScannerActive(!scannerActive)}
                className="rounded-md border border-border-default px-3 py-1.5 text-xs font-medium text-text-muted hover:bg-overlay/30"
              >
                {scannerActive ? 'Stop' : 'Start'}
              </button>
            </div>
            <QRScanner onScan={handleScan} isActive={scannerActive} />
          </div>

          {lookupError && (
            <div className="rounded-md bg-text-red/10 p-3 text-sm text-text-red">
              {lookupError}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium text-text-muted">Or search manually</p>
            <ManualSearch onSelect={handleManualSelect} />
          </div>
        </div>
      ) : null}

      {selectedProduct && (
        <TransactionDialog
          product={selectedProduct}
          onClose={handleTransactionComplete}
          onComplete={handleTransactionComplete}
        />
      )}
    </div>
  )
}
