import { Router } from 'express';
import prisma from '../utils/prisma';
import { authenticate, getOrCreateGuestId, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

const getOrCreateCart = async (userId: string | undefined, guestId: string) => {
  if (userId) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    }
    
    return cart;
  } else {
    let cart = await prisma.cart.findUnique({
      where: { guestId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    if (!cart) {
      cart = await prisma.cart.create({
        data: { guestId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    }
    
    return cart;
  }
};

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const guestId = getOrCreateGuestId(req, res);
    const cart = await getOrCreateCart(req.userId, guestId);
    
    res.json({ cart });
  } catch (error) {
    next(error);
  }
});

router.post('/items', async (req: AuthRequest, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const guestId = getOrCreateGuestId(req, res);
    
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }
    
    const cart = await getOrCreateCart(req.userId, guestId);
    
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      
      if (product.stock < newQuantity) {
        return res.status(400).json({ error: 'Insufficient stock' });
      }
      
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
        include: { product: true },
      });
      
      const updatedCart = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
      
      return res.json({ cart: updatedCart });
    }
    
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });
    
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    res.status(201).json({ cart: updatedCart });
  } catch (error) {
    next(error);
  }
});

router.put('/items/:itemId', async (req: AuthRequest, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const guestId = getOrCreateGuestId(req, res);
    
    if (quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }
    
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: true,
      },
    });
    
    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }
    
    if (
      (req.userId && cartItem.cart.userId !== req.userId) ||
      (!req.userId && cartItem.cart.guestId !== guestId)
    ) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    if (cartItem.product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }
    
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
    
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cartItem.cartId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    res.json({ cart: updatedCart });
  } catch (error) {
    next(error);
  }
});

router.delete('/items/:itemId', async (req: AuthRequest, res, next) => {
  try {
    const { itemId } = req.params;
    const guestId = getOrCreateGuestId(req, res);
    
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });
    
    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }
    
    if (
      (req.userId && cartItem.cart.userId !== req.userId) ||
      (!req.userId && cartItem.cart.guestId !== guestId)
    ) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    await prisma.cartItem.delete({
      where: { id: itemId },
    });
    
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cartItem.cartId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    res.json({ cart: updatedCart });
  } catch (error) {
    next(error);
  }
});

router.post('/sync', async (req: AuthRequest, res, next) => {
  try {
    const { items } = req.body;
    
    if (!req.userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const guestId = req.signedCookies.guestId;
    
    let userCart = await prisma.cart.findUnique({
      where: { userId: req.userId },
      include: { items: true },
    });
    
    if (!userCart) {
      userCart = await prisma.cart.create({
        data: { userId: req.userId },
        include: { items: true },
      });
    }
    
    if (guestId) {
      const guestCart = await prisma.cart.findUnique({
        where: { guestId },
        include: { items: true },
      });
      
      if (guestCart) {
        for (const item of guestCart.items) {
          const existingItem = userCart.items.find(
            (ui) => ui.productId === item.productId
          );
          
          if (existingItem) {
            await prisma.cartItem.update({
              where: { id: existingItem.id },
              data: { quantity: existingItem.quantity + item.quantity },
            });
          } else {
            await prisma.cartItem.create({
              data: {
                cartId: userCart.id,
                productId: item.productId,
                quantity: item.quantity,
              },
            });
          }
        }
        
        await prisma.cart.delete({ where: { id: guestCart.id } });
        res.clearCookie('guestId');
      }
    }
    
    for (const item of items || []) {
      const existingItem = await prisma.cartItem.findUnique({
        where: {
          cartId_productId: {
            cartId: userCart.id,
            productId: item.productId,
          },
        },
      });
      
      if (existingItem) {
        await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: Math.max(existingItem.quantity, item.quantity) },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            quantity: item.quantity,
          },
        });
      }
    }
    
    const syncedCart = await prisma.cart.findUnique({
      where: { id: userCart.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    res.json({ cart: syncedCart });
  } catch (error) {
    next(error);
  }
});

export default router;
