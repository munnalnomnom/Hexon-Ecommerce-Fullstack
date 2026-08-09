const jwt = require('jsonwebtoken');

/**
 * Middleware xác thực JWT token
 * Dùng cho các route cần đăng nhập
 */
function authMiddleware(req, res, next) {
    // Lấy token từ header Authorization: Bearer <token>
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Không tìm thấy token. Vui lòng đăng nhập.',
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, username, role }
        next();
    } catch (err) {
        return res.status(403).json({
            success: false,
            message: 'Token không hợp lệ hoặc đã hết hạn.',
        });
    }
}

/**
 * Middleware chỉ cho phép admin
 * Dùng sau authMiddleware
 */
function adminOnly(req, res, next) {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Bạn không có quyền thực hiện thao tác này.',
        });
    }
    next();
}

module.exports = { authMiddleware, adminOnly };
