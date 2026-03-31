'use client'

import { useEffect, useRef, useCallback } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

interface QRScannerProps {
  onScan: (code: string) => void
  isActive: boolean
}

export function QRScanner({ onScan, isActive }: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const lastScanRef = useRef<string>('')
  const lastScanTimeRef = useRef<number>(0)
  const onScanRef = useRef(onScan)

  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  const startScanner = useCallback(async () => {
    const scannerId = 'qr-reader'
    const element = document.getElementById(scannerId)

    if (!element || scannerRef.current?.isScanning) return

    try {
      const scanner = new Html5Qrcode(scannerId)
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          const now = Date.now()
          if (decodedText === lastScanRef.current && now - lastScanTimeRef.current < 3000) {
            return
          }
          lastScanRef.current = decodedText
          lastScanTimeRef.current = now
          onScanRef.current(decodedText)
        },
        () => {}
      )
    } catch (err) {
      console.error('Scanner start failed:', err)
    }
  }, [])

  const stopScanner = useCallback(async () => {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop()
      } catch {
      }
    }
  }, [])

  useEffect(() => {
    if (isActive) {
      startScanner()
    } else {
      stopScanner()
    }

    return () => {
      stopScanner()
    }
  }, [isActive, startScanner, stopScanner])

  return (
    <div className="relative w-full max-w-sm mx-auto overflow-hidden rounded-lg border border-border-default bg-black">
      <div
        id="qr-reader"
        className="w-full"
        style={{ minHeight: '250px' }}
      />
      {isActive && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-56 h-56 border-2 border-text-blue/50 rounded-lg" />
        </div>
      )}
    </div>
  )
}
