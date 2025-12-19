import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // API routes should not be processed by middleware
  if (pathname.startsWith('/api/')) {
    return NextResponse.next()
  }
  
  // Public routes
  const publicRoutes = ['/login', '/', '/api/auth/login', '/api/auth/register', '/api/init']
  
  // Check if path is public
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Get token from cookies
  const token = request.cookies.get('token')?.value

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // For now, just check if token exists
  // API routes will handle proper verification
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/maker/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}