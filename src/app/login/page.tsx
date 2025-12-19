'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    console.log('=== LOGIN DEBUG ===')
    console.log('Username:', username)
    console.log('Password:', password ? '***' : '')
    console.log('Form submitted')

    try {
      console.log('Making API call...')
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      console.log('Response received')
      console.log('Status:', response.status, response.statusText)
      console.log('Headers:', Object.fromEntries(response.headers.entries()))

      const data = await response.json()
      console.log('Response data:', data)

      if (!response.ok) {
        console.log('Login failed with error:', data.error)
        throw new Error(data.error || 'Login failed')
      }

      console.log('Login successful, storing data...')
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      
      // Also set cookie for middleware
      document.cookie = `token=${data.token}; path=/; max-age=604800; SameSite=strict`
      
      console.log('Data stored in localStorage and cookies')
      console.log('User role:', data.user.role)

      if (data.user.role === 'ADMIN') {
        console.log('Redirecting to admin dashboard')
        window.location.href = '/admin/dashboard'
      } else {
        console.log('Redirecting to maker dashboard')
        window.location.href = '/maker/dashboard'
      }
    } catch (err: any) {
      console.error('=== LOGIN ERROR ===')
      console.error('Error object:', err)
      console.error('Error message:', err.message)
      console.error('Error stack:', err.stack)
      setError(err.message)
    } finally {
      console.log('Setting loading to false')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Booking System
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your account
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your credentials to access the booking system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    console.log('Username input changed:', e.target.value)
                    setUsername(e.target.value)
                  }}
                  required
                  placeholder="Enter your username"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    console.log('Password input changed:', e.target.value ? '***' : '')
                    setPassword(e.target.value)
                  }}
                  required
                  placeholder="Enter your password"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Demo Accounts:</p>
              <p className="text-xs text-gray-500">Admin: admin / admin123</p>
              <p className="text-xs text-gray-500">Maker: maker / maker123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}