import express from 'express';
import { createFeedback, getAllFeedback } from '../controllers/feedbackController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const customerOnly = (req, res, next) => {
    if (req.user && req.user.role === 'customer') {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: 'Only customers can submit feedback',
    });
};

const adminOrManager = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'manager')) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: 'Not authorized to view feedback',
    });
};

router.post('/', protect, customerOnly, createFeedback);
router.get('/', protect, adminOrManager, getAllFeedback);

export default router;
