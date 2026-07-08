import express from 'express';

import { 
  getService, 
  getServiceById,
  createService, 
  updateService,
  deleteService
} from '../controllers/serviceController.js';

import { protect } from '../middleware/authMiddleware.js';

const router=express.Router();
router.route('/')
  .get(getService)
  .post(protect,createService);

router.route('/:id')
.get(getServiceById)
.delete(protect,deleteService)
.put(protect,updateService)

export default router;