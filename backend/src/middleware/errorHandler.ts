import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'

import { HttpError } from '../utils/httpErrors'
import { logger } from './requestLogger'

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        issues: err.issues,
      },
    })
  }

  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      error: {
        code: 'HTTP_ERROR',
        message: err.message,
      },
    })
  }

  logger.error({ err }, 'Unhandled error')

  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Unexpected error',
    },
  })
}
