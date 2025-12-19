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

    let invoices
    if (bookingId) {
      invoices = await db.invoice.findMany({
        where: { bookingId },
        include: {
          booking: {
            select: {
              serviceName: true,
              customerName: true,
              customerEmail: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    } else {
      invoices = await db.invoice.findMany({
        include: {
          booking: {
            select: {
              serviceName: true,
              customerName: true,
              customerEmail: true,
              status: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    }

    return NextResponse.json(invoices)
  } catch (error) {
    console.error('Error fetching invoices:', error)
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

    const { bookingId, amount, dueDate } = await request.json()

    if (!bookingId || !amount || !dueDate) {
      return NextResponse.json(
        { error: 'Booking ID, amount, and due date are required' },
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

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    const invoice = await db.invoice.create({
      data: {
        invoiceNumber,
        bookingId,
        amount: parseFloat(amount),
        dueDate: new Date(dueDate),
        status: 'DRAFT'
      },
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

    return NextResponse.json(invoice)
  } catch (error) {
    console.error('Error creating invoice:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}