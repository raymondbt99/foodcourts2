import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('📦 Data dari frontend:', body)

    // 1. SIMPAN KE TABLE transactions
    const { data: transaction, error: transactionError } = await supabase
      .from('transactions')
      .insert({
        customer_name: body.customer_name,
        phone: body.phone,
        table_number: body.table_number,
        payment_method: body.payment_method,
        total_amount: body.total_amount,
        notes: body.notes || '',
        status: 'pending',
        stand_id: body.stand_id || 1, // Default stand 1 jika tidak ada
        payment_status: 'unpaid'
      })
      .select()
      .single()

    if (transactionError) {
      console.error('❌ Error simpan transaction:', transactionError)
      throw transactionError
    }

    console.log('✅ Transaction berhasil:', transaction.id)

    // 2. SIMPAN ITEMS KE transaction_items
    const transactionItems = body.items.map((item: any) => ({
      transaction_id: transaction.id,
      menu_id: item.id,
      menu_name: item.name,
      quantity: item.quantity,
      price: item.price,
      notes: item.notes || ''
    }))

    const { error: itemsError } = await supabase
      .from('transaction_items')
      .insert(transactionItems)

    if (itemsError) {
      console.error('❌ Error simpan items:', itemsError)
      throw itemsError
    }

    console.log('✅ Items berhasil disimpan')

    return NextResponse.json({ 
      success: true, 
      message: 'Order berhasil dibuat',
      transactionId: transaction.id,
      orderNumber: `ORD-${new Date().getTime().toString().slice(-8)}`
    })

  } catch (error: any) {
    console.error('🔥 Error membuat order:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Gagal membuat pesanan',
        details: error
      },
      { status: 500 }
    )
  }
}