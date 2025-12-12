import { Router } from 'express'

import { listUsers } from '../controllers/usersController'
import { asyncHandler } from '../utils/asyncHandler'

export const usersRouter = Router()

usersRouter.get('/', asyncHandler(listUsers))
