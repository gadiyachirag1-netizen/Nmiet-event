import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'

export const validateBody = <T>(schema: ZodType<T>): RequestHandler => {
  return (req, _res, next) => {
    const parsed = schema.parse(req.body)
    req.body = parsed
    next()
  }
}
