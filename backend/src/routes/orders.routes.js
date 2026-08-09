const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/orders.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// POST /api/orders              — Tạo đơn hàng (cả khách vãng lai)
// authMiddleware optional: gắn user_id nếu đã login, không bắt buộc
router.post('/', (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (token) {
        // Nếu có token thì gắn user vào req, nhưng không chặn nếu không có
        const jwt = require('jsonwebtoken');
        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET);
        } catch (_) { /* token không hợp lệ → bỏ qua, vẫn cho tạo đơn */ }
    }
    next();
}, ctrl.createOrder);

// GET  /api/orders/my           — Lịch sử đơn của user (cần login)
router.get('/my', authMiddleware, ctrl.getMyOrders);

// GET  /api/orders/:code        — Chi tiết đơn theo mã (khách dùng mã tra)
router.get('/:code', ctrl.getOrderByCode);

// GET  /api/orders              — Tất cả đơn [Admin only]
router.get('/', authMiddleware, adminOnly, ctrl.getAllOrders);

// PATCH /api/orders/:id/status  — Cập nhật trạng thái [Admin only]
router.patch('/:id/status', authMiddleware, adminOnly, ctrl.updateOrderStatus);

module.exports = router;
