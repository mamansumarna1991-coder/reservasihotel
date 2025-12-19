import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth } from '@/lib/auth-middleware'

export async function GET(request: NextRequest) {
  return withAuth(async (req: NextRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const limit = parseInt(searchParams.get('limit') || '10')
      const offset = parseInt(searchParams.get('offset') || '0')
      const status = searchParams.get('status')
      const whereClause = status ? { status: status as any } : {}
      
      const bookings = await db.booking.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit,
        skip: offset
      })
      
      const total = await db.booking.count({ where: whereClause })
      
      return NextResponse.json({
        bookings,
        total,
        limit,
        offset
      })
    } catch (error) {
      console.error('Bookings error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

export async function POST(request: NextRequest) {
  return withAuth(async (req: NextRequest) => {
    try {
      const { userId, tanggal, layanan, jumlah, catatan } = await request.json()
      
      if (!userId || !tanggal || !layanan || !jumlah) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        )
      }
      
      const booking = await db.booking.create({
        data: {
          userId,
          tanggal: new Date(tanggal),
          layanan,
          jumlah: parseInt(jumlah),
          catatan,
          status: 'PENDING'
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          }
        }
      })
      
      return NextResponse.json({
        message: 'Booking created successfully',
        booking
      })
    } catch (error) {
      console.error('Create booking error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

export async function PUT(request: NextRequest) {
  return withAuth(async (req: NextRequest) => {
    try {
      const { id, status } = await request.json()
      
      if (!id || !status) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        )
      }
      
      const booking = await db.booking.update({
        where: { id },
        data: { status }
      })
      
      return NextResponse.json({
        message: 'Booking updated successfully',
        booking
      })
    } catch (error) {
      console.error('Update booking error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

export async function DELETE(request: NextRequest) {
  return withAuth(async (req: NextRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const id = searchParams.get('id')
      
      if (!id) {
        return NextResponse.json(
          { error: 'Booking ID is required' },
          { status: 400 }
        )
      }
      
      await db.booking.delete({
        where: { id }
      })
      
      return NextResponse.json({
        message: 'Booking deleted successfully'
      })
    } catch (error) {
      console.error('Delete booking error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}