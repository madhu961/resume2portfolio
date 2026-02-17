import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getCollection } from './db'
import { v4 as uuidv4 } from 'uuid'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_me'
const JWT_EXPIRES_IN = '7d'

export async function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

export async function createUser({ email, password, name, googleSub = null }) {
  const users = await getCollection('users')
  
  // Check if user exists
  const existing = await users.findOne({ 
    $or: [
      { email: email?.toLowerCase() },
      ...(googleSub ? [{ google_sub: googleSub }] : [])
    ]
  })
  
  if (existing) {
    throw new Error('User already exists')
  }
  
  const user = {
    id: uuidv4(),
    email: email?.toLowerCase(),
    password_hash: password ? await hashPassword(password) : null,
    google_sub: googleSub,
    name: name || email?.split('@')[0] || 'User',
    created_at: new Date(),
    updated_at: new Date()
  }
  
  await users.insertOne(user)
  
  return { id: user.id, email: user.email, name: user.name }
}

export async function authenticateUser(email, password) {
  const users = await getCollection('users')
  const user = await users.findOne({ email: email?.toLowerCase() })
  
  if (!user || !user.password_hash) {
    throw new Error('Invalid credentials')
  }
  
  const isValid = await verifyPassword(password, user.password_hash)
  if (!isValid) {
    throw new Error('Invalid credentials')
  }
  
  return { id: user.id, email: user.email, name: user.name }
}

export async function getUserById(userId) {
  const users = await getCollection('users')
  const user = await users.findOne({ id: userId })
  
  if (!user) return null
  
  return { id: user.id, email: user.email, name: user.name }
}

export async function getUserFromRequest(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  
  const token = authHeader.slice(7)
  const decoded = verifyToken(token)
  if (!decoded?.userId) return null
  
  return getUserById(decoded.userId)
}
