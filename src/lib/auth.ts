import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from './db'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export interface AuthUser {
  id: string
  username: string
  email: string
  name: string
  role: 'ADMIN' | 'MAKER'
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateToken(user: AuthUser): string {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export function verifyToken(token: string): AuthUser | null {
  try {
    console.log('JWT_SECRET:', JWT_SECRET)
    console.log('Token to verify:', token)
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser
    console.log('Decoded user:', decoded)
    return decoded
  } catch (error) {
    console.error('JWT verification error:', error)
    return null
  }
}

export async function createUser(username: string, email: string, name: string, password: string, role: 'ADMIN' | 'MAKER' = 'MAKER') {
  const hashedPassword = await hashPassword(password)
  return db.user.create({
    data: {
      username,
      email,
      name,
      password: hashedPassword,
      role
    }
  })
}

export async function authenticateUser(username: string, password: string): Promise<AuthUser | null> {
  const user = await db.user.findUnique({
    where: { username }
  })

  if (!user) return null

  const isValid = await verifyPassword(password, user.password)
  if (!isValid) return null

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role
  }
}