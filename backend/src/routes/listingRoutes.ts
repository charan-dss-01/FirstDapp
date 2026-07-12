import { Router } from 'express';
import multer from 'multer';
import { createListing, getAvailableListings, getFarmerListings, getListingById } from '../controllers/listingController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/create', authenticateToken as any, upload.single('image'), createListing as any);
router.get('/', getAvailableListings);
router.get('/my-listings', authenticateToken as any, getFarmerListings as any);
router.get('/:id', getListingById);

export default router;
