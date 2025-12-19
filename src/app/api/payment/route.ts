import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const user = verifyToken(token)
    
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const bookingId = searchParams.get('bookingId')

    let payments
    if (bookingId) {
      payments = await db.payment.findMany({
        where: { bookingId },
        include: {
          booking: {
            select: {
              serviceName: true,
              customerName: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    } else {
      payments = await db.payment.findMany({
        include: {
          booking: {
            select: {
              serviceName: true,
              customerName: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    }

    return NextResponse.json(payments)
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const user = verifyToken(token)
    
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { bookingId, amount, method, notes } = await request.json()

    if (!bookingId || !amount || !method) {
      return NextResponse.json(
        { error: 'Booking ID, amount, and payment method are required' },
        { status: 400 }
      )
    }

    // Verify booking exists
    const booking = await db.booking.findUnique({
      where: { id: bookingId }
    })

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }

    const payment = await db.payment.create({
      data: {
        bookingId,
        amount: parseFloat(amount),
        method,
        notes,
        status: 'PENDING'
      },
      include: {
        booking: {
          select: {
            serviceName: true,
            customerName: true,
            status: true
          }
        }
      }
    })

    return NextResponse.json(payment)
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}