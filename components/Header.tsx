import { Home, QrCode } from 'lucide-react'
import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Home className="h-8 w-8 text-orange-500" />
            <span className="text-2xl font-bold text-gray-900">Food Court</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link
              href="/scan"
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <QrCode className="h-5 w-5 mr-2" />
              Scan QR Code
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}