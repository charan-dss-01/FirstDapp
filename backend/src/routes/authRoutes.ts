import { Router } from 'express';
import { getChallengeNonce, verifySignatureAndLogin } from '../controllers/authController';

const router = Router();

router.get('/nonce', getChallengeNonce);
router.post('/verify', verifySignatureAndLogin);

export default router;
