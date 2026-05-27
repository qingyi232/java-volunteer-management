import apiClient from './http';
import { PageResult } from './types';
import { Attendance, AttendanceStatus } from '../types';

export interface AttendanceRequest {
  registrationId: number;
  activityId: number;
  userId: number;
  status: AttendanceStatus;
  hours?: number;
  remark?: string;
}

export const recordAttendance = (request: AttendanceRequest) =>
  apiClient.post<Attendance>('/api/attendance', request);

export const listAttendance = (activityId: number, page = 1, size = 100) =>
  apiClient.get<PageResult<Attendance>>('/api/attendance', {
    params: { activityId, page, size },
  });
