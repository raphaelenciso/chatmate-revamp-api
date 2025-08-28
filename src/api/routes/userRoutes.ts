import { Router } from 'express';
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/userController';
import { protect, authorize } from '../middleware/auth';
import { validateUpdateUser } from '../middleware/validation';

const router = Router();

/**
 * @route GET /api/users
 * @desc Get users with optional search (username, email, id) and pagination
 * @access Private
 */
router.get('/', protect, getUsers);

/**
 * @route GET /api/users/:id
 * @desc Get user by ID
 * @access Private
 */
router.get('/:id', protect, getUserById);

/**
 * @route PUT /api/users/:id
 * @desc Update user
 * @access Private (own profile) or Admin
 */
router.put('/:id', protect, validateUpdateUser, updateUser);

/**
 * @route DELETE /api/users/:id
 * @desc Delete user (soft delete)
 * @access Private/Admin
 */
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;
