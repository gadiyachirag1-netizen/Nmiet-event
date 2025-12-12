import { create } from 'zustand';
import client from '../api/client';
import { Cart, CartItem } from '../types';

interface LocalCartItem {
  productId: string;
  quantity: number;
}

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  syncCart: () => Promise<void>;
  saveCartToLocalStorage: () => void;
  loadCartFromLocalStorage: () => void;
}

const CART_STORAGE_KEY = 'cart_items';

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const response = await client.get('/cart');
      set({ cart: response.data.cart, isLoading: false });
      get().saveCartToLocalStorage();
    } catch (error) {
      set({ isLoading: false });
      console.error('Fetch cart error:', error);
    }
  },

  addToCart: async (productId: string, quantity: number) => {
    set({ isLoading: true });
    try {
      const response = await client.post('/cart/items', { productId, quantity });
      set({ cart: response.data.cart, isLoading: false });
      get().saveCartToLocalStorage();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  updateCartItem: async (itemId: string, quantity: number) => {
    set({ isLoading: true });
    try {
      const response = await client.put(`/cart/items/${itemId}`, { quantity });
      set({ cart: response.data.cart, isLoading: false });
      get().saveCartToLocalStorage();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  removeFromCart: async (itemId: string) => {
    set({ isLoading: true });
    try {
      const response = await client.delete(`/cart/items/${itemId}`);
      set({ cart: response.data.cart, isLoading: false });
      get().saveCartToLocalStorage();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  syncCart: async () => {
    const localItems = get().loadCartFromLocalStorage();
    if (localItems.length === 0) {
      await get().fetchCart();
      return;
    }

    try {
      const response = await client.post('/cart/sync', { items: localItems });
      set({ cart: response.data.cart });
      localStorage.removeItem(CART_STORAGE_KEY);
      get().saveCartToLocalStorage();
    } catch (error) {
      console.error('Sync cart error:', error);
      await get().fetchCart();
    }
  },

  saveCartToLocalStorage: () => {
    const { cart } = get();
    if (!cart || cart.items.length === 0) {
      localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }

    const items: LocalCartItem[] = cart.items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  },

  loadCartFromLocalStorage: () => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (!stored) return [];
      return JSON.parse(stored) as LocalCartItem[];
    } catch (error) {
      console.error('Load cart from localStorage error:', error);
      return [];
    }
  },
}));
