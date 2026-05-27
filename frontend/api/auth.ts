import apiClient from './http';
import { AuthResponse, LoginPayload, RegisterPayload } from './types';

export const login = (payload: LoginPayload) =>
  apiClient.post<AuthResponse>('/api/auth/login', payload);

export const register = (payload: RegisterPayload) =>
  apiClient.post<void>('/api/auth/register', payload);

