import client from '../client';
import { ENDPOINTS } from '../endpoints';
import { CreateReviewPayload } from '../../types/review';

export const reviewService = {
  createReview: (payload: CreateReviewPayload) =>
    client.post(ENDPOINTS.REVIEWS, payload),

  updateReview: (id: string, payload: Partial<CreateReviewPayload>) =>
    client.put(`${ENDPOINTS.REVIEWS}/${id}`, payload),
};
