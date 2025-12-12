import { Router } from 'express';
import prisma from '../utils/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);

const calculateShipping = (subtotal: number): number => {
  if (subtotal > 1000) return 0;
  return 50;
};

const calculateTax = (subtotal: number): number => {
  return subtotal * 0.18;
};

router.post('/calculate', async (req: AuthRequest, res, next) => {
  try {
    const { addressId, promoCode } = req.body;
    
    const cart = await prisma.cart.findUnique({
      where: { userId: req.userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }
    
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${item.product.name}`,
        });
      }
    }
    
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    
    const shippingCost = calculateShipping(subtotal);
    const taxAmount = calculateTax(subtotal);
    
    let discountAmount = 0;
    if (promoCode === 'SAVE10') {
      discountAmount = subtotal * 0.1;
    } else if (promoCode === 'SAVE20') {
      discountAmount = subtotal * 0.2;
    }
    
    const totalAmount = subtotal + shippingCost + taxAmount - discountAmount;
    
    res.json({
      subtotal,
      shippingCost,
      taxAmount,
      discountAmount,
      totalAmount,
      items: cart.items.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        total: item.product.price * item.quantity,
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
