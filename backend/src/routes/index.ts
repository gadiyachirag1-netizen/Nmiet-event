import { Router } from 'express'

import { echoRouter } from './echo'
import { healthRouter } from './health'
import { usersRouter } from './users'

export const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/echo', echoRouter)
apiRouter.use('/users', usersRouter)
