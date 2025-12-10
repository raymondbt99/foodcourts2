'use client'

import QRScanner from '@/components/QRScanner'
import { QrCode, Smartphone } from 'lucide-react'
import Link from 'next/link'

export default function ScanPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-3">
              <QrCode className="h-8 w-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Scan QR Code Meja
            </h1>
            <p className="text-gray-600 text-sm">
              Arahkan kamera ke QR Code di meja untuk langsung memesan
            </p>
          </div>

          {/* Scanner Component */}
          <div className="mb-4">
            <QRScanner />
          </div>

          {/* Back Link */}
          <div className="mt-8 text-center">
            <Link
              href="/"
              className="inline-flex items-center text-blue-600 hover:text-blue-700 text-sm"
            >
              <Smartphone className="h-4 w-4 mr-2" />
              Kembali ke menu utama
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}