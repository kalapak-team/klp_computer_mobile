import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Cart, CartItem, AddToCartPayload } from '../types/cart';
import { cartService } from '../api/services/cartService';

interface CartContextType {
  cart: Cart | null;
  items: CartItem[];
  itemCount: number;
  total: number;
  isLoading: boolean;
  addToCart: (payload: AddToCartPayload) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

export const CartContext = createContext<CartContextType>({} as CartContextType);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await cartService.getCart();
      setCart(response.data.data);
    } catch {
      // Cart may not exist yet
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (payload: AddToCartPayload) => {
    await cartService.addToCart(payload);
    await refreshCart();
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    await cartService.updateCartItem(itemId, quantity);
    await refreshCart();
  };

  const removeFromCart = async (itemId: string) => {
    await cartService.removeCartItem(itemId);
    await refreshCart();
  };

  const clearCartItems = async () => {
    await cartService.clearCart();
    setCart(null);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart?.items ?? [],
        itemCount: cart?.item_count ?? 0,
        total: cart?.total ?? 0,
        isLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart: clearCartItems,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
