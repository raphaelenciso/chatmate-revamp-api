import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../../models/User';

import {
  verifyAccessToken,
  verifyRefreshToken,
  generateTokens,
} from '../../utils/jwt';
import { JwtPayload } from '../../types/IJwt';
import { AuthenticatedRequest } from '../../types/IAuth';

/**
 * Protect routes - verify JWT token
 */
export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // Check for token in Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

    // Get user from database
    const user = await User.findById(decoded.id).select('-password');

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: 'User in token not found or inactive',
      });
      return;
    }

    // Add user to request object
    req.user = {
      id: (user._id as string).toString(),
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token signature',
    });
  }
};

/**
 * Authorize specific roles
 */
export const authorize = (...roles: string[]) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Access denied. User not authenticated.',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
      });
      return;
    }

    next();
  };
};

/**
 * Verify token and refresh if needed
 * Returns { success: boolean, userId?: string, newTokens?: { accessToken: string, refreshToken: string } }
 */
const verifyTokenWithRefresh = async (
  accessToken: string,
  refreshToken?: string
): Promise<{
  success: boolean;
  userId?: string;
  newTokens?: { accessToken: string; refreshToken: string };
  error?: string;
}> => {
  try {
    // First try to verify the access token
    const decoded = verifyAccessToken(accessToken);
    return {
      success: true,
      userId: decoded.id,
    };
  } catch (accessTokenError) {
    // Access token is expired or invalid, try to refresh
    if (!refreshToken) {
      return {
        success: false,
        error: 'Access token expired and no refresh token provided',
      };
    }

    try {
      // Verify refresh token
      const refreshDecoded = verifyRefreshToken(refreshToken);

      console.log(refreshDecoded);

      // Find user and check if refresh token matches
      const user = await User.findById(refreshDecoded.id).select(
        '+refreshToken'
      );

      if (!user || !user.isActive) {
        return {
          success: false,
          error: 'Invalid refresh token',
        };
      }

      if (user.refreshToken !== refreshToken) {
        return {
          success: false,
          error: 'Token integrity compromised',
        };
      }

      // Generate new tokens
      const newTokens = generateTokens({
        id: (user._id as string).toString(),
        email: user.email,
        role: user.role,
      });

      // Update refresh token in database
      user.refreshToken = newTokens.refreshToken;
      await user.save();

      return {
        success: true,
        userId: refreshDecoded.id,
        newTokens,
      };
    } catch (refreshTokenError) {
      return {
        success: false,
        error: 'Both access token and refresh token are invalid or expired',
      };
    }
  }
};

// Socket.IO Authentication Middleware
export const authenticateSocket = async (socket: any, next: any) => {
  const accessToken = socket.handshake.auth.accessToken;
  const refreshToken = socket.handshake.auth.refreshToken;

  console.log({ accessToken, refreshToken });

  if (!accessToken) {
    return next(new Error('Authentication error: No access token provided'));
  }

  try {
    const result = await verifyTokenWithRefresh(accessToken, refreshToken);

    if (!result.success) {
      return next(new Error(`Authentication error: ${result.error}`));
    }

    // Set user ID on socket
    socket.userId = result.userId;

    // If new tokens were generated during refresh, emit them to the client
    if (result.newTokens) {
      socket.emit('token_refreshed', {
        accessToken: result.newTokens.accessToken,
        refreshToken: result.newTokens.refreshToken,
      });
    }

    next();
  } catch (error) {
    return next(
      new Error('Authentication error: Server error during token verification')
    );
  }
};
