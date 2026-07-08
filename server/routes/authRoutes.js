import express from 'express';
import { userLogin, userRegister, createStaff, getAllUsers } from '../controllers/authController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public registration - always creates customer accounts
router.post('/register', userRegister);

// Public login
router.post('/login', userLogin);

// Protected admin-only staff creation endpoint
router.post('/create-staff', protect, adminOnly, createStaff);

// Protected admin-only get all users endpoint
router.get('/users', protect, adminOnly, getAllUsers);

export default router;