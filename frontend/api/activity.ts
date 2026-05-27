import apiClient from './http';
import { PageResult } from './types';
import { Activity } from '../types';

export const listActivities = (page = 1, size = 50, keyword = '', status?: string) =>
  apiClient.get<PageResult<Activity>>('/api/activities', {
    params: {
      page,
      size,
      keyword: keyword || undefined,
      status,
    },
  });

export const getActivityDetail = (id: number) =>
  apiClient.get<Activity>(`/api/activities/${id}`);

export interface ActivityRequest {
  title: string;
  coverImage?: string;
  description: string;
  location: string;
  startTime: string;
  endTime: string;
  capacity: number;
  organizer?: string;
  contactPhone?: string;
}

export const createActivity = (request: ActivityRequest) =>
  apiClient.post<Activity>('/api/activities', request);

export const updateActivity = (id: number, request: ActivityRequest) =>
  apiClient.put<Activity>(`/api/activities/${id}`, request);

export const deleteActivity = (id: number) =>
  apiClient.delete<void>(`/api/activities/${id}`);

