import type { Server } from 'node:http'

import { createApp } from './app'
import { env } from './config/env'
import { logger } from './middleware/requestLogger'

export const startServer = (): Server => {
  const app = createApp()

  return app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'Server listening')
  })
}
