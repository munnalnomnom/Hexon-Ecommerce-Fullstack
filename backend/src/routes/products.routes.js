const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/products.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// GET  /api/products/featured    — Sản phẩm nổi bật (homepage)
router.get('/featured', ctrl.getFeaturedProducts);

// GET  /api/products             — Danh sách + filter + search + phân trang
router.get('/', ctrl.getAllProducts);

// GET  /api/products/:slug       — Chi tiết sản phẩm theo slug
router.get('/:slug', ctrl.getProductBySlug);

// POST /api/products             — Thêm sản phẩm [Admin only]
router.post('/', authMiddleware, adminOnly, ctrl.createProduct);

// PUT  /api/products/:id         — Sửa sản phẩm [Admin only]
router.put('/:id', authMiddleware, adminOnly, ctrl.updateProduct);

// DELETE /api/products/:id       — Ẩn sản phẩm [Admin only]
router.delete('/:id', authMiddleware, adminOnly, ctrl.deleteProduct);

module.exports = router;
