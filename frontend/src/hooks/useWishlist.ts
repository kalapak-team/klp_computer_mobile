import { useState, useCallback } from 'react';
import { Product } from '../types/product';
import { getItem, setItem } from '../utils/storage';

const WISHLIST_KEY = '@klp_wishlist';

export const useWishlist = () => {
  const [items, setItems] = useState<Product[]>([]);

  const loadWishlist = useCallback(async () => {
    const stored = await getItem(WISHLIST_KEY);
    if (stored) {
      setItems(JSON.parse(stored));
    }
  }, []);

  const saveWishlist = async (newItems: Product[]) => {
    await setItem(WISHLIST_KEY, JSON.stringify(newItems));
    setItems(newItems);
  };

  const addToWishlist = async (product: Product) => {
    const exists = items.find((item) => item.id === product.id);
    if (!exists) {
      const newItems = [...items, product];
      await saveWishlist(newItems);
    }
  };

  const removeFromWishlist = async (productId: string) => {
    const newItems = items.filter((item) => item.id !== productId);
    await saveWishlist(newItems);
  };

  const isInWishlist = (productId: string): boolean => {
    return items.some((item) => item.id === productId);
  };

  return {
    items,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    loadWishlist,
  };
};
