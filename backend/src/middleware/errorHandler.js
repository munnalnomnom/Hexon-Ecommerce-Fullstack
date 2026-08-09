/**
 * Global error handler middleware
 * Đặt cuối cùng trong app.js
 */
function errorHandler(err, req, res, next) {
    console.error('🔴 Lỗi server:', err);

    // Lỗi từ mssql
    if (err.code === 'EREQUEST' || err.code === 'ECONNREFUSED') {
        return res.status(503).json({
            success: false,
            message: 'Lỗi kết nối cơ sở dữ liệu. Vui lòng thử lại sau.',
        });
    }

    // Lỗi validation
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    // Lỗi chung
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Lỗi server nội bộ.',
    });
}

/**
 * Handler cho route không tồn tại (404)
 */
function notFound(req, res) {
    res.status(404).json({
        success: false,
        message: `Không tìm thấy route: ${req.method} ${req.originalUrl}`,
    });
}

module.exports = { errorHandler, notFound };
