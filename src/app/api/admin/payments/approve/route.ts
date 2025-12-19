import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const user = verifyToken(token)
    
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { paymentId, action, notes } = await request.json()

    if (!paymentId || !action) {
      return NextResponse.json(
        { error: 'Payment ID and action are required' },
        { status: 400 }
      )
    }

    if (!['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be APPROVE or REJECT' },
        { status: 400 }
      )
    }

    // Check if payment exists
    const existingPayment = await db.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          select: {
            serviceName: true,
            customerName: true,
            customerEmail: true
          }
        }
      }
    })

    if (!existingPayment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    if (existingPayment.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Payment has already been processed' },
        { status: 400 }
      )
    }

    const updateData: any = {
      status: action === 'APPROVE' ? 'COMPLETED' : 'FAILED',
      paymentDate: action === 'APPROVE' ? new Date() : null,
      notes: notes || null
    }

    const updatedPayment = await db.payment.update({
      where: { id: paymentId },
      data: updateData,
      include: {
        booking: {
          select: {
            serviceName: true,
            customerName: true,
            customerEmail: true,
            status: true
          }
        }
      }
    })

    // If payment is approved, update booking status to COMPLETED
    if (action === 'APPROVE') {
      await db.booking.update({
        where: { id: existingPayment.bookingId },
        data: { status: 'COMPLETED' }
      })
    }

    return NextResponse.json({
      message: `Payment ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully`,
      payment: updatedPayment
    })
  } catch (error) {
    console.error('Payment approval error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}