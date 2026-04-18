import client from '../client';
import { ENDPOINTS } from '../endpoints';

export const categoryService = {
  getCategories: () =>
    client.get(ENDPOINTS.CATEGORIES),

  getCategoryBySlug: (slug: string) =>
    client.get(`${ENDPOINTS.CATEGORIES}/${slug}`),
};
