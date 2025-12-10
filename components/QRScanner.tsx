'use client'

import { Html5QrcodeScanner } from 'html5-qrcode'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, QrCode, Smartphone, X, AlertCircle } from 'lucide-react'

export default function QRScanner() {
  const [scanResult, setScanResult] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isScanning, setIsScanning] = useState(false)
  const [cameraPermission, setCameraPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt')
  const [isInitializing, setIsInitializing] = useState(false)
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)
  const scannerContainerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Cek permission kamera
  const checkCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment' // Prioritize back camera
        } 
      })
      stream.getTracks().forEach(track => track.stop())
      setCameraPermission('granted')
      return true
    } catch (err: any) {
      console.error('Camera permission error:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraPermission('denied')
        setError('Izin kamera ditolak. Silakan aktifkan kamera di pengaturan browser.')
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('Kamera tidak ditemukan. Pastikan perangkat memiliki kamera.')
      } else {
        setError('Gagal mengakses kamera: ' + err.message)
      }
      return false
    }
  }

  // Cleanup scanner
  const cleanupScanner = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.clear()
      } catch (err) {
        console.error('Error clearing scanner:', err)
      }
      scannerRef.current = null
    }
    setIsInitializing(false)
  }

  // Inisialisasi scanner
  const initializeScanner = async () => {
    if (isInitializing || scannerRef.current) return
    
    setIsInitializing(true)
    setError('')
    setScanResult('')

    try {
      // Clear container dulu
      const container = document.getElementById('qr-reader-container')
      if (container) {
        container.innerHTML = ''
      }

      // Cek permission
      const hasPermission = await checkCameraPermission()
      if (!hasPermission) {
        setIsScanning(false)
        setIsInitializing(false)
        return
      }

      // Buat element untuk scanner
      const scannerElement = document.createElement('div')
      scannerElement.id = 'qr-reader'
      if (container) {
        container.appendChild(scannerElement)
      }

      // Inisialisasi scanner
      scannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          rememberLastUsedCamera: true,
          supportedScanTypes: [], // Hanya scan QR code
        },
        false
      )

      const onScanSuccess = (decodedText: string) => {
        console.log('QR Code detected:', decodedText)
        
        try {
          // Parse hasil scan
          let standId: string | null = null
          let tableNumber: string | null = null

          // Format 1: URL dengan query parameter
          if (decodedText.includes('http')) {
            try {
              const url = new URL(decodedText)
              const pathMatch = url.pathname.match(/\/stand\/(\d+)/)
              standId = pathMatch ? pathMatch[1] : null
              tableNumber = url.searchParams.get('table')
            } catch (e) {
              console.log('Not a valid URL, trying other formats')
            }
          }

          // Format 2: pattern stand-123-table-456
          if (!standId || !tableNumber) {
            const pattern1 = decodedText.match(/stand[_-]?(\d+)[_-]?table[_-]?(\d+)/i)
            if (pattern1) {
              standId = pattern1[1]
              tableNumber = pattern1[2]
            }
          }

          // Format 3: simple 123-456
          if (!standId || !tableNumber) {
            const pattern2 = decodedText.match(/^(\d+)[-_](\d+)$/)
            if (pattern2) {
              standId = pattern2[1]
              tableNumber = pattern2[2]
            }
          }

          if (standId && tableNumber) {
            // Stop scanner
            cleanupScanner()
            setIsScanning(false)
            
            // Redirect
            router.push(`/stand/${standId}?table=${tableNumber}`)
          } else {
            setError('Format QR code tidak dikenali. Pastikan QR code berisi informasi stand dan meja.')
          }
        } catch (err) {
          console.error('Error parsing QR:', err)
          setError('Gagal memproses QR code')
        }
      }

      const onScanError = (err: string) => {
        // Ignore common non-error messages
        const ignoreMessages = [
          'NotFoundException',
          'No MultiFormat Readers',
          'Scan an Image File'
        ]
        
        if (!ignoreMessages.some(msg => err.includes(msg))) {
          console.log('Scan error:', err)
          // Jangan tampilkan error kecil ke user
        }
      }

      // Render scanner
      await scannerRef.current.render(onScanSuccess, onScanError)
      
    } catch (err: any) {
      console.error('Scanner initialization error:', err)
      setError('Gagal menginisialisasi scanner: ' + err.message)
      cleanupScanner()
      setIsScanning(false)
    } finally {
      setIsInitializing(false)
    }
  }

  useEffect(() => {
    if (isScanning && !scannerRef.current) {
      initializeScanner()
    }

    return () => {
      cleanupScanner()
    }
  }, [isScanning])

  const startScanner = async () => {
    setIsScanning(true)
  }

  const stopScanner = () => {
    cleanupScanner()
    setIsScanning(false)
  }

  const handleManualInput = () => {
    if (isScanning) {
      stopScanner()
    }
    
    const standId = prompt('Masukkan ID Stand:')
    if (!standId) return
    
    const tableNumber = prompt('Masukkan Nomor Meja:')
    if (!tableNumber) return
    
    router.push(`/stand/${standId}?table=${tableNumber}`)
  }

  const requestCameraPermission = async () => {
    setError('')
    try {
      await navigator.mediaDevices.getUserMedia({ video: true })
      setCameraPermission('granted')
      startScanner()
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        setError('Izin kamera ditolak. Silakan izinkan akses kamera di pengaturan browser Anda.')
      } else {
        setError('Gagal mengakses kamera: ' + err.message)
      }
    }
  }

  return (
    <div className="w-full">
      {/* Scanner Container */}
      <div className="relative w-full mb-6 bg-gray-100 rounded-2xl overflow-hidden min-h-[300px]">
        <div 
          id="qr-reader-container"
          ref={scannerContainerRef}
          className="w-full h-full"
        >
          {/* Scanner akan dirender di sini */}
        </div>
        
        {/* Overlay ketika tidak scanning */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 p-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                <QrCode className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Scan QR Code Meja
              </h3>
              <p className="text-gray-600 mb-6 max-w-sm">
                Arahkan kamera ke QR Code yang terletak di meja Anda untuk memulai pemesanan
              </p>
              
              {cameraPermission === 'denied' && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">
                    Akses kamera ditolak. Silakan izinkan kamera di pengaturan browser.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Loading indicator */}
        {isInitializing && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-3"></div>
              <p className="text-gray-600">Menyiapkan kamera...</p>
            </div>
          </div>
        )}
        
        {/* Close button saat scanning */}
        {isScanning && !isInitializing && (
          <button
            onClick={stopScanner}
            className="absolute top-3 right-3 z-10 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
            aria-label="Stop scanning"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Error Messages */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-red-800 font-medium">Terjadi kesalahan</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {cameraPermission === 'denied' ? (
          <button
            onClick={requestCameraPermission}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl flex items-center justify-center transition-colors"
          >
            <Camera className="h-5 w-5 mr-2" />
            Izinkan Akses Kamera
          </button>
        ) : (
          <button
            onClick={isScanning ? stopScanner : startScanner}
            disabled={isInitializing}
            className={`
              w-full py-3 font-semibold rounded-xl flex items-center justify-center
              transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
              ${isScanning 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }
            `}
          >
            <Camera className="h-5 w-5 mr-2" />
            {isInitializing 
              ? 'Menyiapkan...' 
              : isScanning 
                ? 'Stop Scanning' 
                : 'Mulai Scan QR Code'
            }
          </button>
        )}

        <button
          onClick={handleManualInput}
          disabled={isInitializing}
          className="w-full py-3 border-2 border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 font-semibold rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-50"
        >
          <Smartphone className="h-5 w-5 mr-2" />
          Masukkan Manual
        </button>

        {/* Instructions */}
        <div className="pt-4 mt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            Pastikan QR Code dalam kondisi baik dan cukup terang
          </p>
        </div>
      </div>
    </div>
  )
}