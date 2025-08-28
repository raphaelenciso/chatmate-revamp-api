import { JwtPayload } from '@/types/IJwt';
import jwt from 'jsonwebtoken';

/**
 * Generate access token (30 minutes)
 */
export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: '30m',
  } as any);
};

/**
 * Generate refresh token (30 days)
 */
export const generateRefreshToken = (payload: JwtPayload): string => {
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
export const generateTokens = (payload: JwtPayload) => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(
    token,
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET!
  ) as JwtPayload;
};

// Backward compatibility
export const generateToken = generateAccessToken;
export const verifyToken = verifyAccessToken;
