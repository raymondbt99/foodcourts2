'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { 
  ShoppingBag, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Eye, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  BarChart3,
  Calendar,
  Filter
} from 'lucide-react'

interface OrderStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  completedOrders: number
  todayOrders: number
}

interface RecentOrder {
  id: string
  order_number: string
  customer_name: string
  total_amount: number
  status: string
  created_at: string
  stand: { name: string }
  table: { table_name: string }
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    todayOrders: 0
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    try {
      // Fetch stats
      const { data: ordersData, error: ordersError } = await supabase
        .from('transactions')
        .select('*')

      if (ordersError) throw ordersError

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const statsData = {
        totalOrders: ordersData?.length || 0,
        totalRevenue: ordersData?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0,
        pendingOrders: ordersData?.filter(order => order.status === 'pending').length || 0,
        completedOrders: ordersData?.filter(order => order.status === 'completed').length || 0,
        todayOrders: ordersData?.filter(order => 
          new Date(order.created_at) >= today
        ).length || 0
      }

      setStats(statsData)

      // Fetch recent orders
      const { data: recentData, error: recentError } = await supabase
        .from('transactions')
        .select(`
          *,
          stand:stands(name),
          table:tables(table_name)
        `)
        .order('created_at', { ascending: false })
        .limit(5)

      if (recentError) throw recentError

      setRecentOrders(recentData || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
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
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'preparing': return <Clock className="h-5 w-5 text-blue-500" />
      case 'ready': return <AlertCircle className="h-5 w-5 text-yellow-500" />
      default: return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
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
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Overview semua orderan dan statistik</p>
            </div>
            <div className="flex items-center space-x-4">
              <Calendar className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600">
                {new Date().toLocaleDateString('id-ID', { 
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <ShoppingBag className="h-6 w-6 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Hari ini</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {stats.todayOrders}
            </h3>
            <p className="text-gray-600">Total Order Hari Ini</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-50 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {formatPrice(stats.totalRevenue)}
            </h3>
            <p className="text-gray-600">Total Pendapatan</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-50 rounded-lg">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <span className="text-sm text-gray-500">Menunggu</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {stats.pendingOrders}
            </h3>
            <p className="text-gray-600">Order Pending</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-50 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Semua</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {stats.totalOrders}
            </h3>
            <p className="text-gray-600">Total Order</p>
          </div>
        </div>

        {/* Recent Orders & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Order Terbaru</h2>
                  <Link 
                    href="/admin/orders" 
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Lihat Semua →
                  </Link>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200">
                {recentOrders.length === 0 ? (
                  <div className="p-8 text-center">
                    <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Belum ada orderan</p>
                  </div>
                ) : (
                  recentOrders.map(order => (
                    <div key={order.id} className="p-6 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(order.status)}
                            <span className="font-bold text-gray-900">
                              {order.order_number}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {order.customer_name} • {order.table?.table_name || 'Takeaway'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">
                            {formatPrice(order.total_amount)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatDate(order.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'preparing' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'ready' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Lihat Detail
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Stats */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  href="/admin/orders"
                  className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <ShoppingBag className="h-5 w-5 text-gray-600 mr-3" />
                  <span>Kelola Semua Order</span>
                </Link>
                <Link
                  href="/admin/reports"
                  className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <BarChart3 className="h-5 w-5 text-gray-600 mr-3" />
                  <span>Laporan Penjualan</span>
                </Link>
                <Link
                  href="/admin/stands"
                  className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <TrendingUp className="h-5 w-5 text-gray-600 mr-3" />
                  <span>Kelola Stand</span>
                </Link>
              </div>
            </div>

            {/* Status Summary */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4">Status Order</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Pending</span>
                    <span className="font-medium">{stats.pendingOrders}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{ width: `${(stats.pendingOrders / stats.totalOrders) * 100 || 0}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Completed</span>
                    <span className="font-medium">{stats.completedOrders}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${(stats.completedOrders / stats.totalOrders) * 100 || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Today's Revenue */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-md p-6 text-white">
              <h3 className="font-bold mb-2">Pendapatan Hari Ini</h3>
              <p className="text-2xl font-bold mb-4">
                {formatPrice(stats.totalRevenue)}
              </p>
              <div className="flex items-center text-blue-100">
                <TrendingUp className="h-5 w-5 mr-2" />
                <span className="text-sm">
                  {stats.todayOrders} order hari ini
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}