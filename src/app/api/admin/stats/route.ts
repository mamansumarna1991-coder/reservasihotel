import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get total bookings by status
    const totalBookings = await db.booking.count()
    const pendingBookings = await db.booking.count({ where: { status: 'PENDING' } })
    const approvedBookings = await db.booking.count({ where: { status: 'APPROVED' } })
    const rejectedBookings = await db.booking.count({ where: { status: 'REJECTED' } })
    const completedBookings = await db.booking.count({ where: { status: 'COMPLETED' } })
    
    // Get total users
    const totalUsers = await db.user.count()

    return NextResponse.json({
      totalBookings,
      pendingBookings,
      approvedBookings,
      rejectedBookings,
      completedBookings,
      totalUsers
    })
  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}