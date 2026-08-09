const express  = require('express');
const router   = express.Router();
const ctrl     = require('../controllers/auth.controller');
const { authMiddleware } = require('../middleware/auth');

// POST /api/auth/register  — Đăng ký
router.post('/register', ctrl.register);

// POST /api/auth/login     — Đăng nhập
router.post('/login', ctrl.login);

// GET  /api/auth/me        — Thông tin cá nhân (cần token)
router.get('/me', authMiddleware, ctrl.getMe);

// PUT  /api/auth/profile   — Cập nhật thông tin
router.put('/profile', authMiddleware, ctrl.updateProfile);

// PUT  /api/auth/change-password — Đổi mật khẩu
router.put('/change-password', authMiddleware, ctrl.changePassword);

module.exports = router;
