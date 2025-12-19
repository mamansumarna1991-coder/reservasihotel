'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Calendar, 
  DollarSign, 
  FileText, 
  Download,
  Filter
} from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  totalBookings: number
  pendingBookings: number
  approvedBookings: number
  rejectedBookings: number
  completedBookings: number
  totalRevenue: number
  monthlyRevenue: number[]
  bookingGrowth: number
  topServices: Array<{
    name: string
    count: number
    revenue: number
  }>
  recentActivity: Array<{
    id: string
    type: string
    description: string
    timestamp: string
    user?: string
  }>
}

export default function ReportsPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    pendingBookings: 0,
    approvedBookings: 0,
    rejectedBookings: 0,
    completedBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: [],
    bookingGrowth: 0,
    topServices: [],
    recentActivity: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dateRange, setDateRange] = useState('30d')
  const router = useRouter()

  useEffect(() => {
    fetchReportsData()
  }, [dateRange])

  const fetchReportsData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      
      const response = await fetch(`/api/admin/reports?range=${dateRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch reports data')
      }

      const data = await response.json()
      setStats(data)
    } catch (err: any) {
      console.error('Error fetching reports:', err)
      setError('Failed to load reports data')
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (format: 'csv' | 'pdf' | 'excel') => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/admin/reports/export?format=${format}&range=${dateRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to export report')
      }

      // Download file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `booking-report-${dateRange}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err: any) {
      console.error('Error exporting report:', err)
      setError('Failed to export report')
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(amount)
  }

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return 'text-green-600'
    if (growth < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'booking_created':
        return <Calendar className="h-4 w-4" />
      case 'booking_approved':
        return <FileText className="h-4 w-4" />
      case 'payment_received':
        return <DollarSign className="h-4 w-4" />
      default:
        return <Users className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading reports...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Error: {error}</p>
          <Button onClick={() => fetchReportsData()} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/admin/dashboard">
                <Button variant="ghost" size="sm">
                  <BarChart className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
            <div></div>
          </div>
        </div>
      </header>

      {/* Reports Content */}
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Date Range Filter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Report Period
              </CardTitle>
              <CardDescription>
                Select the time period for the report
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant={dateRange === '7d' ? 'default' : 'outline'}
                  onClick={() => setDateRange('7d')}
                  size="sm"
                >
                  Last 7 Days
                </Button>
                <Button
                  variant={dateRange === '30d' ? 'default' : 'outline'}
                  onClick={() => setDateRange('30d')}
                  size="sm"
                >
                  Last 30 Days
                </Button>
                <Button
                  variant={dateRange === '90d' ? 'default' : 'outline'}
                  onClick={() => setDateRange('90d')}
                  size="sm"
                >
                  Last 90 Days
                </Button>
                <Button
                  variant={dateRange === '1y' ? 'default' : 'outline'}
                  onClick={() => setDateRange('1y')}
                  size="sm"
                >
                  Last Year
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export Reports
              </CardTitle>
              <CardDescription>
                Download reports in different formats
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  onClick={() => exportReport('csv')}
                  variant="outline"
                  size="sm"
                >
                  Export as CSV
                </Button>
                <Button
                  onClick={() => exportReport('excel')}
                  variant="outline"
                  size="sm"
                >
                  Export as Excel
                </Button>
                <Button
                  onClick={() => exportReport('pdf')}
                  variant="outline"
                  size="sm"
                >
                  Export as PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Main Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Overview Stats */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>
                  Key performance indicators for selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{stats.totalBookings}</div>
                    <p className="text-sm text-gray-600">Total Bookings</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.pendingBookings}</div>
                    <p className="text-sm text-gray-600">Pending</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.approvedBookings}</div>
                    <p className="text-sm text-gray-600">Approved</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">{stats.rejectedBookings}</div>
                    <p className="text-sm text-gray-600">Rejected</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{stats.completedBookings}</div>
                    <p className="text-sm text-gray-600">Completed</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getGrowthColor(stats.bookingGrowth)}`}>
                      {stats.bookingGrowth > 0 ? '+' : ''}{stats.bookingGrowth}%
                    </div>
                    <p className="text-sm text-gray-600">Booking Growth</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{formatCurrency(stats.monthlyRevenue.reduce((sum, rev) => sum + rev, 0) / stats.monthlyRevenue.length)}</div>
                    <p className="text-sm text-gray-600">Avg Monthly Revenue</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Revenue Trend
                </CardTitle>
                <CardDescription>
                  Monthly revenue for the selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  <BarChart className="h-16 w-16" />
                  <p className="mt-2">Revenue chart will be displayed here</p>
                </div>
              </CardContent>
            </Card>

            {/* Top Services */}
            <Card>
              <CardHeader>
                <CardTitle>Top Services</CardTitle>
                <CardDescription>
                  Most booked services in the selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.topServices.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No services data available</p>
                  ) : (
                    stats.topServices.map((service, index) => (
                      <div key={service.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{service.name}</div>
                          <div className="text-sm text-gray-600">{service.count} bookings</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{formatCurrency(service.revenue)}</div>
                          <div className="text-sm text-gray-500">Revenue</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Latest system activities and updates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {stats.recentActivity.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No recent activity</p>
                  ) : (
                    stats.recentActivity.map((activity, index) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="mt-1">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{activity.description}</div>
                          <div className="text-sm text-gray-600">
                            {activity.user && `By ${activity.user}`} • {new Date(activity.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}