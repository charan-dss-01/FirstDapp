"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const purchaseController_1 = require("../controllers/purchaseController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// Protected routes (require JWT)
router.post('/build-tx', authMiddleware_1.authenticateToken, purchaseController_1.compilePurchaseTransaction);
router.post('/complete', authMiddleware_1.authenticateToken, purchaseController_1.completePurchase);
router.get('/industry/my-history', authMiddleware_1.authenticateToken, purchaseController_1.getIndustryPurchases);
router.get('/farmer/my-history', authMiddleware_1.authenticateToken, purchaseController_1.getFarmerSales);
exports.default = router;
