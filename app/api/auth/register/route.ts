import { NextRequest, NextResponse } from 'next/server'
import { createUser, generateToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { email, password, publicKey } = await request.json()

    const user = await createUser(email, password, publicKey)
    const token = generateToken(user.id)
    
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        publicKey: user.publicKey
      }
    })

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60
    })

    return response
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}