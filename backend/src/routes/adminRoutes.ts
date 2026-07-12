import { Router } from 'express';
import { getPendingIndustries, verifyIndustry, getGlobalStats } from '../controllers/adminController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Protected admin routes
router.get('/pending-industries', authenticateToken as any, getPendingIndustries as any);
router.post('/verify-industry', authenticateToken as any, verifyIndustry as any);
router.get('/stats', authenticateToken as any, getGlobalStats as any);

export default router;
