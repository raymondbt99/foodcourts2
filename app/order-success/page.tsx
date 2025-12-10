'use client'

import { CheckCircle, Home, Clock, ChefHat, Printer, Smartphone } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function OrderSuccessPage() {
  const [orderNumber] = useState(() => 
    `ORD-${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${new Date().getDate().toString().padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`
  )
  
  const [estimatedTime, setEstimatedTime] = useState(15)

  useEffect(() => {
    // Simulasi countdown estimasi waktu
    const timer = setInterval(() => {
      setEstimatedTime(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 60000) // Update setiap menit
    
    return () => clearInterval(timer)
  }, [])

  const shareOrder = () => {
    const text = `Pesanan saya di Food Court: ${orderNumber}\nEstimasi: ${estimatedTime} menit`
    if (navigator.share) {
      navigator.share({
        title: 'Pesanan Food Court',
        text: text,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(text)
      alert('Nomor pesanan disalin ke clipboard!')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="container mx-auto px-4 py-12 max-w-md">
        <div className="text-center">
          {/* Success Icon */}
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 animate-pulse">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          
          {/* Success Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Pesanan Berhasil!
          </h1>
          <p className="text-gray-600 mb-8">
            Terima kasih telah memesan di Food Court kami
          </p>
          
          {/* Order Details */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Nomor Pesanan</p>
                <p className="text-xl font-bold text-gray-900 font-mono bg-gray-50 p-3 rounded-lg">
                  {orderNumber}
                </p>
              </div>
              
              <div className="flex items-center justify-center space-x-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-50 rounded-full mb-2">
                    <Clock className="h-6 w-6 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-500">Estimasi</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {estimatedTime} {estimatedTime === 1 ? 'menit' : 'menit'}
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-50 rounded-full mb-2">
                    <ChefHat className="h-6 w-6 text-orange-600" />
                  </div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="text-lg font-semibold text-green-600">Diproses</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-6">
                <div className="flex justify-between text-sm text-gray-500 mb-2">
                  <span>Pesanan diterima</span>
                  <span>Pesanan siap</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(30, 100 - (estimatedTime / 15 * 100))}%` }}
                  ></div>
                </div>
              </div>

              {/* Order Instructions */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3">Instruksi:</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Tunggu di meja Anda
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Pesanan akan diantar oleh petugas
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Siapkan pembayaran jika memilih tunai
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Tunjukkan nomor pesanan ini
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              href="/"
              className="block w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl text-center transition-colors flex items-center justify-center"
            >
              <Home className="h-5 w-5 mr-2" />
              Kembali ke Halaman Utama
            </Link>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={shareOrder}
                className="py-3 border-2 border-gray-300 hover:border-green-500 text-gray-700 hover:text-green-600 font-semibold rounded-xl transition-colors flex items-center justify-center"
              >
                <Smartphone className="h-5 w-5 mr-2" />
                Bagikan
              </button>
              
              <button
                onClick={() => window.print()}
                className="py-3 border-2 border-gray-300 hover:border-green-500 text-gray-700 hover:text-green-600 font-semibold rounded-xl transition-colors flex items-center justify-center"
              >
                <Printer className="h-5 w-5 mr-2" />
                Cetak
              </button>
            </div>
            
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Simpan nomor pesanan untuk pengecekan status
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Pesanan Anda akan dibatalkan otomatis jika tidak diambil dalam 30 menit
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}