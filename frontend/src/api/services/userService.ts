import client from '../client';
import { ENDPOINTS } from '../endpoints';
import { UpdateProfilePayload } from '../../types/user';

export const userService = {
  updateProfile: (data: UpdateProfilePayload) =>
    client.put(ENDPOINTS.PROFILE, data),

  changePassword: (data: { current_password: string; password: string; password_confirmation: string }) =>
    client.put(`${ENDPOINTS.PROFILE}/password`, data),

  uploadAvatar: (formData: FormData) =>
    client.post(`${ENDPOINTS.PROFILE}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getAddresses: () =>
    client.get(ENDPOINTS.ADDRESSES),

  addAddress: (data: Record<string, unknown>) =>
    client.post(ENDPOINTS.ADDRESSES, data),

  updateAddress: (id: string, data: Record<string, unknown>) =>
    client.put(`${ENDPOINTS.ADDRESSES}/${id}`, data),

  deleteAddress: (id: string) =>
    client.delete(`${ENDPOINTS.ADDRESSES}/${id}`),

  setDefaultAddress: (id: string) =>
    client.put(`${ENDPOINTS.ADDRESSES}/${id}/default`),
};
