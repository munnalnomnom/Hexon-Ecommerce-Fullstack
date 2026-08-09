const { getPool, sql } = require('../config/database');

/**
 * POST /api/orders
 * Tạo đơn hàng mới (cả khách vãng lai lẫn đã đăng nhập)
 */
async function createOrder(req, res, next) {
    try {
        const {
            full_name, email, phone, address,
            items,          // [{ product_id, variant_id, quantity }]
            coupon_code,
            payment_method,
            note,
        } = req.body;

        // Validate input cơ bản
        if (!full_name || !email || !phone || !address || !items?.length) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin giao hàng và giỏ hàng.',
            });
        }

        const pool = await getPool();

        // ── 1. Kiểm tra và lấy giá sản phẩm thực từ DB ─────────────────
        let subtotal = 0;
        const orderItems = [];

        for (const item of items) {
            const productResult = await pool.request()
                .input('pid', sql.Int, item.product_id)
                .query(`
                    SELECT id, name, price, image_url, stock_quantity
                    FROM products
                    WHERE id = @pid AND is_active = 1
                `);

            if (productResult.recordset.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: `Sản phẩm ID ${item.product_id} không tồn tại.`,
                });
            }

            const product = productResult.recordset[0];

            if (product.stock_quantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Sản phẩm "${product.name}" không đủ hàng trong kho.`,
                });
            }

            // Tính thêm giá biến thể nếu có
            let unitPrice = product.price;
            if (item.variant_id) {
                const variantResult = await pool.request()
                    .input('vid', sql.Int, item.variant_id)
                    .query('SELECT extra_price FROM product_variants WHERE id = @vid');

                if (variantResult.recordset.length > 0) {
                    unitPrice += variantResult.recordset[0].extra_price;
                }
            }

            const totalPrice = unitPrice * item.quantity;
            subtotal += totalPrice;

            orderItems.push({
                product_id:    product.id,
                variant_id:    item.variant_id || null,
                product_name:  product.name,
                product_image: product.image_url,
                unit_price:    unitPrice,
                quantity:      item.quantity,
                total_price:   totalPrice,
            });
        }

        // ── 2. Áp dụng mã giảm giá nếu có ──────────────────────────────
        let discountAmount = 0;
        if (coupon_code) {
            const couponResult = await pool.request()
                .input('code', sql.NVarChar, coupon_code.toUpperCase())
                .query(`
                    SELECT * FROM coupons
                    WHERE code = @code
                        AND is_active = 1
                        AND (expires_at IS NULL OR expires_at > GETDATE())
                        AND (max_uses IS NULL OR used_count < max_uses)
                        AND @subtotal >= min_order_amount
                `);

            if (couponResult.recordset.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Mã giảm giá không hợp lệ, đã hết hạn hoặc không đủ điều kiện.',
                });
            }

            const coupon = couponResult.recordset[0];
            if (coupon.discount_type === 'percent') {
                discountAmount = Math.round(subtotal * (coupon.discount_value / 100));
            } else {
                discountAmount = coupon.discount_value;
            }
        }

        // ── 3. Tính phí vận chuyển ──────────────────────────────────────
        const shippingFee = subtotal >= 2000000 ? 0 : 30000; // Miễn phí ship từ 2 triệu
        const totalAmount = subtotal - discountAmount + shippingFee;

        // ── 4. Tạo mã đơn hàng ──────────────────────────────────────────
        const now = new Date();
        const dateStr = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;

        // Đếm số đơn hàng trong ngày để tạo số thứ tự
        const countResult = await pool.request()
            .input('today', sql.NVarChar, dateStr)
            .query(`
                SELECT COUNT(*) AS cnt FROM orders
                WHERE order_code LIKE 'HXN-' + @today + '%'
            `);
        const seq = String(countResult.recordset[0].cnt + 1).padStart(4, '0');
        const orderCode = `HXN-${dateStr}-${seq}`;

        // ── 5. Insert đơn hàng vào DB ────────────────────────────────────
        const userId = req.user?.id || null;

        const orderResult = await pool.request()
            .input('order_code',      sql.NVarChar, orderCode)
            .input('user_id',         sql.Int,      userId)
            .input('full_name',       sql.NVarChar, full_name)
            .input('email',           sql.NVarChar, email)
            .input('phone',           sql.NVarChar, phone)
            .input('address',         sql.NVarChar, address)
            .input('subtotal',        sql.BigInt,   subtotal)
            .input('discount_amount', sql.BigInt,   discountAmount)
            .input('shipping_fee',    sql.BigInt,   shippingFee)
            .input('total_amount',    sql.BigInt,   totalAmount)
            .input('payment_method',  sql.NVarChar, payment_method || 'cod')
            .input('coupon_code',     sql.NVarChar, coupon_code || null)
            .input('note',            sql.NVarChar, note || null)
            .query(`
                INSERT INTO orders
                    (order_code, user_id, full_name, email, phone, address,
                     subtotal, discount_amount, shipping_fee, total_amount,
                     payment_method, coupon_code, note)
                OUTPUT INSERTED.id
                VALUES
                    (@order_code, @user_id, @full_name, @email, @phone, @address,
                     @subtotal, @discount_amount, @shipping_fee, @total_amount,
                     @payment_method, @coupon_code, @note)
            `);

        const orderId = orderResult.recordset[0].id;

        // ── 6. Insert từng sản phẩm trong đơn ───────────────────────────
        for (const item of orderItems) {
            await pool.request()
                .input('order_id',      sql.Int,      orderId)
                .input('product_id',    sql.Int,      item.product_id)
                .input('variant_id',    sql.Int,      item.variant_id)
                .input('product_name',  sql.NVarChar, item.product_name)
                .input('product_image', sql.NVarChar, item.product_image)
                .input('unit_price',    sql.BigInt,   item.unit_price)
                .input('quantity',      sql.Int,      item.quantity)
                .input('total_price',   sql.BigInt,   item.total_price)
                .query(`
                    INSERT INTO order_items
                        (order_id, product_id, variant_id, product_name, product_image,
                         unit_price, quantity, total_price)
                    VALUES
                        (@order_id, @product_id, @variant_id, @product_name, @product_image,
                         @unit_price, @quantity, @total_price)
                `);

            // Giảm tồn kho
            await pool.request()
                .input('pid', sql.Int, item.product_id)
                .input('qty', sql.Int, item.quantity)
                .query('UPDATE products SET stock_quantity = stock_quantity - @qty WHERE id = @pid');
        }

        // ── 7. Tăng used_count của coupon ────────────────────────────────
        if (coupon_code) {
            await pool.request()
                .input('code', sql.NVarChar, coupon_code.toUpperCase())
                .query('UPDATE coupons SET used_count = used_count + 1 WHERE code = @code');
        }

        res.status(201).json({
            success: true,
            message: 'Đặt hàng thành công!',
            data: {
                order_code:    orderCode,
                total_amount:  totalAmount,
                discount:      discountAmount,
                shipping_fee:  shippingFee,
            },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/orders/my
 * Lịch sử đơn hàng của user đang đăng nhập
 */
async function getMyOrders(req, res, next) {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .query(`
                SELECT
                    o.id, o.order_code, o.total_amount, o.status,
                    o.payment_method, o.payment_status, o.created_at,
                    COUNT(oi.id) AS item_count
                FROM orders o
                LEFT JOIN order_items oi ON o.id = oi.order_id
                WHERE o.user_id = @user_id
                GROUP BY o.id, o.order_code, o.total_amount, o.status,
                         o.payment_method, o.payment_status, o.created_at
                ORDER BY o.created_at DESC
            `);

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/orders/:code
 * Chi tiết 1 đơn hàng theo mã
 */
async function getOrderByCode(req, res, next) {
    try {
        const pool = await getPool();
        const { code } = req.params;

        const orderResult = await pool.request()
            .input('code', sql.NVarChar, code)
            .query('SELECT * FROM orders WHERE order_code = @code');

        if (orderResult.recordset.length === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
        }

        const order = orderResult.recordset[0];

        // Kiểm tra quyền: user chỉ xem được đơn của mình, admin xem tất
        if (req.user && req.user.role !== 'admin' && order.user_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Bạn không có quyền xem đơn hàng này.' });
        }

        const itemsResult = await pool.request()
            .input('order_id', sql.Int, order.id)
            .query('SELECT * FROM order_items WHERE order_id = @order_id');

        res.json({ success: true, data: { ...order, items: itemsResult.recordset } });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/orders  [Admin only]
 * Danh sách tất cả đơn hàng
 */
async function getAllOrders(req, res, next) {
    try {
        const pool = await getPool();
        const { status, page = 1, limit = 20 } = req.query;

        const request = pool.request();
        let where = '1=1';

        if (status) {
            where += ' AND o.status = @status';
            request.input('status', sql.NVarChar, status);
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);
        request.input('offset',   sql.Int, offset);
        request.input('pageSize', sql.Int, parseInt(limit));

        const result = await request.query(`
            SELECT
                o.id, o.order_code, o.full_name, o.phone, o.email,
                o.total_amount, o.status, o.payment_method, o.payment_status,
                o.created_at,
                COUNT(oi.id) AS item_count
            FROM orders o
            LEFT JOIN order_items oi ON o.id = oi.order_id
            WHERE ${where}
            GROUP BY o.id, o.order_code, o.full_name, o.phone, o.email,
                     o.total_amount, o.status, o.payment_method, o.payment_status, o.created_at
            ORDER BY o.created_at DESC
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
        `);

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        next(err);
    }
}

/**
 * PATCH /api/orders/:id/status  [Admin only]
 * Cập nhật trạng thái đơn hàng
 */
async function updateOrderStatus(req, res, next) {
    try {
        const { id }     = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ.' });
        }

        const pool = await getPool();
        await pool.request()
            .input('id',         sql.Int,      id)
            .input('status',     sql.NVarChar, status)
            .query('UPDATE orders SET status = @status, updated_at = GETDATE() WHERE id = @id');

        res.json({ success: true, message: 'Cập nhật trạng thái thành công.' });
    } catch (err) {
        next(err);
    }
}

module.exports = { createOrder, getMyOrders, getOrderByCode, getAllOrders, updateOrderStatus };
