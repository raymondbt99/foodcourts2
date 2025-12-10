'use client'

import { Html5QrcodeScanner } from 'html5-qrcode'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, QrCode, Smartphone } from 'lucide-react'

export default function QRScanner() {
  const [scanResult, setScanResult] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isScanning, setIsScanning] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (!isScanning) return

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        rememberLastUsedCamera: true,
        showTorchButtonIfSupported: true,
        showZoomSliderIfSupported: true,
      },
      false
    )

    const onScanSuccess = (decodedText: string) => {
      scanner.clear()
      setIsScanning(false)
      setScanResult(decodedText)
      
      try {
        // Parse QR code data
        const url = new URL(decodedText)
        const path = url.pathname
        const table = url.searchParams.get('table')
        
        // Extract stand ID
        const match = path.match(/\/stand\/(\d+)/)
        if (match && table) {
          router.push(`/stand/${match[1]}?table=${table}`)
        }
      } catch {
        // Jika bukan URL, coba format sederhana
        const parts = decodedText.split('-')
        if (parts.length === 2) {
          router.push(`/stand/${parts[0]}?table=${parts[1]}`)
        } else {
          setError('Format QR code tidak valid')
        }
      }
    }

    const onScanError = (err: string) => {
      setError(err)
    }

    scanner.render(onScanSuccess, onScanError)

    return () => {
      scanner.clear()
    }
  }, [isScanning, router])

  const startScanner = () => {
    setError('')
    setScanResult('')
    setIsScanning(true)
  }

  const handleManualInput = () => {
    const standId = prompt('Masukkan ID Stand:')
    const tableNumber = prompt('Masukkan Nomor Meja:')
    
    if (standId && tableNumber) {
      router.push(`/stand/${standId}?table=${tableNumber}`)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Scanner Area */}
      <div className="relative mb-6">
        <div 
          id="qr-reader" 
          className={`border-4 ${isScanning ? 'border-green-500' : 'border-gray-300'} rounded-2xl overflow-hidden`}
        />
        
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
            <div className="text-center p-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                <QrCode className="h-10 w-10 text-blue-600" />
              </div>
              <p className="text-gray-600 mb-6">Klik tombol di bawah untuk mulai scan</p>
            </div>
          </div>
        )}
      </div>

      {/* Status */}
      {scanResult && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-xl mb-4">
          <p className="text-green-800 font-semibold">
            ✓ QR Code berhasil di-scan!
          </p>
          <p className="text-green-600 text-sm mt-1">Mengarahkan ke menu...</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
          <p className="text-red-800 font-semibold">Error: {error}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={startScanner}
          disabled={isScanning}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          <Camera className="h-5 w-5 mr-2" />
          {isScanning ? 'Scanning...' : 'Mulai Scan QR Code'}
        </button>

        <button
          onClick={handleManualInput}
          className="w-full py-3 border-2 border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 font-semibold rounded-xl flex items-center justify-center"
        >
          <Smartphone className="h-5 w-5 mr-2" />
          Masukkan Manual
        </button>

        <div className="pt-4 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-500">
            Arahkan kamera ke QR Code di meja untuk langsung memesan
          </p>
        </div>
      </div>
    </div>
  )
}