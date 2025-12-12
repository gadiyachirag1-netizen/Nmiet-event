import type { RequestHandler } from 'express'

export const postEcho: RequestHandler = (req, res) => {
  res.json({ message: req.body.message })
}
