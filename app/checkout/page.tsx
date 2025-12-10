'use client'

import { useState } from 'react'
import { useCart } from '@/app/context/CartContext'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  CreditCard, 
  Wallet, 
  Smartphone, 
  User, 
  Phone, 
  MapPin,
  ShoppingCart  // ✅ TAMBAHKAN INI
} from 'lucide-react'
import Link from 'next/link'

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const router = useRouter()
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    tableNumber: '',
    paymentMethod: 'cash',
    notes: ''
  })
  
  const [isProcessing, setIsProcessing] = useState(false)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  setIsProcessing(true)

  try {
    // Data yang akan dikirim ke database
    const orderData = {
      customer_name: formData.name,
      phone: formData.phone,
      table_number: formData.tableNumber,
      payment_method: formData.paymentMethod,
      total_amount: totalPrice,
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        notes: item.notes || '',
        stand_id: item.standId
      })),
      notes: formData.notes,
      stand_id: items[0]?.standId || 1 // Ambil dari item pertama
    }

    console.log('🔄 Mengirim data ke database:', orderData)

    // ⭐⭐ INI YANG PENTING: KIRIM KE DATABASE ⭐⭐
    const response = await fetch('/api/orders/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData)
    })

    const result = await response.json()
    console.log('📨 Response dari API:', result)

    if (!response.ok) {
      throw new Error(result.error || 'Gagal menyimpan ke database')
    }

    // Simpan order number untuk ditampilkan
    const orderNumber = result.orderNumber || `ORD-${Date.now().toString().slice(-8)}`
    
    // Clear cart
    clearCart()
    
    // Redirect ke success page dengan order number
    router.push(`/order-success?order=${orderNumber}`)
    
  } catch (error: any) {
    console.error('❌ Error checkout:', error)
    alert(`Gagal checkout: ${error.message}`)
  } finally {
    setIsProcessing(false)
  }
}

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <ShoppingCart className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Kosong</h2>
          <p className="text-gray-600 mb-6">Silahkan tambahkan menu terlebih dahulu</p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Kembali ke Menu
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-gray-600 hover:text-orange-600 mb-6"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Kembali
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          <p className="text-gray-600">Lengkapi data untuk menyelesaikan pemesanan</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Ringkasan Pesanan</h2>
              
              <div className="space-y-4">
                {items.map(item => (
                  <div key={item.id} className="flex items-start border-b pb-4">
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h4 className="font-semibold text-gray-900">{item.name}</h4>
                        <span className="font-semibold text-orange-600">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{item.standName}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-gray-600">Qty: {item.quantity}</span>
                        {item.notes && (
                          <span className="text-sm text-gray-500">Catatan: {item.notes}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="mt-6 pt-6 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total Pembayaran:</span>
                  <span className="text-2xl font-bold text-orange-600">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Customer Info Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Data Pelanggan</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <User className="h-4 w-4 mr-2" />
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Masukkan nama Anda"
                  />
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Phone className="h-4 w-4 mr-2" />
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0812-3456-7890"
                  />
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="h-4 w-4 mr-2" />
                    Nomor Meja
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.tableNumber}
                    onChange={(e) => setFormData({...formData, tableNumber: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Contoh: A1, B5, atau nomor meja"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: 'cash'})}
                      className={`flex items-center justify-center p-4 border-2 rounded-xl ${
                        formData.paymentMethod === 'cash'
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Wallet className="h-5 w-5 mr-2" />
                      Tunai
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: 'qris'})}
                      className={`flex items-center justify-center p-4 border-2 rounded-xl ${
                        formData.paymentMethod === 'qris'
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Smartphone className="h-5 w-5 mr-2" />
                      QRIS
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows={3}
                    placeholder="Contoh: Makanan dipisah, extra pedas, dll"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full mt-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Memproses...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-5 w-5 mr-2" />
                    Bayar {formatPrice(totalPrice)}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Instructions */}
          <div className="lg:col-span-1">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
              <h3 className="font-bold text-blue-800 mb-3">Proses Pemesanan</h3>
              <ul className="space-y-3 text-blue-700">
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">1</span>
                  </div>
                  <span>Isi data pelanggan dengan benar</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">2</span>
                  </div>
                  <span>Pilih metode pembayaran</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">3</span>
                  </div>
                  <span>Klik tombol "Bayar" untuk konfirmasi</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">4</span>
                  </div>
                  <span>Tunggu pesanan Anda diantar ke meja</span>
                </li>
              </ul>
            </div>

            {/* Payment Info */}
            {formData.paymentMethod === 'qris' && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h3 className="font-bold text-green-800 mb-3">Bayar dengan QRIS</h3>
                <div className="text-center mb-4">
                  <div className="inline-block p-4 bg-white rounded-lg mb-3">
                    {/* QR Code Placeholder */}
                    <div className="w-48 h-48 bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500">QR Code</span>
                    </div>
                  </div>
                  <p className="text-sm text-green-700">
                    Scan QR code di atas untuk pembayaran
                  </p>
                </div>
                <div className="text-sm text-gray-600">
                  <p className="mb-1">• Support semua e-wallet & mobile banking</p>
                  <p className="mb-1">• Transaksi aman dan terjamin</p>
                  <p>• Konfirmasi otomatis</p>
                </div>
              </div>
            )}

            {formData.paymentMethod === 'cash' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h3 className="font-bold text-yellow-800 mb-3">Bayar Tunai</h3>
                <div className="space-y-2 text-yellow-700">
                  <p>• Siapkan uang pas atau lebih</p>
                  <p>• Petugas akan mengantarkan pesanan ke meja</p>
                  <p>• Pembayaran dilakukan saat pesanan diantar</p>
                  <p>• Kembalian akan diberikan oleh petugas</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}