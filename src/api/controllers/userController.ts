import { Response } from 'express';
import { User } from '../../models/User';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '@/types/IAuth';
import { ApiResponse } from '@/types/IResponse';

/**
 * Get users with optional search functionality
 * @route GET /api/users?username=john&email=john@example.com&id=123&page=1&limit=10&excludeSelf=true
 * @access Private
 */
export const getUsers = asyncHandler(
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const {
      username,
      email,
      id,
      excludeSelf,
      page: pageQuery,
      limit: limitQuery,
    } = req.query;

    // Build search criteria
    const searchCriteria: any = { isActive: true };

    // Exclude current user if requested
    if (excludeSelf === 'true' && req.user?.id) {
      searchCriteria._id = { $ne: req.user.id };
    }

    // Add search parameters if provided
    if (id) {
      // If searching by specific ID and excludeSelf is true, check if it's the current user
      if (excludeSelf === 'true' && req.user?.id && id === req.user.id) {
        throw new AppError(
          'Cannot retrieve your own profile when excludeSelf is enabled',
          400
        );
      }
      searchCriteria._id = id;
    }
    if (username) {
      // Use regex for partial matching (case-insensitive)
      searchCriteria.username = { $regex: username, $options: 'i' };
    }
    if (email) {
      // Use regex for partial matching (case-insensitive)
      searchCriteria.email = { $regex: email, $options: 'i' };
    }

    // Check if this is a search query (has specific search params)
    const isSearchQuery = !!(id || username || email);

    if (isSearchQuery) {
      // Search mode - return matching users (can be multiple for partial matches)
      const users = await User.find(searchCriteria)
        .select('-password')
        .sort({ createdAt: -1 });

      const response: ApiResponse = {
        success: true,
        message:
          users.length > 0
            ? 'Users found successfully'
            : 'No users found matching the search criteria',
        data: { users },
      };

      res.status(200).json(response);
    } else {
      // List mode - return paginated users
      const page = parseInt(pageQuery as string) || 1;
      const limit = parseInt(limitQuery as string) || 10;
      const skip = (page - 1) * limit;

      const users = await User.find(searchCriteria)
        .select('-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(searchCriteria);

      const response: ApiResponse = {
        success: true,
        message: 'Users retrieved successfully',
        data: { users },
        meta: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };

      res.status(200).json(response);
    }
  }
);

/**
 * Get user by ID
 * @route GET /api/users/:id
 * @access Private
 */
export const getUserById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const user = await User.findById(req.params.id).select('-password');

    if (!user || !user.isActive) {
      throw new AppError('User not found', 404);
    }

    const response: ApiResponse = {
      success: true,
      message: 'User retrieved successfully',
      data: { user },
    };

    res.status(200).json(response);
  }
);

/**
 * Update user
 * @route PUT /api/users/:id
 * @access Private
 */
export const updateUser = asyncHandler(
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { username, email } = req.body;
    const userId = req.params.id;

    // Check if user can update this profile
    if (req.user?.role !== 'admin' && req.user?.id !== userId) {
      throw new AppError(
        'Access denied. You can only update your own profile.',
        403
      );
    }

    // Check if email is already taken by another user
    if (email) {
      const existingUserByEmail = await User.findOne({
        email,
        _id: { $ne: userId },
        isActive: true,
      });

      if (existingUserByEmail) {
        throw new AppError('Email is already taken', 400);
      }
    }

    // Check if username is already taken by another user
    if (username) {
      const existingUserByUsername = await User.findOne({
        username,
        _id: { $ne: userId },
        isActive: true,
      });

      if (existingUserByUsername) {
        throw new AppError('Username is already taken', 400);
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { username, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user || !user.isActive) {
      throw new AppError('User not found', 404);
    }

    const response: ApiResponse = {
      success: true,
      message: 'User updated successfully',
      data: { user },
    };

    res.status(200).json(response);
  }
);

/**
 * Delete user (soft delete)
 * @route DELETE /api/users/:id
 * @access Private/Admin
 */
export const deleteUser = asyncHandler(
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const response: ApiResponse = {
      success: true,
      message: 'User deleted successfully',
    };

    res.status(200).json(response);
  }
);
