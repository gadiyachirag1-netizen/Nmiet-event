import pino from 'pino'
import pinoHttp from 'pino-http'

import { env } from '../config/env'

export const logger = pino({
  level: env.LOG_LEVEL ?? (env.NODE_ENV === 'production' ? 'info' : 'debug'),
})

export const requestLogger = pinoHttp({
  logger,
  customSuccessMessage: (req) => `${req.method} ${req.url}`,
  customErrorMessage: (req) => `${req.method} ${req.url} failed`,
})
