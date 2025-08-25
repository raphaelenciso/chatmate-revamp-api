import jwt from 'jsonwebtoken';
import { JWTPayload } from '../types';

/**
 * Generate access token (30 minutes)
 */
export const generateAccessToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: '30m',
  } as any);
};

/**
 * Generate refresh token (30 days)
 */
export const generateRefreshToken = (payload: JWTPayload): string => {
  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET!,
    {
      expiresIn: '30d',
    } as any
  );
};

/**
 * Generate both access and refresh tokens
 */
export const generateTokens = (payload: JWTPayload) => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(
    token,
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET!
  ) as JWTPayload;
};

// Backward compatibility
export const generateToken = generateAccessToken;
export const verifyToken = verifyAccessToken;
