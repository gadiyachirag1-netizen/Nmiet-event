import { Router } from 'express';
import { register, login, logout, refresh, getSession } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/session', authenticate, getSession);

export default router;
