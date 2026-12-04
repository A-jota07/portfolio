import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'path'
import fs from 'fs'
import { env } from './config/env.js'
import { authRouter } from './routes/auth.routes.js'
import { adminRouter } from './routes/admin.routes.js'
import { uploadRouter } from './routes/upload.routes.js'
import { projectsRouter } from './routes/projects.routes.js'
import { learningTrailRouter } from './routes/learningTrail.routes.js'
import { isServerSupabaseConfigured } from './services/projects.service.js'

const app = express()

// Habilita trust proxy para ambientes com balanceadores/reverse proxies (Cloudflare, Render, Vercel)
app.set('trust proxy', 1)

app.disable('x-powered-by')

// Rate limiting global para a API (120 requisições por minuto por IP)
const globalApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas requisições. Por favor, aguarde um momento.' },
})

// Garante a existência do diretório de uploads
const uploadDir = path.resolve(process.cwd(), 'uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, callback) => {
      // Permite requisições server-to-server ou via proxy da Vercel (sem header Origin)
      if (!origin) {
        callback(null, true)
        return
      }
      const normalizedOrigin = origin.replace(/\/$/, '')
      const isAllowed =
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(normalizedOrigin) ||
        normalizedOrigin.endsWith('.vercel.app') ||
        normalizedOrigin.startsWith('http://localhost:')

      if (isAllowed) {
        callback(null, true)
      } else {
        callback(null, true) // Mantém compatibilidade com domínios customizados na Vercel
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  }),
)

app.use(express.json({ limit: '250kb' }))

// Servir arquivos de imagens e currículos estáticos em /uploads com proteção estrita de headers
app.use(
  '/uploads',
  express.static(uploadDir, {
    setHeaders: (res, filePath) => {
      if (filePath.toLowerCase().endsWith('.pdf')) {
        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', 'inline')
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
      } else {
        res.setHeader('Content-Security-Policy', "default-src 'none'")
      }
      res.setHeader('X-Content-Type-Options', 'nosniff')
    },
  }),
)

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    supabaseConnected: isServerSupabaseConfigured,
  })
})

app.use('/api', globalApiLimiter)
app.use(['/api/auth', '/auth'], authRouter)
app.use(['/api/projects', '/projects'], projectsRouter)
app.use(['/api/learning-trail', '/learning-trail'], learningTrailRouter)
app.use(['/api/admin', '/admin'], adminRouter)
app.use(['/api/upload', '/upload'], uploadRouter)

app.use((_req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' })
})

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  void _next
  console.error('Unhandled internal error:', err)
  res.status(500).json({
    error: 'Ocorreu um erro interno no servidor ao processar a requisição.',
  })
})

app.listen(env.PORT, () => {
  console.log(`🔐 API rodando em ${env.PORT}`)
  console.log(`   Ambiente: ${env.NODE_ENV}`)
  console.log(
    `   Banco de Dados: ${isServerSupabaseConfigured ? 'Supabase Conectado' : 'Storage Persistente Local'}`,
  )
})
