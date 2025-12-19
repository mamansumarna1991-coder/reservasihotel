import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify token and get user
    const user = verifyToken(token)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')
    const status = searchParams.get('status')

    const whereClause = {
      userId: user.id,
      ...(status && { status: status as any })
    }

    const bookings = await db.booking.findMany({
      where: whereClause,
      include: {
        service: {
          select: {
            name: true,
            description: true,
            price: true,
            duration: true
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
    console.error('Maker bookings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify token and get user
    const user = verifyToken(token)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { 
      serviceId, 
      serviceName, 
      bookingDate, 
      bookingTime, 
      customerName, 
      customerEmail, 
      customerPhone, 
      address, 
      price, 
      notes 
    } = await request.json()

    if (!serviceId || !serviceName || !bookingDate || !bookingTime || !customerName || !customerEmail || !customerPhone || !address) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const booking = await db.booking.create({
      data: {
        userId: user.id,
        serviceId,
        serviceName,
        bookingDate: new Date(bookingDate),
        bookingTime,
        customerName,
        customerEmail,
        customerPhone,
        address,
        price: price ? parseFloat(price) : null,
        notes,
        status: 'PENDING'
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
}

export async function PUT(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify token and get user
    const user = verifyToken(token)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id, tanggal, layanan, jumlah, catatan } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: 'Booking ID is required' },
        { status: 400 }
      )
    }

    // Check if booking belongs to this user and is still pending
    const existingBooking = await db.booking.findFirst({
      where: {
        id,
        userId: user.id,
        status: 'PENDING'
      }
    })

    if (!existingBooking) {
      return NextResponse.json(
        { error: 'Booking not found or cannot be edited' },
        { status: 404 }
      )
    }

    const updateData: any = {}
    if (tanggal) updateData.tanggal = new Date(tanggal)
    if (layanan) updateData.layanan = layanan
    if (jumlah) updateData.jumlah = parseInt(jumlah)
    if (catatan !== undefined) updateData.catatan = catatan

    const booking = await db.booking.update({
      where: { id },
      data: updateData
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
}

export async function DELETE(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify token and get user
    const user = verifyToken(token)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Booking ID is required' },
        { status: 400 }
      )
    }

    // Check if booking belongs to this user and is still pending
    const existingBooking = await db.booking.findFirst({
      where: {
        id,
        userId: user.id,
        status: 'PENDING'
      },
      include: {
        _count: {
          select: {
            payments: true,
            invoices: true
          }
        }
      }
    })

    if (!existingBooking) {
      return NextResponse.json(
        { error: 'Booking not found or cannot be deleted' },
        { status: 404 }
      )
    }

    // Check if booking has related records
    if (existingBooking._count.payments > 0 || existingBooking._count.invoices > 0) {
      return NextResponse.json(
        { error: 'Cannot delete booking with existing payments or invoices.' },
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
}