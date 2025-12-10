'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Download, Printer, QrCode, Table, Copy, Grid, List } from 'lucide-react'
// HAPUS: import QRCode from 'qrcode'

interface TableData {
  id: number
  table_number: string
  table_name: string
  stand_id: number
  stand: {
    name: string
  }
}

export default function QRGeneratorPage() {
  const [tables, setTables] = useState<TableData[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [qrCodes, setQrCodes] = useState<Record<number, string>>({}) // Cache QR codes

  useEffect(() => {
    fetchTables()
  }, [])

  async function fetchTables() {
    const { data, error } = await supabase
      .from('tables')
      .select(`
        *,
        stand:stands(name)
      `)
      .order('stand_id')
      .order('table_number')

    if (error) {
      console.error('Error fetching tables:', error)
    } else {
      setTables(data || [])
      generateAllQRCodes(data || [])
    }
    setLoading(false)
  }

  const generateAllQRCodes = async (tablesData: TableData[]) => {
    try {
      // Dynamic import untuk hindari TypeScript error
      const QRCode = (await import('qrcode')).default
      
      const qrPromises = tablesData.map(async (table) => {
        const url = `${window.location.origin}/stand/${table.stand_id}?table=${table.table_number}`
        try {
          const qrDataUrl = await QRCode.toDataURL(url, {
            width: 300,
            margin: 1,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          })
          return { id: table.id, qrDataUrl }
        } catch (err) {
          console.error(`Error generating QR for table ${table.id}:`, err)
          return { id: table.id, qrDataUrl: '' }
        }
      })

      const results = await Promise.all(qrPromises)
      const qrMap = results.reduce((acc, { id, qrDataUrl }) => {
        acc[id] = qrDataUrl
        return acc
      }, {} as Record<number, string>)
      
      setQrCodes(qrMap)
    } catch (error) {
      console.error('Error importing QRCode library:', error)
    }
  }

  const generateSingleQR = async (standId: number, tableNumber: string) => {
    try {
      const QRCode = (await import('qrcode')).default
      const url = `${window.location.origin}/stand/${standId}?table=${tableNumber}`
      return await QRCode.toDataURL(url, { width: 300 })
    } catch (error) {
      console.error('Error generating QR:', error)
      return ''
    }
  }

  const downloadQR = async (table: TableData) => {
    const qrDataUrl = qrCodes[table.id] || await generateSingleQR(table.stand_id, table.table_number)
    
    if (!qrDataUrl) return
    
    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `QR-${table.stand.name.replace(/\s+/g, '-')}-${table.table_name.replace(/\s+/g, '-')}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // ... rest of the code sama

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* ... */}
      
      {/* Di dalam map, ganti dengan: */}
      {tables.map((table) => (
        <div key={table.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
          {/* ... */}
          
          {/* QR Code Section */}
          <div className="p-6">
            <div className="flex justify-center mb-4">
              {qrCodes[table.id] ? (
                <img
                  src={qrCodes[table.id]}
                  alt={`QR Code for ${table.table_name}`}
                  className="w-48 h-48 border-4 border-white shadow-md"
                />
              ) : (
                <div className="w-48 h-48 bg-gray-200 flex items-center justify-center">
                  <QrCode className="h-12 w-12 text-gray-400" />
                  <span className="text-sm text-gray-500 ml-2">Loading QR...</span>
                </div>
              )}
            </div>
            
            {/* ... actions buttons */}
          </div>
        </div>
      ))}
    </div>
  )
}