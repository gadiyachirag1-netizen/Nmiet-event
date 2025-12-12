import { Router } from 'express'
import { z } from 'zod'

import { postEcho } from '../controllers/echoController'
import { validateBody } from '../middleware/validate'

const bodySchema = z.object({
  message: z.string().min(1).max(500),
})

export const echoRouter = Router()

echoRouter.post('/', validateBody(bodySchema), postEcho)
