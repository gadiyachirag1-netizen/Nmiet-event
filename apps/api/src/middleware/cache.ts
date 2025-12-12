import type { NextFunction, Request, Response } from 'express';
import { createHash } from 'node:crypto';

export function cacheControl(value: string) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', value);
    next();
  };
}

export function etagJson(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  const originalJson = res.json.bind(res);

  res.json = (body: unknown) => {
    const json = JSON.stringify(body);
    const etag = `"${createHash('sha1').update(json).digest('hex')}"`;

    res.setHeader('ETag', etag);
    res.setHeader('Vary', 'Accept-Encoding');

    if (req.headers['if-none-match'] === etag) {
      res.status(304);
      return res.end();
    }

    return originalJson(body);
  };

  next();
}
