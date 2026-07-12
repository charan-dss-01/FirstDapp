"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// Protected routes (require JWT)
router.get('/profile', authMiddleware_1.authenticateToken, userController_1.getUserProfile);
router.post('/onboard', authMiddleware_1.authenticateToken, userController_1.onboardUser);
router.post('/industry/register', authMiddleware_1.authenticateToken, userController_1.registerIndustryBusiness);
exports.default = router;
