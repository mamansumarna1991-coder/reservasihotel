'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, Printer, FileText, Calendar, DollarSign, User, Mail, Phone, MapPin, Clock, Settings, LogOut, Menu, X, List, DollarSign as DollarSignIcon, Plus } from 'lucide-react'
import Link from 'next/link'

interface Invoice {
  id: string
  invoiceNumber: string
  bookingId: string
  amount: number
  dueDate: string
  status: string
  createdAt: string
  updatedAt: string
  booking: {
    serviceName: string
    customerName: string
    customerEmail: string
    customerPhone: string
    address: string
    bookingDate: string
    bookingTime: string
    notes?: string
    status: string
  }
}

export default function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchInvoice()
  }, [params.id])

  const fetchInvoice = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/invoices?bookingId=${params.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const invoices = await response.json()
        const currentInvoice = invoices.find((inv: Invoice) => inv.id === params.id)
        if (currentInvoice) {
          setInvoice(currentInvoice)
        } else {
          // Fallback: try to get invoice by ID directly
          const allInvoicesResponse = await fetch('/api/invoices', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
          if (allInvoicesResponse.ok) {
            const allInvoices = await allInvoicesResponse.json()
            const foundInvoice = allInvoices.find((inv: Invoice) => inv.id === params.id)
            setInvoice(foundInvoice || null)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching invoice:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    if (!invoice) return

    const invoiceContent = `
INVOICE #${invoice.invoiceNumber}

BILL TO:
${invoice.booking.customerName}
${invoice.booking.customerEmail}
${invoice.booking.customerPhone}
${invoice.booking.address}

SERVICE DETAILS:
Service: ${invoice.booking.serviceName}
Date: ${new Date(invoice.booking.bookingDate).toLocaleDateString()}
Time: ${invoice.booking.bookingTime}
Duration: ${calculateDuration(invoice.booking.bookingTime)} hours

INVOICE DETAILS:
Invoice Number: ${invoice.invoiceNumber}
Issue Date: ${new Date(invoice.createdAt).toLocaleDateString()}
Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}
Status: ${invoice.status}
Amount: Rp ${invoice.amount.toLocaleString()}

${invoice.booking.notes ? `NOTES: ${invoice.booking.notes}` : ''}

Thank you for your business!
    `.trim()

    const blob = new Blob([invoiceContent], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-${invoice.invoiceNumber}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const calculateDuration = (bookingTime: string) => {
    // Simple duration calculation - you can enhance this based on service duration
    return '2' // Default 2 hours
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return <Badge variant="secondary">Draft</Badge>
      case 'SENT':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Sent</Badge>
      case 'PAID':
        return <Badge variant="default" className="bg-green-100 text-green-800">Paid</Badge>
      case 'OVERDUE':
        return <Badge variant="destructive">Overdue</Badge>
      case 'CANCELLED':
        return <Badge variant="outline">Cancelled</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading invoice...</p>
        </div>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-screen">
          <Card className="w-96">
            <CardHeader className="text-center">
              <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <CardTitle>Invoice Not Found</CardTitle>
              <CardDescription>
                The invoice you're looking for doesn't exist or you don't have permission to view it.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/maker/invoices">
                <Button>Back to Invoices</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="min-h-screen bg-gray-50">
        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 no-print`}>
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
                <Button variant="ghost" className="w-full justify-start">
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
                  <DollarSignIcon className="mr-2 h-4 w-4" />
                  Payments
                </Button>
              </Link>
              <Link href="/maker/invoices">
                <Button variant="ghost" className="w-full justify-start bg-gray-100">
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
          <header className="bg-white shadow-sm border-b no-print">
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
                <h1 className="text-2xl font-semibold text-gray-900">Invoice Details</h1>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrint}
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Print
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          </header>

          {/* Invoice Content */}
          <main className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
              {/* Printable Invoice */}
              <div className="print-area bg-white rounded-lg shadow-lg p-8">
                {/* Invoice Header */}
                <div className="border-b-2 border-gray-800 pb-6 mb-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">INVOICE</h1>
                      <p className="text-lg text-gray-600 mt-1">#{invoice.invoiceNumber}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Status:</div>
                      <div className="mt-1">{getStatusBadge(invoice.status)}</div>
                    </div>
                  </div>
                </div>

                {/* Bill To Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">BILL TO:</h2>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">{invoice.booking.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-500" />
                        <span>{invoice.booking.customerEmail}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span>{invoice.booking.customerPhone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span>{invoice.booking.address}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">INVOICE DETAILS:</h2>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Issue Date:</span>
                        <span>{new Date(invoice.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Due Date:</span>
                        <span>{new Date(invoice.dueDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Service Details */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">SERVICE DETAILS:</h2>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Service:</div>
                        <div className="font-medium">{invoice.booking.serviceName}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Date:</div>
                        <div className="font-medium">{new Date(invoice.booking.bookingDate).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Time:</div>
                        <div className="font-medium">{invoice.booking.bookingTime}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Duration:</div>
                        <div className="font-medium">{calculateDuration(invoice.booking.bookingTime)} hours</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {invoice.booking.notes && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">NOTES:</h2>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <p>{invoice.booking.notes}</p>
                    </div>
                  </div>
                )}

                {/* Amount */}
                <div className="border-t-2 border-gray-800 pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">TOTAL AMOUNT:</div>
                    </div>
                    <div className="text-3xl font-bold text-green-600">
                      Rp {invoice.amount.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t text-center text-sm text-gray-600">
                  <p>Thank you for your business!</p>
                  <p className="mt-2">This is a computer-generated invoice and requires no signature.</p>
                </div>
              </div>

              {/* Action Buttons (Non-printable) */}
              <div className="mt-6 flex justify-center gap-4 no-print">
                <Link href="/maker/invoices">
                  <Button variant="outline">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Invoices
                  </Button>
                </Link>
                <Button onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print Invoice
                </Button>
                <Button variant="outline" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}