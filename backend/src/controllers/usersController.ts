import type { RequestHandler } from 'express'

import { env } from '../config/env'
import { getPrisma } from '../db/prisma'
import { HttpError } from '../utils/httpErrors'

export const listUsers: RequestHandler = async (_req, res) => {
  if (!env.DATABASE_URL) {
    throw new HttpError(
      503,
      'DATABASE_URL is not configured. Set backend/.env before using database-backed routes.',
    )
  }

  const prisma = getPrisma()

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  res.json({ users })
}
