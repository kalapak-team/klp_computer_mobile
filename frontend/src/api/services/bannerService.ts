import client from '../client';
import { ENDPOINTS } from '../endpoints';

export const bannerService = {
  getBanners: () =>
    client.get(ENDPOINTS.BANNERS),
};
