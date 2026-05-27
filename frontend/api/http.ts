import axios, { AxiosError } from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
}

const apiClient = axios.create({
  baseURL,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiEnvelope<any>;
    if (payload && typeof payload.code === 'number') {
      if (payload.code !== 200) {
        throw new Error(payload.message || '请求失败');
      }
      return payload.data;
    }
    return response.data;
  },
  (error: AxiosError<ApiEnvelope<null>>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.reload();
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      '网络异常，请稍后重试';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
export { baseURL };

