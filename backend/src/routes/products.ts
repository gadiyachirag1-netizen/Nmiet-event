import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Get all products with filters
router.get('/', async (req, res) => {
  const { category, search, limit = '20', offset = '0' } = req.query;

  const where: any = {};

  if (category) {
    where.category = String(category);
  }

  if (search) {
    where.OR = [
      { name: { contains: String(search), mode: 'insensitive' } },
      { description: { contains: String(search), mode: 'insensitive' } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    take: parseInt(String(limit)),
    skip: parseInt(String(offset)),
    orderBy: { createdAt: 'desc' },
  });

  const total = await prisma.product.count({ where });

  res.json({
    data: products,
    pagination: {
      total,
      limit: parseInt(String(limit)),
      offset: parseInt(String(offset)),
    },
  });
});

// Get product by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
});

// Get product categories
router.get('/categories', async (req, res) => {
  const categories = await prisma.product.findMany({
    distinct: ['category'],
    select: { category: true },
  });

  res.json(categories.map((c) => c.category));
});

export default router;
