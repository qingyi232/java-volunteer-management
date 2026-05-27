import apiClient from './http';
import { PageResult } from './types';
import { Announcement } from '../types';

export const listAnnouncements = (page = 1, size = 20, pinned?: boolean) =>
  apiClient.get<PageResult<Announcement>>('/api/announcements', {
    params: { page, size, pinned },
  });

export interface AnnouncementRequest {
  title: string;
  content: string;
  pinned?: boolean;
}

export const createAnnouncement = (request: AnnouncementRequest) =>
  apiClient.post<Announcement>('/api/announcements', request);

export const updateAnnouncement = (id: number, request: AnnouncementRequest) =>
  apiClient.put<Announcement>(`/api/announcements/${id}`, request);

export const deleteAnnouncement = (id: number) =>
  apiClient.delete<void>(`/api/announcements/${id}`);

