import apiClient from './http';
import { PageResult } from './types';
import { UserProfile } from '../types';

export interface UpdateProfilePayload {
  realName: string;
  gender?: string;
  phone?: string;
  email?: string;
  avatar?: string;
}

export interface UpdatePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export const getProfile = () => apiClient.get<UserProfile>('/api/users/me');

export const updateProfile = (payload: UpdateProfilePayload) =>
  apiClient.put<void>('/api/users/me', payload);

export const updatePassword = (payload: UpdatePasswordPayload) =>
  apiClient.put<void>('/api/users/me/password', payload);

export const listUsers = (page = 1, size = 10, keyword = '', role = '') =>
  apiClient.get<PageResult<UserProfile>>('/api/users', {
    params: { page, size, keyword: keyword || undefined, role: role || undefined },
  });

export const updateUserStatus = (userId: number, status: number) =>
  apiClient.patch<void>(`/api/users/${userId}/status`, null, {
    params: { status },
  });

