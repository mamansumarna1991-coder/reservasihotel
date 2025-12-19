import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get user ID from headers (set by middleware)
    const userId = request.headers.get('x-user-id')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get booking counts by status for this user
    const totalBookings = await db.booking.count({ where: { userId } })
    const pendingBookings = await db.booking.count({ where: { userId, status: 'PENDING' } })
    const approvedBookings = await db.booking.count({ where: { userId, status: 'APPROVED' } })
    const rejectedBookings = await db.booking.count({ where: { userId, status: 'REJECTED' } })
    const completedBookings = await db.booking.count({ where: { userId, status: 'COMPLETED' } })

    // Calculate total revenue from completed bookings with prices
    const completedBookingsWithPrice = await db.booking.findMany({
      where: { 
        userId, 
        status: 'COMPLETED',
        price: { not: null }
      },
      select: { price: true }
    })

    const totalRevenue = completedBookingsWithPrice.reduce((sum, booking) => sum + (booking.price || 0), 0)

    return NextResponse.json({
      totalBookings,
      pendingBookings,
      approvedBookings,
      rejectedBookings,
      completedBookings,
      totalRevenue
    })
  } catch (error) {
    console.error('Maker stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}