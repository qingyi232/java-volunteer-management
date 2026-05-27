import { Role } from '../types';

export interface PageResult<T> {
  total: number;
  page: number;
  size: number;
  records: T[];
}

export interface AuthResponse {
  token: string;
  userId: number;
  username: string;
  role: Role;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  realName: string;
  phone?: string;
  email?: string;
  idCard?: string;
  gender?: string;
  role?: string;
}

