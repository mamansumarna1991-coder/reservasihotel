'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, ChevronLeft, ChevronRight, MapPin, Clock, User } from 'lucide-react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, parseISO } from 'date-fns'

interface Booking {
  id: string
  serviceName: string
  bookingDate: string
  bookingTime: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED'
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface BookingCalendarProps {
  bookings: Booking[]
  onBookingClick?: (booking: Booking) => void
}

export default function BookingCalendar({ bookings, onBookingClick }: BookingCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)

  const days = []
  let day = startDate

  while (day <= endDate) {
    days.push(day)
    day = addDays(day, 1)
  }

  const getBookingsForDate = (date: Date) => {
    return bookings.filter(booking => {
      const bookingDate = parseISO(booking.bookingDate)
      return isSameDay(bookingDate, date)
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'APPROVED': return 'bg-green-100 text-green-800 border-green-200'
      case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200'
      case 'COMPLETED': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Menunggu'
      case 'APPROVED': return 'Disetujui'
      case 'REJECTED': return 'Ditolak'
      case 'COMPLETED': return 'Selesai'
      default: return status
    }
  }

  const renderDay = (date: Date) => {
    const dayBookings = getBookingsForDate(date)
    const isCurrentMonth = isSameMonth(date, currentDate)
    const isSelected = selectedDate && isSameDay(date, selectedDate)
    const isToday = isSameDay(date, new Date())

    return (
      <div
        key={date.toString()}
        className={`
          min-h-[100px] p-2 border border-gray-200 cursor-pointer transition-colors
          ${!isCurrentMonth ? 'bg-gray-50 text-gray-400' : 'bg-white'}
          ${isSelected ? 'bg-blue-50 border-blue-300' : ''}
          ${isToday ? 'bg-blue-100 border-blue-400' : ''}
          hover:bg-gray-50
        `}
        onClick={() => setSelectedDate(date)}
      >
        <div className="text-sm font-medium mb-1">
          {format(date, 'd')}
        </div>
        <div className="space-y-1">
          {dayBookings.slice(0, 2).map((booking) => (
            <div
              key={booking.id}
              className="text-xs p-1 rounded truncate cursor-pointer hover:opacity-80"
              style={{
                backgroundColor: booking.status === 'APPROVED' ? '#dcfce7' :
                               booking.status === 'PENDING' ? '#fef3c7' :
                               booking.status === 'COMPLETED' ? '#dbeafe' :
                               booking.status === 'REJECTED' ? '#fee2e2' : '#f3f4f6'
              }}
              onClick={(e) => {
                e.stopPropagation()
                onBookingClick?.(booking)
              }}
            >
              <div className="font-medium truncate">{booking.bookingTime}</div>
              <div className="truncate">{booking.serviceName}</div>
            </div>
          ))}
          {dayBookings.length > 2 && (
            <div className="text-xs text-gray-500 font-medium">
              +{dayBookings.length - 2} lagi
            </div>
          )}
        </div>
      </div>
    )
  }

  const selectedDateBookings = selectedDate ? getBookingsForDate(selectedDate) : []

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Kalender Booking
              </CardTitle>
              <CardDescription>
                Lihat dan kelola jadwal booking Anda
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h3 className="text-lg font-semibold min-w-[150px] text-center">
                {format(currentDate, 'MMMM yyyy')}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-0 border border-gray-200">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => (
              <div key={day} className="p-2 text-center text-sm font-medium bg-gray-50 border-r border-gray-200 last:border-r-0">
                {day}
              </div>
            ))}
            {days.map((day) => renderDay(day))}
          </div>
        </CardContent>
      </Card>

      {selectedDateBookings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Booking untuk {format(selectedDate!, 'd MMMM yyyy')}
            </CardTitle>
            <CardDescription>
              {selectedDateBookings.length} booking pada tanggal ini
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedDateBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => onBookingClick?.(booking)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{booking.serviceName}</h4>
                        <Badge className={getStatusColor(booking.status)}>
                          {getStatusText(booking.status)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {booking.bookingTime}
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {booking.customerName}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {booking.address}
                        </div>
                      </div>
                      {booking.notes && (
                        <div className="mt-2 text-sm text-gray-600">
                          <strong>Catatan:</strong> {booking.notes}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}