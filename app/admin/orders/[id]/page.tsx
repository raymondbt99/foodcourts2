'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Printer, 
  CheckCircle, 
  Clock, 
  Package, 
  User, 
  Phone, 
  MapPin, 
  CreditCard,
  ChefHat,
  Calendar,
  MessageSquare
} from 'lucide-react'

interface OrderDetail {
  id: string
  order_number: string
  customer_name: string
  phone: string
  table_number: string
  payment_method: string
  payment_status: string
  total_amount: number
  status: string
  notes: string
  created_at: string
  stand: { name: string }
  table: { table_name: string }
  transaction_items: Array<{
    id: number
    menu_name: string
    quantity: number
    price: number
    notes: string
  }>
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function OrderDetailPage({ params }: PageProps) {
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchOrder()
  }, [])

  async function fetchOrder() {
    const { id } = await params
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select(`
          *,
          stand:stands(name),
          table:tables(table_name),
          transaction_items(*)
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      setOrder(data)
    } catch (error) {
      console.error('Error fetching order:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (newStatus: string) => {
    if (!order) return

    const { error } = await supabase
      .from('transactions')
      .update({ status: newStatus })
      .eq('id', order.id)

    if (!error) {
      fetchOrder() // Refresh
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'preparing': return 'bg-blue-100 text-blue-800'
      case 'ready': return 'bg-yellow-100 text-yellow-800'
      case 'pending': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat detail order...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Order tidak ditemukan</h2>
          <Link
            href="/admin/orders"
            className="text-blue-600 hover:text-blue-700"
          >
            Kembali ke daftar order
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/admin/orders"
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Detail Order</h1>
                <p className="text-gray-600">{order.order_number}</p>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Printer className="h-5 w-5 mr-2" />
              Print Invoice
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Info */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Informasi Order</h2>
                  <p className="text-gray-600">{order.order_number}</p>
                </div>
                <span className={`px-4 py-2 rounded-full font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center">
                    <User className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Customer</p>
                      <p className="font-medium">{order.customer_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Telepon</p>
                      <p className="font-medium">{order.phone || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <ChefHat className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Stand</p>
                      <p className="font-medium">{order.stand?.name || '-'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Meja</p>
                      <p className="font-medium">{order.table?.table_name || order.table_number || 'Takeaway'}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Pembayaran</p>
                      <p className="font-medium capitalize">{order.payment_method} ({order.payment_status})</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Tanggal Order</p>
                      <p className="font-medium">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {order.notes && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-start">
                    <MessageSquare className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Catatan</p>
                      <p className="text-gray-700">{order.notes}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Items Order</h2>
              
              <div className="space-y-4">
                {order.transaction_items?.map(item => (
                  <div key={item.id} className="flex items-center justify-between border-b pb-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.menu_name}</h4>
                      {item.notes && (
                        <p className="text-sm text-gray-500 mt-1">Catatan: {item.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(item.price)} × {item.quantity}</p>
                      <p className="text-gray-600 text-sm">
                        Subtotal: {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total Pembayaran:</span>
                  <span className="text-2xl font-bold text-orange-600">
                    {formatPrice(order.total_amount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions & Timeline */}
          <div className="space-y-6">
            {/* Status Actions */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4">Update Status</h3>
              <div className="space-y-3">
                <button
                  onClick={() => updateStatus('preparing')}
                  disabled={order.status === 'preparing'}
                  className="w-full flex items-center justify-center p-3 bg-blue-50 text-blue-700 rounded-lg disabled:opacity-50"
                >
                  <Clock className="h-5 w-5 mr-2" />
                  Preparing
                </button>
                <button
                  onClick={() => updateStatus('ready')}
                  disabled={order.status === 'ready'}
                  className="w-full flex items-center justify-center p-3 bg-yellow-50 text-yellow-700 rounded-lg disabled:opacity-50"
                >
                  <Package className="h-5 w-5 mr-2" />
                  Ready for Pickup
                </button>
                <button
                  onClick={() => updateStatus('completed')}
                  disabled={order.status === 'completed'}
                  className="w-full flex items-center justify-center p-3 bg-green-50 text-green-700 rounded-lg disabled:opacity-50"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Mark as Completed
                </button>
              </div>
            </div>

            {/* Order Timeline */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-green-100">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Order dibuat</p>
                    <p className="text-xs text-gray-500">{formatDate(order.created_at)}</p>
                  </div>
                </div>
                
                {order.status !== 'pending' && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-blue-100">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Diproses</p>
                      <p className="text-xs text-gray-500">Sedang disiapkan</p>
                    </div>
                  </div>
                )}
                
                {order.status === 'ready' && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-yellow-100">
                      <Package className="h-4 w-4 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Siap diantar</p>
                      <p className="text-xs text-gray-500">Menunggu pengantaran</p>
                    </div>
                  </div>
                )}
                
                {order.status === 'completed' && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-green-100">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Selesai</p>
                      <p className="text-xs text-gray-500">Order telah selesai</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}