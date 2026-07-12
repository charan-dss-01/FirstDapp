import { Router } from 'express';
import { compilePurchaseTransaction, completePurchase, getIndustryPurchases, getFarmerSales } from '../controllers/purchaseController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Protected routes (require JWT)
router.post('/build-tx', authenticateToken as any, compilePurchaseTransaction as any);
router.post('/complete', authenticateToken as any, completePurchase as any);
router.get('/industry/my-history', authenticateToken as any, getIndustryPurchases as any);
router.get('/farmer/my-history', authenticateToken as any, getFarmerSales as any);

export default router;
