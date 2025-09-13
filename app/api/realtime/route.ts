import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  if (!token) {
    return new Response('Unauthorized', { status: 401 })
  }

  const payload = verifyToken(token)
  if (!payload) {
    return new Response('Invalid token', { status: 401 })
  }

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder()
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`))
      
      const interval = setInterval(async () => {
        try {
          const messages = await prisma.message.findMany({
            where: {
              OR: [
                { senderId: payload.userId },
                { receiverId: payload.userId }
              ]
            },
            orderBy: { timestamp: 'desc' },
            take: 1
          })

          if (messages.length > 0) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'message', message: messages[0] })}\n\n`))
          }
        } catch (error) {
          console.error('SSE error:', error)
        }
      }, 3000)

      request.signal.addEventListener('abort', () => {
        clearInterval(interval)
        controller.close()
      })
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    }
  })
}