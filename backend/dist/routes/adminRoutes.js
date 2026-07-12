"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// Protected admin routes
router.get('/pending-industries', authMiddleware_1.authenticateToken, adminController_1.getPendingIndustries);
router.post('/verify-industry', authMiddleware_1.authenticateToken, adminController_1.verifyIndustry);
router.get('/stats', authMiddleware_1.authenticateToken, adminController_1.getGlobalStats);
exports.default = router;
