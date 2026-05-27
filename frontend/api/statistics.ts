import apiClient from './http';
import { StatisticsSummary, VolunteerRanking } from '../types';

export const getMyStatistics = () =>
  apiClient.get<StatisticsSummary>('/api/statistics/me');

export const getTopVolunteers = (limit = 5) =>
  apiClient.get<VolunteerRanking[]>(`/api/statistics/top-volunteers`, {
    params: { limit },
  });

