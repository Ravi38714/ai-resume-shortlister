import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { compress } from 'hono/compress'
import { serve } from '@hono/node-server'
import analyzeRouter from './routes/analyze'
import { getConfig } from './utils/config'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'https://ai-resume-shortlister.vercel.app'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))
app.use('*', compress())

// Health check endpoint
app.get('/health', (c) => {
  return c.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
})

// Root endpoint
app.get('/', (c) => {
  return c.json({ 
    message: 'AI Resume Shortlister API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      analyze: '/analyze'
    }
  })
})

// Routes
app.route('/analyze', analyzeRouter)

// Error handling
app.onError((err, c) => {
  console.error('Application error:', err)
  return c.json({ 
    error: 'Internal server error',
    message: err.message,
    timestamp: new Date().toISOString()
  }, 500)
})

// 404 handler
app.notFound((c) => {
  return c.json({ 
    error: 'Not found',
    message: 'The requested endpoint does not exist',
    timestamp: new Date().toISOString()
  }, 404)
})

const config = getConfig()
const port = config.server.port

console.log(`🚀 Starting AI Resume Shortlister API on port ${port}`)
console.log(`📊 Environment: ${config.server.nodeEnv}`)
console.log(`🔗 Health check: http://localhost:${port}/health`)

export default {
  port,
  fetch: app.fetch,
}

// Start the server
serve({
  fetch: app.fetch,
  port: port,
})

console.log(`✅ Server running on http://localhost:${port}`)



