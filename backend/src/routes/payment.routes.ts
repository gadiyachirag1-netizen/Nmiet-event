import { Router } from 'express';
import prisma from '../utils/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { createRazorpayOrder, verifyPaymentSignature, verifyWebhookSignature } from '../utils/razorpay';

const router = Router();

const calculateShipping = (subtotal: number): number => {
  if (subtotal > 1000) return 0;
  return 50;
};

const calculateTax = (subtotal: number): number => {
  return subtotal * 0.18;
};

router.post('/create-order', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const { addressId, promoCode } = req.body;
    
    const address = await prisma.address.findUnique({
      where: { id: addressId },
    });
    
    if (!address || address.userId !== req.userId) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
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
    
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    
    const order = await prisma.order.create({
      data: {
        userId: req.userId!,
        addressId,
        orderNumber,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        subtotal,
        shippingCost,
        taxAmount,
        discountAmount,
        totalAmount,
        items: {
          create: cart.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    await prisma.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: 'PENDING',
        notes: 'Order created',
      },
    });
    
    const razorpayOrder = await createRazorpayOrder(totalAmount, order.id);
    
    await prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        razorpayOrderId: razorpayOrder.id,
        amount: totalAmount,
        currency: 'INR',
        status: 'PENDING',
      },
    });
    
    res.status(201).json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
      },
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/verify', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body;
    
    const isValid = verifyPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );
    
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }
    
    const payment = await prisma.paymentTransaction.findUnique({
      where: { razorpayOrderId },
      include: { order: true },
    });
    
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    if (payment.order.userId !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.update({
        where: { id: payment.id },
        data: {
          razorpayPaymentId,
          razorpaySignature,
          status: 'SUCCESS',
        },
      });
      
      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'PLACED',
          paymentStatus: 'SUCCESS',
        },
      });
      
      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          status: 'PLACED',
          notes: 'Payment successful',
        },
      });
      
      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          status: 'PAID',
          notes: 'Payment verified',
        },
      });
      
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: 'PAID' },
      });
      
      const orderItems = await tx.orderItem.findMany({
        where: { orderId: payment.orderId },
      });
      
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }
      
      const cart = await tx.cart.findUnique({
        where: { userId: req.userId },
      });
      
      if (cart) {
        await tx.cartItem.deleteMany({
          where: { cartId: cart.id },
        });
      }
    });
    
    const updatedOrder = await prisma.order.findUnique({
      where: { id: payment.orderId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
        payment: true,
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    res.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/webhook', async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'] as string;
    const payload = JSON.stringify(req.body);
    
    const isValid = verifyWebhookSignature(payload, signature);
    
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }
    
    const event = req.body.event;
    const paymentEntity = req.body.payload.payment.entity;
    
    if (event === 'payment.captured') {
      const payment = await prisma.paymentTransaction.findUnique({
        where: { razorpayOrderId: paymentEntity.order_id },
      });
      
      if (payment && payment.status !== 'SUCCESS') {
        await prisma.$transaction([
          prisma.paymentTransaction.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: paymentEntity.id,
              status: 'SUCCESS',
              method: paymentEntity.method,
            },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: {
              status: 'PAID',
              paymentStatus: 'SUCCESS',
            },
          }),
        ]);
      }
    } else if (event === 'payment.failed') {
      const payment = await prisma.paymentTransaction.findUnique({
        where: { razorpayOrderId: paymentEntity.order_id },
      });
      
      if (payment) {
        await prisma.$transaction([
          prisma.paymentTransaction.update({
            where: { id: payment.id },
            data: {
              status: 'FAILED',
              errorCode: paymentEntity.error_code,
              errorDescription: paymentEntity.error_description,
            },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: {
              status: 'FAILED',
              paymentStatus: 'FAILED',
            },
          }),
          prisma.orderStatusHistory.create({
            data: {
              orderId: payment.orderId,
              status: 'FAILED',
              notes: `Payment failed: ${paymentEntity.error_description}`,
            },
          }),
        ]);
      }
    }
    
    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    next(error);
  }
});

router.get('/config', (req, res) => {
  res.json({
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
  });
});

export default router;
