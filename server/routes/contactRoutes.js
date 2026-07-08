import express from 'express';
import { getAllContacts, updateContactStatus, deleteContact } from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllContacts);
router.patch('/:id', protect, updateContactStatus);
router.delete('/:id', protect, deleteContact);

export default router;
