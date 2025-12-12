import { Router } from 'express';
import { getOrders, getOrder } from '../controllers/orderController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getOrders);
router.get('/:id', getOrder);

export default router;
