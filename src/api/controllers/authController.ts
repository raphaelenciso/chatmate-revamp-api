import { Request, Response } from 'express';
import { User } from '../../models/User';
import { generateTokens, verifyRefreshToken } from '../../utils/jwt';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';
import { ApiResponse } from '../../types/IResponse';

/**
 * Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
export const register = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { username, email, password, avatar } = req.body;

    // Check if user already exists by email
    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      throw new AppError('User already exists with this email', 400);
    }

    // Check if user already exists by username
    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      throw new AppError('Username is already taken', 400);
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password,
      avatar,
    });

    // Generate tokens
    const tokens = generateTokens({
      id: (user._id as string).toString(),
      email: user.email,
      role: user.role,
    });

    // Save refresh token to database
    user.refreshToken = tokens.refreshToken;
    await user.save();

    const response: ApiResponse = {
      success: true,
      message: 'User registered successfully',
      data: {
        ...user.toJSON(),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    };

    res.status(201).json(response);
  }
);

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
export const login = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { usernameoremail, password } = req.body;

    // Find user and include password
    let user = await User.findOne({ email: usernameoremail }).select(
      '+password'
    );

    if (!user) {
      user = await User.findOne({ username: usernameoremail }).select(
        '+password'
      );
    }

    if (!user || !user.isActive) {
      throw new AppError('Invalid username or password', 401);
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid username or password', 401);
    }

    // Generate tokens
    const tokens = generateTokens({
      id: (user._id as string).toString(),
      email: user.email,
      role: user.role,
    });

    // Save refresh token to database
    user.refreshToken = tokens.refreshToken;
    await user.save();

    const response: ApiResponse = {
      success: true,
      message: 'Login successful',
      data: {
        ...user.toJSON(),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    };

    res.status(200).json(response);
  }
);

/**
 * Get current user profile
 * @route GET /api/auth/me
 * @access Private
 */
export const getMe = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // User is already attached to req by auth middleware
    const user = await User.findById((req as any).user.id);

    const response: ApiResponse = {
      success: true,
      message: 'User profile retrieved successfully',
      data: { user },
    };

    res.status(200).json(response);
  }
);

/**
 * Refresh access token
 * @route POST /api/auth/refresh
 * @access Public
 */
export const refreshToken = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    try {
      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);

      // Find user and check if refresh token matches
      const user = await User.findById(decoded.id).select('+refreshToken');

      if (!user || !user.isActive || user.refreshToken !== refreshToken) {
        throw new AppError('Invalid refresh token', 401);
      }

      // Generate new tokens
      const tokens = generateTokens({
        id: (user._id as string).toString(),
        email: user.email,
        role: user.role,
      });

      // Update refresh token in database
      user.refreshToken = tokens.refreshToken;
      await user.save();

      const response: ApiResponse = {
        success: true,
        message: 'Token refreshed successfully',
        data: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      };

      res.status(200).json(response);
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }
);

/**
 * Logout user
 * @route POST /api/auth/logout
 * @access Private
 */
export const logout = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user.id;

    // Clear refresh token from database
    await User.findByIdAndUpdate(userId, { refreshToken: null });

    const response: ApiResponse = {
      success: true,
      message: 'Logged out successfully',
    };

    res.status(200).json(response);
  }
);
