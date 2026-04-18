import client from '../client';
import { ENDPOINTS } from '../endpoints';
import { ProductFilter } from '../../types/product';

export const productService = {
  getProducts: (filters?: ProductFilter) =>
    client.get(ENDPOINTS.PRODUCTS, { params: filters }),

  getProductBySlug: (slug: string) =>
    client.get(`${ENDPOINTS.PRODUCTS}/${slug}`),

  searchProducts: (query: string, page: number = 1) =>
    client.get(ENDPOINTS.SEARCH, { params: { q: query, page } }),

  getProductReviews: (slug: string, page: number = 1) =>
    client.get(`${ENDPOINTS.PRODUCTS}/${slug}/reviews`, { params: { page } }),

  getFeaturedProducts: () =>
    client.get(ENDPOINTS.PRODUCTS_FEATURED),

  getNewArrivals: () =>
    client.get(ENDPOINTS.PRODUCTS_NEW_ARRIVALS),
};
