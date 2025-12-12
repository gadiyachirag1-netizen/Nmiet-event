import { Router } from 'express';

import { cacheControl } from '../middleware/cache.js';
import { prisma } from '../prisma.js';

export const categoriesRouter = Router();

categoriesRouter.get(
  '/',
  cacheControl('public, max-age=300, stale-while-revalidate=600'),
  async (_req, res, next) => {
    try {
      const categories = await prisma.category.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { products: true }
          }
        }
      });

      return res.json({
        data: categories.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          description: c.description,
          productCount: c._count.products
        }))
      });
    } catch (err) {
      next(err);
    }
  }
);
