'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    
    if (token && userStr) {
      const user = JSON.parse(userStr)
      if (user.role === 'ADMIN') {
        router.push('/admin/dashboard')
      } else {
        router.push('/maker/dashboard')
      }
    } else {
      router.push('/login')
    }
  }, [router])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Booking System By Naradipa</h1>
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    </div>
  )
}