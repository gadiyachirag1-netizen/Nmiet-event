import { ReviewStatus, type Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';

import { cacheControl } from '../middleware/cache.js';
import { HttpError } from '../middleware/error.js';
import { prisma } from '../prisma.js';
import { getPagination } from '../utils/pagination.js';

export const productsRouter = Router();

const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
  category: z.string().trim().min(1).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  size: z.string().trim().min(1).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  q: z.string().trim().min(1).optional(),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'rating_desc', 'relevance'])
    .optional()
});

const reviewBodySchema = z.object({
  authorName: z.string().trim().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(20).max(2000)
});

function moderateReview(input: { rating: number; body: string }) {
  const text = input.body.toLowerCase();

  const rejectTerms = ['buy now', 'free money', 'crypto', 'click here'];
  if (/(https?:\/\/|www\.)/.test(text) || rejectTerms.some((t) => text.includes(t))) {
    return ReviewStatus.REJECTED;
  }

  if (input.rating <= 2 || input.body.length < 40) {
    return ReviewStatus.PENDING;
  }

  return ReviewStatus.APPROVED;
}

async function getRatingsMap(productIds: string[]) {
  if (productIds.length === 0) return new Map<string, { average: number; count: number }>();

  const grouped = await prisma.review.groupBy({
    by: ['productId'],
    where: {
      productId: { in: productIds },
      status: ReviewStatus.APPROVED
    },
    _avg: { rating: true },
    _count: { rating: true }
  });

  return new Map(
    grouped.map((g) => [
      g.productId,
      {
        average: g._avg.rating ?? 0,
        count: g._count.rating
      }
    ])
  );
}

productsRouter.get(
  '/',
  cacheControl('public, max-age=60, stale-while-revalidate=300'),
  async (req, res, next) => {
    try {
      const query = listQuerySchema.parse(req.query);
      const { page, pageSize, skip, take } = getPagination(query.page, query.pageSize);

      const where: Prisma.ProductWhereInput = {};

      if (query.minPrice != null || query.maxPrice != null) {
        where.priceCents = {
          gte: query.minPrice ?? undefined,
          lte: query.maxPrice ?? undefined
        };
      }

      if (query.size) {
        where.inventory = {
          some: {
            size: query.size,
            quantity: { gt: 0 }
          }
        };
      }

      if (query.q) {
        where.OR = [
          { name: { contains: query.q } },
          { description: { contains: query.q } }
        ];
      }

      if (query.category) {
        const category = await prisma.category.findUnique({ where: { slug: query.category } });
        if (!category) {
          return res.json({
            data: [],
            meta: {
              page,
              pageSize,
              total: 0,
              totalPages: 0,
              applied: query,
              filterOptions: await getFilterOptions()
            }
          });
        }
        where.categoryId = category.id;
      }

      let allowedIdsByRating: string[] | undefined;
      if (query.minRating != null) {
        const groups = await prisma.review.groupBy({
          by: ['productId'],
          where: { status: ReviewStatus.APPROVED },
          _avg: { rating: true },
          having: {
            rating: {
              _avg: {
                gte: query.minRating
              }
            }
          }
        });

        allowedIdsByRating = groups.map((g) => g.productId);
        if (allowedIdsByRating.length === 0) {
          return res.json({
            data: [],
            meta: {
              page,
              pageSize,
              total: 0,
              totalPages: 0,
              applied: query,
              filterOptions: await getFilterOptions()
            }
          });
        }
        where.id = { in: allowedIdsByRating };
      }

      const sort = query.sort ?? (query.q ? 'relevance' : 'newest');

      const filterOptions = await getFilterOptions();

      if (sort === 'rating_desc') {
        const ids = await prisma.product.findMany({ where, select: { id: true } });
        const allIds = ids.map((p) => p.id);

        const ratings = await getRatingsMap(allIds);
        const sorted = [...allIds].sort((a, b) => {
          const ra = ratings.get(a)?.average ?? 0;
          const rb = ratings.get(b)?.average ?? 0;
          if (rb !== ra) return rb - ra;
          return a.localeCompare(b);
        });

        const pagedIds = sorted.slice(skip, skip + take);
        const products = await prisma.product.findMany({
          where: { id: { in: pagedIds } },
          include: {
            category: true,
            images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            inventory: true
          }
        });

        const byId = new Map(products.map((p) => [p.id, p]));
        const ratingsForPage = await getRatingsMap(pagedIds);

        const data = pagedIds
          .map((id) => byId.get(id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
          .map((p) => {
            const r = ratingsForPage.get(p.id);
            return {
              id: p.id,
              slug: p.slug,
              name: p.name,
              description: p.description,
              priceCents: p.priceCents,
              currency: p.currency,
              category: {
                id: p.category.id,
                slug: p.category.slug,
                name: p.category.name
              },
              primaryImageUrl: p.images[0]?.url ?? null,
              sizes: Array.from(new Set(p.inventory.map((i) => i.size))).sort(),
              ratingAverage: r?.average ?? 0,
              ratingCount: r?.count ?? 0
            };
          });

        const total = sorted.length;
        const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

        return res.json({
          data,
          meta: {
            page,
            pageSize,
            total,
            totalPages,
            applied: query,
            sort,
            filterOptions
          }
        });
      }

      const orderBy: Prisma.ProductOrderByWithRelationInput[] = (() => {
        switch (sort) {
          case 'price_asc':
            return [{ priceCents: 'asc' }, { createdAt: 'desc' }];
          case 'price_desc':
            return [{ priceCents: 'desc' }, { createdAt: 'desc' }];
          case 'relevance':
            return [{ createdAt: 'desc' }];
          case 'newest':
          default:
            return [{ createdAt: 'desc' }];
        }
      })();

      const [total, products] = await Promise.all([
        prisma.product.count({ where }),
        prisma.product.findMany({
          where,
          orderBy,
          skip,
          take,
          include: {
            category: true,
            images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            inventory: true
          }
        })
      ]);

      const productIds = products.map((p) => p.id);
      const ratings = await getRatingsMap(productIds);

      const data = products.map((p) => {
        const r = ratings.get(p.id);
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          priceCents: p.priceCents,
          currency: p.currency,
          category: {
            id: p.category.id,
            slug: p.category.slug,
            name: p.category.name
          },
          primaryImageUrl: p.images[0]?.url ?? null,
          sizes: Array.from(new Set(p.inventory.map((i) => i.size))).sort(),
          ratingAverage: r?.average ?? 0,
          ratingCount: r?.count ?? 0
        };
      });

      const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

      return res.json({
        data,
        meta: {
          page,
          pageSize,
          total,
          totalPages,
          applied: query,
          sort,
          filterOptions
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

productsRouter.get(
  '/:slug',
  cacheControl('public, max-age=30, stale-while-revalidate=120'),
  async (req, res, next) => {
    try {
      const slug = z.string().trim().min(1).parse(req.params.slug);

      const product = await prisma.product.findUnique({
        where: { slug },
        include: {
          category: true,
          images: { orderBy: { sortOrder: 'asc' } },
          inventory: { orderBy: { size: 'asc' } },
          reviews: {
            where: { status: ReviewStatus.APPROVED },
            orderBy: { createdAt: 'desc' },
            take: 20
          }
        }
      });

      if (!product) throw new HttpError(404, 'Product not found');

      const ratingAgg = await prisma.review.aggregate({
        where: {
          productId: product.id,
          status: ReviewStatus.APPROVED
        },
        _avg: { rating: true },
        _count: { rating: true }
      });

      const related = await prisma.product.findMany({
        where: {
          categoryId: product.categoryId,
          id: { not: product.id }
        },
        orderBy: { createdAt: 'desc' },
        take: 4,
        include: {
          images: { orderBy: { sortOrder: 'asc' }, take: 1 }
        }
      });

      const relatedRatings = await getRatingsMap(related.map((p) => p.id));

      return res.json({
        data: {
          id: product.id,
          slug: product.slug,
          name: product.name,
          description: product.description,
          priceCents: product.priceCents,
          currency: product.currency,
          category: {
            id: product.category.id,
            slug: product.category.slug,
            name: product.category.name
          },
          images: product.images.map((img) => ({
            id: img.id,
            url: img.url,
            alt: img.alt,
            sortOrder: img.sortOrder
          })),
          inventory: product.inventory.map((inv) => ({
            size: inv.size,
            quantity: inv.quantity
          })),
          ratingAverage: ratingAgg._avg.rating ?? 0,
          ratingCount: ratingAgg._count.rating,
          reviews: product.reviews.map((r) => ({
            id: r.id,
            authorName: r.authorName,
            rating: r.rating,
            title: r.title,
            body: r.body,
            createdAt: r.createdAt
          })),
          related: related.map((p) => {
            const rr = relatedRatings.get(p.id);
            return {
              id: p.id,
              slug: p.slug,
              name: p.name,
              priceCents: p.priceCents,
              currency: p.currency,
              primaryImageUrl: p.images[0]?.url ?? null,
              ratingAverage: rr?.average ?? 0,
              ratingCount: rr?.count ?? 0
            };
          })
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

productsRouter.get(
  '/:slug/reviews',
  cacheControl('public, max-age=30, stale-while-revalidate=120'),
  async (req, res, next) => {
    try {
      const slug = z.string().trim().min(1).parse(req.params.slug);
      const query = z
        .object({
          page: z.coerce.number().int().positive().default(1),
          pageSize: z.coerce.number().int().min(1).max(50).default(10)
        })
        .parse(req.query);

      const product = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
      if (!product) throw new HttpError(404, 'Product not found');

      const { page, pageSize, skip, take } = getPagination(query.page, query.pageSize);

      const [total, reviews, ratingAgg] = await Promise.all([
        prisma.review.count({ where: { productId: product.id, status: ReviewStatus.APPROVED } }),
        prisma.review.findMany({
          where: { productId: product.id, status: ReviewStatus.APPROVED },
          orderBy: { createdAt: 'desc' },
          skip,
          take
        }),
        prisma.review.aggregate({
          where: { productId: product.id, status: ReviewStatus.APPROVED },
          _avg: { rating: true },
          _count: { rating: true }
        })
      ]);

      const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

      return res.json({
        data: reviews.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          title: r.title,
          body: r.body,
          createdAt: r.createdAt
        })),
        meta: {
          page,
          pageSize,
          total,
          totalPages,
          ratingAverage: ratingAgg._avg.rating ?? 0,
          ratingCount: ratingAgg._count.rating
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

productsRouter.post('/:slug/reviews', async (req, res, next) => {
  try {
    const slug = z.string().trim().min(1).parse(req.params.slug);
    const input = reviewBodySchema.parse(req.body);

    const product = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!product) throw new HttpError(404, 'Product not found');

    const status = moderateReview({ rating: input.rating, body: input.body });

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        authorName: input.authorName,
        rating: input.rating,
        title: input.title,
        body: input.body,
        status
      }
    });

    res.setHeader('Cache-Control', 'no-store');

    return res.status(201).json({
      data: {
        id: review.id,
        authorName: review.authorName,
        rating: review.rating,
        title: review.title,
        body: review.body,
        status: review.status,
        createdAt: review.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
});

async function getFilterOptions() {
  const [categories, sizeRows, priceAgg] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, slug: true, name: true }
    }),
    prisma.inventory.findMany({
      distinct: ['size'],
      select: { size: true },
      orderBy: { size: 'asc' }
    }),
    prisma.product.aggregate({
      _min: { priceCents: true },
      _max: { priceCents: true }
    })
  ]);

  return {
    categories,
    sizes: sizeRows.map((s) => s.size),
    priceRange: {
      min: priceAgg._min.priceCents ?? 0,
      max: priceAgg._max.priceCents ?? 0
    },
    ratingRange: { min: 1, max: 5 }
  };
}
