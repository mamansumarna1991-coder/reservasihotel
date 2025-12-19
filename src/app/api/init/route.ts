import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export async function POST() {
  try {
    // Check if users already exist
    const existingUsers = await db.user.count()
    
    if (existingUsers > 0) {
      return NextResponse.json({
        message: 'Demo users already exist',
        users: await db.user.findMany({
          select: {
            id: true,
            username: true,
            email: true,
            name: true,
            role: true
          }
        })
      })
    }

    // Create demo admin
    const admin = await db.user.create({
      data: {
        username: 'admin',
        email: 'admin@example.com',
        name: 'Admin User',
        password: await hashPassword('admin123'),
        role: 'ADMIN'
      }
    })

    // Create demo maker
    const maker = await db.user.create({
      data: {
        username: 'maker',
        email: 'maker@example.com',
        name: 'Maker User',
        password: await hashPassword('maker123'),
        role: 'MAKER'
      }
    })

    return NextResponse.json({
      message: 'Demo users created successfully',
      users: [
        {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          name: admin.name,
          role: admin.role
        },
        {
          id: maker.id,
          username: maker.username,
          email: maker.email,
          name: maker.name,
          role: maker.role
        }
      ]
    })
  } catch (error: any) {
    console.error('Init error:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Demo users already exist' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}