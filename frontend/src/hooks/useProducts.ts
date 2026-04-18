import { useState, useEffect, useCallback } from 'react';
import { Product, ProductFilter } from '../types/product';
import { PaginationMeta } from '../types/common';
import { productService } from '../api/services/productService';

export const useProducts = (filters?: ProductFilter) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await productService.getProducts(filters);
      setProducts(response.data.data);
      if (response.data.meta) {
        setMeta(response.data.meta);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load products';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    meta,
    isLoading,
    error,
    refetch: fetchProducts,
  };
};
