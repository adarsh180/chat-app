const WebSocket = require('ws')
const http = require('http')

const server = http.createServer()
const wss = new WebSocket.Server({ server })

const clients = new Map()

wss.on('connection', (ws) => {
  console.log('Client connected')

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString())
      
      if (message.type === 'auth') {
        clients.set(message.userId, ws)
        console.log(`User ${message.userId} authenticated`)
      } else if (message.type === 'message') {
        // Broadcast to all connected clients
        clients.forEach((client, userId) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
              type: 'message',
              message: {
                id: Date.now().toString(),
                senderId: Array.from(clients.entries()).find(([id, client]) => client === ws)?.[0],
                content: message.content,
                nonce: message.nonce,
                timestamp: new Date(),
                delivered: true,
                read: false
              }
            }))
          }
        })
      }
    } catch (error) {
      console.error('Error processing message:', error)
    }
  })

  ws.on('close', () => {
    // Remove client from map
    for (const [userId, client] of clients.entries()) {
      if (client === ws) {
        clients.delete(userId)
        console.log(`User ${userId} disconnected`)
        break
      }
    }
  })
})

server.listen(3001, () => {
  console.log('WebSocket server running on port 3001')
})