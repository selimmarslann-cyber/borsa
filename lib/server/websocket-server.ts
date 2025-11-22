// Standalone WebSocket Server Initialization
// Initialize WebSocket server for real-time market data

import { createServer } from 'http'
import { wsManager } from './websocket'

/**
 * Initialize WebSocket server
 * Can be called from Next.js custom server or standalone script
 */
export function initWebSocketServer(port: number = 3001): void {
  // Create HTTP server for WebSocket upgrade
  const server = createServer()

  // Initialize WebSocket server
  wsManager.init(server)

  // Start HTTP server (needed for WebSocket upgrade)
  server.listen(port, () => {
    console.log(`📡 WebSocket server listening on ws://localhost:${port}/ws`)
  })

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('Shutting down WebSocket server...')
    wsManager.close()
    server.close(() => {
      console.log('WebSocket server closed')
      process.exit(0)
    })
  })
}

// Auto-start if run directly (for standalone server)
if (require.main === module) {
  const port = parseInt(process.env.WS_PORT || '3001', 10)
  initWebSocketServer(port)
}

