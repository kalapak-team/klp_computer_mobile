import client from '../client';
import { ENDPOINTS } from '../endpoints';
import { LoginPayload, RegisterPayload, AuthResponse, OtpPayload } from '../../types/auth';

export const authService = {
  login: (payload: LoginPayload) =>
    client.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, payload),

  register: (payload: RegisterPayload) =>
    client.post<AuthResponse>(ENDPOINTS.AUTH.REGISTER, payload),

  logout: () =>
    client.post(ENDPOINTS.AUTH.LOGOUT),

  getMe: () =>
    client.get(ENDPOINTS.AUTH.ME),

  forgotPassword: (email: string) =>
    client.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email }),

  resetPassword: (data: { email: string; otp: string; password: string; password_confirmation: string }) =>
    client.post(ENDPOINTS.AUTH.RESET_PASSWORD, data),

  verifyOtp: (payload: OtpPayload) =>
    client.post(ENDPOINTS.AUTH.VERIFY_OTP, payload),
};
