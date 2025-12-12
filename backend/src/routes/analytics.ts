import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, adminOnly } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Admin only: Get sales by period
router.get('/sales-by-period', adminOnly, async (req: AuthRequest, res) => {
  const { period = 'week' } = req.query; // week, month, year

  const now = new Date();
  let startDate = new Date();

  if (period === 'week') {
    startDate.setDate(now.getDate() - 7);
  } else if (period === 'month') {
    startDate.setMonth(now.getMonth() - 1);
  } else if (period === 'year') {
    startDate.setFullYear(now.getFullYear() - 1);
  }

  const orders = await prisma.order.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: now,
      },
      status: {
        in: ['DELIVERED', 'SHIPPED'],
      },
    },
    select: {
      createdAt: true,
      totalAmount: true,
    },
  });

  // Group by date
  const salesByDate: Record<string, number> = {};

  orders.forEach((order) => {
    const date = order.createdAt.toISOString().split('T')[0];
    salesByDate[date] = (salesByDate[date] || 0) + order.totalAmount;
  });

  const data = Object.entries(salesByDate)
    .map(([date, amount]) => ({
      date,
      sales: amount,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  res.json({
    period,
    totalSales: orders.reduce((sum, order) => sum + order.totalAmount, 0),
    data,
  });
});

// Admin only: Get top categories
router.get('/top-categories', adminOnly, async (req: AuthRequest, res) => {
  const categories = await prisma.product.groupBy({
    by: ['category'],
    _sum: {
      inventory: true,
    },
    _count: true,
  });

  const categoryStats = await Promise.all(
    categories.map(async (cat) => {
      const sales = await prisma.orderItem.aggregate({
        where: {
          product: {
            category: cat.category,
          },
        },
        _sum: {
          quantity: true,
          price: true,
        },
      });

      return {
        category: cat.category,
        productCount: cat._count,
        totalInventory: cat._sum.inventory || 0,
        totalSold: sales._sum.quantity || 0,
        totalRevenue: sales._sum.price || 0,
      };
    })
  );

  res.json(categoryStats.sort((a, b) => b.totalRevenue - a.totalRevenue));
});

// Admin only: Get order statistics
router.get('/order-stats', adminOnly, async (req: AuthRequest, res) => {
  const statuses = await prisma.order.groupBy({
    by: ['status'],
    _count: true,
  });

  const totalOrders = await prisma.order.count();
  const totalRevenue = await prisma.order.aggregate({
    _sum: {
      totalAmount: true,
    },
  });

  const averageOrderValue =
    totalOrders > 0 ? (totalRevenue._sum.totalAmount || 0) / totalOrders : 0;

  res.json({
    totalOrders,
    totalRevenue: totalRevenue._sum.totalAmount || 0,
    averageOrderValue,
    byStatus: statuses.map((s) => ({
      status: s.status,
      count: s._count,
    })),
  });
});

// Admin only: Get dashboard summary
router.get('/dashboard-summary', adminOnly, async (req: AuthRequest, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalOrders,
    totalProducts,
    totalCustomers,
    todayOrders,
    lowStockProducts,
    totalRevenue,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.count({
      where: {
        createdAt: {
          gte: today,
        },
      },
    }),
    prisma.product.count({
      where: {
        inventory: {
          lt: 10,
        },
      },
    }),
    prisma.order.aggregate({
      _sum: {
        totalAmount: true,
      },
      where: {
        status: {
          in: ['DELIVERED', 'SHIPPED'],
        },
      },
    }),
  ]);

  const ordersByStatus = await prisma.order.groupBy({
    by: ['status'],
    _count: true,
  });

  res.json({
    totalOrders,
    totalProducts,
    totalCustomers,
    todayOrders,
    lowStockProducts,
    totalRevenue: totalRevenue._sum.totalAmount || 0,
    ordersByStatus: ordersByStatus.map((s) => ({
      status: s.status,
      count: s._count,
    })),
  });
});

export default router;
