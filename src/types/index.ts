import { type Request } from 'express';

/**
 * Custom request interface with user information
 */
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

/**
 * Pagination metadata interface
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

/**
 * API Response interface
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  error?: string;
}

/**
 * User interface
 */
export interface IUser {
  username: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  isActive: boolean;
  avatar: string;
  refreshToken?: string;
}

/**
 * JWT Payload interface
 */
export interface JWTPayload {
  id: string;
  email: string;
  role: string;
}
