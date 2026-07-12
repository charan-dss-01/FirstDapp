import { Router } from 'express';
import { getUserProfile, onboardUser, registerIndustryBusiness } from '../controllers/userController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Protected routes (require JWT)
router.get('/profile', authenticateToken as any, getUserProfile as any);
router.post('/onboard', authenticateToken as any, onboardUser as any);
router.post('/industry/register', authenticateToken as any, registerIndustryBusiness as any);

export default router;
