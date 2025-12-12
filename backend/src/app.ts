import cors from 'cors'
import express from 'express'

import { env } from './config/env'
import { errorHandler } from './middleware/errorHandler'
import { notFound } from './middleware/notFound'
import { requestLogger } from './middleware/requestLogger'
import { apiRouter } from './routes'

export const createApp = () => {
  const app = express()

  app.use(requestLogger)
  app.use(express.json())

  if (env.CORS_ORIGIN) {
    app.use(
      cors({
        origin: env.CORS_ORIGIN,
      }),
    )
  }

  app.get('/', (_req, res) => {
    res.json({
      name: 'nmiet-event-backend',
      status: 'ok',
    })
  })

  app.use('/api', apiRouter)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
