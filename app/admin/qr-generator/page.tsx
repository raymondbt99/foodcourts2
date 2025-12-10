'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  Download, 
  Printer, 
  QrCode, 
  Table, 
  Copy, 
  Filter, 
  Search,
  ChevronDown,
  Check,
  ExternalLink,
  Hash,
  Store,
  Grid,
  List,
  CheckCircle
} from 'lucide-react'

interface TableData {
  id: number
  table_number: string
  table_name: string
  stand_id: number
  stand: {
    id: number
    name: string
  }
}

interface StandData {
  id: number
  name: string
}

export default function QRGeneratorPage() {
  const [tables, setTables] = useState<TableData[]>([])
  const [stands, setStands] = useState<StandData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStand, setSelectedStand] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTables, setSelectedTables] = useState<number[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [qrImages, setQrImages] = useState<Record<number, string>>({})

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      // Fetch tables
      const { data: tablesData, error: tablesError } = await supabase
        .from('tables')
        .select(`
          *,
          stand:stands(id, name)
        `)
        .order('stand_id')
        .order('table_number')

      if (tablesError) throw tablesError

      // Fetch stands separately for filter
      const { data: standsData, error: standsError } = await supabase
        .from('stands')
        .select('id, name')
        .order('name')

      if (standsError) throw standsError

      setTables(tablesData || [])
      setStands(standsData || [])
      
      // Generate QR codes
      generateQRCodes(tablesData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateQRCodes = async (tablesData: TableData[]) => {
    const qrPromises = tablesData.map(async (table) => {
      const url = `${window.location.origin}/stand/${table.stand_id}?table=${table.table_number}`
      // Generate QR code using external API
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}&format=png&margin=10&color=2c5282&bgcolor=f7fafc`
      return { id: table.id, qrUrl }
    })

    const results = await Promise.all(qrPromises)
    const qrMap = results.reduce((acc, { id, qrUrl }) => {
      acc[id] = qrUrl
      return acc
    }, {} as Record<number, string>)
    
    setQrImages(qrMap)
  }

  // Filter tables
  const filteredTables = tables.filter(table => {
    // Filter by stand
    if (selectedStand !== 'all' && table.stand_id !== parseInt(selectedStand)) {
      return false
    }
    
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        table.table_name.toLowerCase().includes(query) ||
        table.table_number.toLowerCase().includes(query) ||
        table.stand.name.toLowerCase().includes(query)
      )
    }
    
    return true
  })

  const toggleTableSelection = (tableId: number) => {
    setSelectedTables(prev => 
      prev.includes(tableId) 
        ? prev.filter(id => id !== tableId)
        : [...prev, tableId]
    )
  }

  const selectAllTables = () => {
    if (selectedTables.length === filteredTables.length) {
      setSelectedTables([])
    } else {
      setSelectedTables(filteredTables.map(table => table.id))
    }
  }

  const downloadQR = (table: TableData) => {
    const qrUrl = qrImages[table.id]
    if (!qrUrl) return
    
    const link = document.createElement('a')
    link.href = qrUrl
    link.download = `QR-${table.stand.name.replace(/\s+/g, '-')}-${table.table_name.replace(/\s+/g, '-')}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadSelected = async () => {
    for (const tableId of selectedTables) {
      const table = tables.find(t => t.id === tableId)
      if (table && qrImages[tableId]) {
        const link = document.createElement('a')
        link.href = qrImages[tableId]
        link.download = `QR-${table.stand.name.replace(/\s+/g, '-')}-${table.table_name.replace(/\s+/g, '-')}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        // Delay to avoid overwhelming the browser
        await new Promise(resolve => setTimeout(resolve, 100))
      }
    }
  }

  const copyTableURL = (table: TableData) => {
    const url = `${window.location.origin}/stand/${table.stand_id}?table=${table.table_number}`
    navigator.clipboard.writeText(url)
      .then(() => alert('URL berhasil disalin ke clipboard!'))
      .catch(err => console.error('Error copying URL:', err))
  }

  const openTableURL = (table: TableData) => {
    const url = `${window.location.origin}/stand/${table.stand_id}?table=${table.table_number}`
    window.open(url, '_blank')
  }

  const getStandColor = (standId: number) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-orange-100 text-orange-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800',
      'bg-teal-100 text-teal-800',
      'bg-cyan-100 text-cyan-800'
    ]
    return colors[standId % colors.length]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data meja...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <QrCode className="h-7 w-7 text-blue-600 mr-3" />
                QR Code Generator
              </h1>
              <p className="text-gray-600 mt-1">
                Generate QR code untuk setiap meja ({tables.length} meja tersedia)
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={downloadSelected}
                disabled={selectedTables.length === 0}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Download className="h-5 w-5 mr-2" />
                Download Selected ({selectedTables.length})
              </button>
              
              <button
                onClick={() => window.print()}
                className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Printer className="h-5 w-5 mr-2" />
                Print
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Search className="h-4 w-4 mr-2" />
                Cari Meja
              </label>
              <input
                type="text"
                placeholder="Cari berdasarkan nama meja, nomor, atau stand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Stand Filter */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Filter className="h-4 w-4 mr-2" />
                Filter Stand
              </label>
              <select
                value={selectedStand}
                onChange={(e) => setSelectedStand(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Semua Stand</option>
                {stands.map(stand => (
                  <option key={stand.id} value={stand.id}>
                    {stand.name}
                  </option>
                ))}
              </select>
            </div>

            {/* View Mode & Actions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tampilan & Aksi
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
                  >
                    <Grid className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
                  >
                    <List className="h-5 w-5" />
                  </button>
                </div>
                
                <button
                  onClick={selectAllTables}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  {selectedTables.length === filteredTables.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg mr-3">
                <Table className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{filteredTables.length}</p>
                <p className="text-sm text-gray-600">Meja Ditemukan</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg mr-3">
                <Store className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {new Set(filteredTables.map(t => t.stand_id)).size}
                </p>
                <p className="text-sm text-gray-600">Total Stand</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg mr-3">
                <CheckCircle className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{selectedTables.length}</p>
                <p className="text-sm text-gray-600">Terpilih</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg mr-3">
                <QrCode className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{tables.length}</p>
                <p className="text-sm text-gray-600">Total QR</p>
              </div>
            </div>
          </div>
        </div>

        {/* QR Cards Grid */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTables.map(table => {
              const isSelected = selectedTables.includes(table.id)
              const standColor = getStandColor(table.stand_id)
              
              return (
                <div 
                  key={table.id}
                  className={`bg-white rounded-2xl shadow-lg border-2 transition-all duration-200 hover:shadow-xl ${
                    isSelected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200'
                  }`}
                >
                  {/* Card Header */}
                  <div className="p-5 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className={`p-2 rounded-lg ${standColor}`}>
                          <Table className="h-5 w-5" />
                        </div>
                        <div className="ml-3">
                          <h3 className="font-bold text-gray-900 text-lg">{table.table_name}</h3>
                          <div className="flex items-center text-sm text-gray-500">
                            <Hash className="h-3 w-3 mr-1" />
                            {table.table_number}
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => toggleTableSelection(table.id)}
                        className={`p-2 rounded-full ${
                          isSelected 
                            ? 'bg-blue-100 text-blue-600' 
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                      >
                        <Check className={`h-5 w-5 ${isSelected ? '' : 'opacity-0'}`} />
                      </button>
                    </div>
                    
                    {/* Stand Badge */}
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${standColor}`}>
                      <Store className="h-3 w-3 mr-2" />
                      {table.stand.name}
                    </div>
                  </div>
                  
                  {/* QR Code */}
                  <div className="p-6">
                    <div className="relative">
                      <div className="border-4 border-white rounded-xl shadow-inner p-4 bg-gradient-to-br from-gray-50 to-white">
                        {qrImages[table.id] ? (
                          <img
                            src={qrImages[table.id]}
                            alt={`QR Code untuk ${table.table_name}`}
                            className="w-full h-auto rounded-lg"
                          />
                        ) : (
                          <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <QrCode className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                              <p className="text-sm text-gray-400">Loading QR...</p>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Scan Hint */}
                      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-white px-3 py-1 rounded-full border shadow-sm">
                        <p className="text-xs text-gray-600 flex items-center">
                          <span className="mr-1">📱</span> Scan untuk memesan
                        </p>
                      </div>
                    </div>
                    
                    {/* URL Preview */}
                    <div className="mt-8 p-3 bg-gray-50 rounded-lg border">
                      <p className="text-xs text-gray-500 mb-1 flex items-center">
                        <span className="mr-2">🔗</span> URL Tujuan
                      </p>
                      <p className="text-sm font-mono truncate bg-white p-2 rounded border">
                        {window.location.origin}/stand/{table.stand_id}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Parameter: ?table={table.table_number}</p>
                    </div>
                  </div>
                  
                  {/* Card Footer - Actions */}
                  <div className="p-5 border-t border-gray-100">
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => downloadQR(table)}
                        className="flex flex-col items-center p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                        title="Download QR Code"
                      >
                        <Download className="h-5 w-5 mb-1" />
                        <span className="text-xs">Download</span>
                      </button>
                      
                      <button
                        onClick={() => copyTableURL(table)}
                        className="flex flex-col items-center p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                        title="Copy URL"
                      >
                        <Copy className="h-5 w-5 mb-1" />
                        <span className="text-xs">Copy URL</span>
                      </button>
                      
                      <button
                        onClick={() => openTableURL(table)}
                        className="flex flex-col items-center p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                        title="Test URL"
                      >
                        <ExternalLink className="h-5 w-5 mb-1" />
                        <span className="text-xs">Test</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedTables.length === filteredTables.length}
                      onChange={selectAllTables}
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Meja
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stand
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    QR Code
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTables.map(table => (
                  <tr key={table.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedTables.includes(table.id)}
                        onChange={() => toggleTableSelection(table.id)}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                          <Table className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{table.table_name}</div>
                          <div className="text-sm text-gray-500">No: {table.table_number}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getStandColor(table.stand_id)}`}>
                        {table.stand.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-20 h-20">
                        {qrImages[table.id] ? (
                          <img
                            src={qrImages[table.id]}
                            alt="QR Code"
                            className="w-full h-full object-contain border border-gray-300 rounded"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-100 rounded flex items-center justify-center">
                            <QrCode className="h-6 w-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => downloadQR(table)}
                          className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"
                          title="Download"
                        >
                          <Download className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => copyTableURL(table)}
                          className="p-2 hover:bg-gray-50 text-gray-600 rounded-lg"
                          title="Copy URL"
                        >
                          <Copy className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => openTableURL(table)}
                          className="p-2 hover:bg-green-50 text-green-600 rounded-lg"
                          title="Test"
                        >
                          <ExternalLink className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {filteredTables.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
              <Table className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Tidak ada meja ditemukan</h3>
            <p className="text-gray-600 mb-6">
              Coba ubah filter atau kata kunci pencarian
            </p>
            <button
              onClick={() => {
                setSelectedStand('all')
                setSearchQuery('')
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Reset Filter
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between text-sm text-gray-600">
            <div>
              <p className="mb-1">
                <span className="font-medium">Tips:</span> Print QR code dan tempel di masing-masing meja
              </p>
              <p>QR code akan mengarahkan customer langsung ke menu stand</p>
            </div>
            <div className="mt-4 md:mt-0">
              <p>Total: {filteredTables.length} meja • {selectedTables.length} terpilih</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
