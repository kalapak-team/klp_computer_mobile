import client from '../client';
import { ENDPOINTS } from '../endpoints';

export const brandService = {
  getBrands: () =>
    client.get(ENDPOINTS.BRANDS),

  getBrandBySlug: (slug: string) =>
    client.get(`${ENDPOINTS.BRANDS}/${slug}`),
};
