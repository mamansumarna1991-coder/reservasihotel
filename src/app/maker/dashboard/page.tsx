'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Plus, Clock, CheckCircle, XCircle, LogOut, Menu, X, List, DollarSign, FileText } from 'lucide-react'
import Link from 'next/link'
import BookingCalendar from '@/components/booking-calendar'

interface DashboardStats {
  totalBookings: number
  pendingBookings: number
  approvedBookings: number
  rejectedBookings: number
  completedBookings: number
  totalRevenue: number
}

interface Booking {
  id: string
  serviceName: string
  bookingDate: string
  bookingTime: string
  status: string
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  notes?: string
  price?: number
  createdAt: string
  updatedAt: string
}

export default function MakerDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    pendingBookings: 0,
    approvedBookings: 0,
    rejectedBookings: 0,
    completedBookings: 0,
    totalRevenue: 0
  })
  const [recentBookings, setRecentBookings] = useState<Booking[]>([])
  const [allBookings, setAllBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      const [statsResponse, bookingsResponse, allBookingsResponse] = await Promise.all([
        fetch('/api/maker/stats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        fetch('/api/maker/bookings?limit=5', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        fetch('/api/maker/bookings', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      ])

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json()
        setRecentBookings(bookingsData.bookings || [])
      }

      if (allBookingsResponse.ok) {
        const allBookingsData = await allBookingsResponse.json()
        setAllBookings(allBookingsData.bookings || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Menunggu</Badge>
      case 'APPROVED':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Disetujui</Badge>
      case 'REJECTED':
        return <Badge variant="destructive">Ditolak</Badge>
      case 'COMPLETED':
        return <Badge variant="default">Selesai</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const handleBookingClick = (booking: Booking) => {
    // Navigate to booking details or open modal
    router.push(`/maker/bookings/${booking.id}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Maker Panel</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <nav className="mt-8">
          <div className="px-4 space-y-2">
            <Link href="/maker/dashboard">
              <Button variant="ghost" className="w-full justify-start bg-gray-100">
                <Calendar className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            <Link href="/maker/bookings">
              <Button variant="ghost" className="w-full justify-start">
                <List className="mr-2 h-4 w-4" />
                My Bookings
              </Button>
            </Link>
            <Link href="/maker/payments">
              <Button variant="ghost" className="w-full justify-start">
                <DollarSign className="mr-2 h-4 w-4" />
                Payments
              </Button>
            </Link>
            <Link href="/maker/invoices">
              <Button variant="ghost" className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" />
                Invoices
              </Button>
            </Link>
            <Link href="/maker/bookings/new">
              <Button className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" />
                New Booking
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-red-600 hover:text-red-700"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-semibold text-gray-900">Maker Dashboard</h1>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleLogout}
                className="hidden lg:flex"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {/* Quick Actions */}
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/maker/bookings/new" className="flex-1">
                <Button className="w-full h-16 text-lg">
                  <Plus className="mr-2 h-5 w-5" />
                  New Booking
                </Button>
              </Link>
              <Link href="/maker/bookings" className="flex-1">
                <Button variant="outline" className="w-full h-16 text-lg">
                  <List className="mr-2 h-5 w-5" />
                  All Bookings
                </Button>
              </Link>
              <Link href="/maker/payments" className="flex-1">
                <Button variant="outline" className="w-full h-16 text-lg">
                  <DollarSign className="mr-2 h-5 w-5" />
                  Payments
                </Button>
              </Link>
              <Link href="/maker/invoices" className="flex-1">
                <Button variant="outline" className="w-full h-16 text-lg">
                  <FileText className="mr-2 h-5 w-5" />
                  Invoices
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBookings}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingBookings}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.approvedBookings}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.completedBookings}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Rp {stats.totalRevenue?.toLocaleString() || 0}</div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs Content */}
          <Tabs defaultValue="calendar" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="calendar">Calendar View</TabsTrigger>
              <TabsTrigger value="recent">Recent Bookings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="calendar" className="space-y-6">
              <BookingCalendar 
                bookings={allBookings} 
                onBookingClick={handleBookingClick}
              />
            </TabsContent>
            
            <TabsContent value="recent" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
                  <CardDescription>Your latest booking submissions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentBookings.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500 mb-4">No bookings found</p>
                        <Link href="/maker/bookings/new">
                          <Button>Create Your First Booking</Button>
                        </Link>
                      </div>
                    ) : (
                      recentBookings.map((booking) => (
                        <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium mb-1">{booking.serviceName}</div>
                            <div className="text-sm text-gray-600">
                              {booking.customerName} - {new Date(booking.bookingDate).toLocaleDateString()} at {booking.bookingTime}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.address}
                            </div>
                            {booking.price && (
                              <div className="text-sm font-medium text-green-600">
                                Rp {booking.price.toLocaleString()}
                              </div>
                            )}
                            <div className="text-sm text-gray-500">
                              Created: {new Date(booking.createdAt).toLocaleDateString()}
                            </div>
                            {booking.notes && (
                              <div className="text-sm text-gray-500 mt-1">
                                Note: {booking.notes}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(booking.status)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {recentBookings.length > 0 && (
                    <div className="mt-4 text-center">
                      <Link href="/maker/bookings">
                        <Button variant="outline">View All Bookings</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}