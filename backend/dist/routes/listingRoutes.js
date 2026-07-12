"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const listingController_1 = require("../controllers/listingController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
router.post('/create', authMiddleware_1.authenticateToken, upload.single('image'), listingController_1.createListing);
router.get('/', listingController_1.getAvailableListings);
router.get('/my-listings', authMiddleware_1.authenticateToken, listingController_1.getFarmerListings);
router.get('/:id', listingController_1.getListingById);
exports.default = router;
