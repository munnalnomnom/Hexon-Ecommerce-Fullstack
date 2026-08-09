const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/misc.controller');
const { authMiddleware } = require('../middleware/auth');

// ── Categories ──────────────────────────────────────────
// GET /api/categories
router.get('/categories', ctrl.getCategories);

// ── Brands ──────────────────────────────────────────────
// GET /api/brands
router.get('/brands', ctrl.getBrands);

// ── Reviews ─────────────────────────────────────────────
// GET /api/reviews?product_id=1
router.get('/reviews', ctrl.getReviews);

// POST /api/reviews  (có thể không cần login)
router.post('/reviews', ctrl.createReview);

// ── Coupons ─────────────────────────────────────────────
// POST /api/coupons/validate
router.post('/coupons/validate', ctrl.validateCoupon);

// ── Contact ─────────────────────────────────────────────
// POST /api/contact
router.post('/contact', ctrl.submitContact);

module.exports = router;
