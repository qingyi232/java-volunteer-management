import apiClient from './http';
import { PageResult } from './types';
import { Registration } from '../types';

export const applyRegistration = (activityId: number) =>
  apiClient.post<void>('/api/registrations', null, { params: { activityId } });

export const cancelRegistration = (id: number) =>
  apiClient.delete<void>(`/api/registrations/${id}`);

export const listMyRegistrations = (page = 1, size = 100) =>
  apiClient.get<PageResult<Registration>>('/api/registrations/me', {
    params: { page, size },
  });

export const listRegistrationsByActivity = (activityId: number, page = 1, size = 100) =>
  apiClient.get<PageResult<Registration>>('/api/registrations', {
    params: { activityId, page, size },
  });

