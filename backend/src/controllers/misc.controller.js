const { getPool, sql } = require('../config/database');

/**
 * GET /api/reviews?product_id=1
 * Lấy đánh giá của 1 sản phẩm
 */
async function getReviews(req, res, next) {
    try {
        const { product_id, page = 1, limit = 10 } = req.query;

        if (!product_id) {
            return res.status(400).json({ success: false, message: 'Thiếu product_id.' });
        }

        const pool   = await getPool();
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const result = await pool.request()
            .input('pid',      sql.Int, product_id)
            .input('offset',   sql.Int, offset)
            .input('pageSize', sql.Int, parseInt(limit))
            .query(`
                SELECT *
                FROM reviews
                WHERE product_id = @pid AND is_approved = 1
                ORDER BY created_at DESC
                OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
            `);

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        next(err);
    }
}

/**
 * POST /api/reviews
 * Đăng đánh giá mới
 */
async function createReview(req, res, next) {
    try {
        const { product_id, reviewer_name, rating, title, content } = req.body;

        if (!product_id || !rating) {
            return res.status(400).json({ success: false, message: 'Thiếu product_id hoặc rating.' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Rating phải từ 1 đến 5.' });
        }

        const pool   = await getPool();
        const userId = req.user?.id || null;
        const name   = reviewer_name || req.user?.username || 'Ẩn danh';

        await pool.request()
            .input('product_id',     sql.Int,      product_id)
            .input('user_id',        sql.Int,      userId)
            .input('reviewer_name',  sql.NVarChar, name)
            .input('rating',         sql.TinyInt,  rating)
            .input('title',          sql.NVarChar, title || null)
            .input('content',        sql.NVarChar, content || null)
            .query(`
                INSERT INTO reviews (product_id, user_id, reviewer_name, rating, title, content)
                VALUES (@product_id, @user_id, @reviewer_name, @rating, @title, @content)
            `);

        res.status(201).json({ success: true, message: 'Cảm ơn bạn đã đánh giá!' });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/categories
 * Lấy tất cả danh mục
 */
async function getCategories(req, res, next) {
    try {
        const pool   = await getPool();
        const result = await pool.request().query('SELECT * FROM categories ORDER BY name');
        res.json({ success: true, data: result.recordset });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/brands
 * Lấy tất cả thương hiệu
 */
async function getBrands(req, res, next) {
    try {
        const pool   = await getPool();
        const result = await pool.request().query('SELECT * FROM brands ORDER BY name');
        res.json({ success: true, data: result.recordset });
    } catch (err) {
        next(err);
    }
}

/**
 * POST /api/coupons/validate
 * Kiểm tra mã giảm giá có hợp lệ không
 */
async function validateCoupon(req, res, next) {
    try {
        const { code, subtotal } = req.body;

        if (!code) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập mã giảm giá.' });
        }

        const pool   = await getPool();
        const result = await pool.request()
            .input('code',     sql.NVarChar, code.toUpperCase())
            .input('subtotal', sql.BigInt,   parseInt(subtotal) || 0)
            .query(`
                SELECT id, code, discount_type, discount_value, min_order_amount
                FROM coupons
                WHERE code = @code
                    AND is_active = 1
                    AND (expires_at IS NULL OR expires_at > GETDATE())
                    AND (max_uses IS NULL OR used_count < max_uses)
                    AND @subtotal >= min_order_amount
            `);

        if (result.recordset.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Mã giảm giá không hợp lệ, đã hết hạn hoặc không đủ điều kiện áp dụng.',
            });
        }

        const coupon = result.recordset[0];
        let discountAmount = 0;

        if (coupon.discount_type === 'percent') {
            discountAmount = Math.round(parseInt(subtotal) * (coupon.discount_value / 100));
        } else {
            discountAmount = coupon.discount_value;
        }

        res.json({
            success: true,
            message: `Áp dụng mã "${coupon.code}" thành công!`,
            data: {
                ...coupon,
                discount_amount: discountAmount,
            },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * POST /api/contact
 * Gửi form liên hệ
 */
async function submitContact(req, res, next) {
    try {
        const { full_name, email, phone, subject, message } = req.body;

        if (!full_name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ họ tên, email và nội dung.',
            });
        }

        const pool = await getPool();
        await pool.request()
            .input('full_name', sql.NVarChar, full_name)
            .input('email',     sql.NVarChar, email)
            .input('phone',     sql.NVarChar, phone || null)
            .input('subject',   sql.NVarChar, subject || null)
            .input('message',   sql.NVarChar, message)
            .query(`
                INSERT INTO contact_messages (full_name, email, phone, subject, message)
                VALUES (@full_name, @email, @phone, @subject, @message)
            `);

        res.status(201).json({
            success: true,
            message: 'Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất.',
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { getReviews, createReview, getCategories, getBrands, validateCoupon, submitContact };
