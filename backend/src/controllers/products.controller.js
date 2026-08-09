const { getPool, sql } = require('../config/database');

/**
 * GET /api/products
 * Lấy danh sách sản phẩm với filter, sort, search, phân trang
 */
async function getAllProducts(req, res, next) {
    try {
        const pool = await getPool();

        // Nhận query params từ frontend
        const {
            category,   // slug danh mục: laptop, smartphone...
            brand,      // slug thương hiệu: apple, samsung...
            minPrice,
            maxPrice,
            sort,       // newest | price-asc | price-desc | rating
            search,     // từ khóa tìm kiếm
            featured,   // true = chỉ sản phẩm nổi bật
            page = 1,
            limit = 12,
        } = req.query;

        // Xây dựng câu query động
        let whereConditions = ['p.is_active = 1'];
        const request = pool.request();

        if (category) {
            whereConditions.push('c.slug = @category');
            request.input('category', sql.NVarChar, category);
        }

        if (brand) {
            whereConditions.push('b.slug = @brand');
            request.input('brand', sql.NVarChar, brand);
        }

        if (minPrice) {
            whereConditions.push('p.price >= @minPrice');
            request.input('minPrice', sql.BigInt, parseInt(minPrice));
        }

        if (maxPrice) {
            whereConditions.push('p.price <= @maxPrice');
            request.input('maxPrice', sql.BigInt, parseInt(maxPrice));
        }

        if (search) {
            whereConditions.push('(p.name LIKE @search OR p.description LIKE @search)');
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        if (featured === 'true') {
            whereConditions.push('p.is_featured = 1');
        }

        // Sort
        const sortMap = {
            'newest':     'p.created_at DESC',
            'price-asc':  'p.price ASC',
            'price-desc': 'p.price DESC',
            'rating':     'p.rating_avg DESC',
        };
        const orderBy = sortMap[sort] || 'p.created_at DESC';

        const whereSQL = whereConditions.join(' AND ');

        // Đếm tổng số kết quả
        const countResult = await request.query(`
            SELECT COUNT(*) AS total
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands     b ON p.brand_id    = b.id
            WHERE ${whereSQL}
        `);
        const total = countResult.recordset[0].total;

        // Phân trang
        const pageNum  = Math.max(1, parseInt(page));
        const pageSize = Math.min(50, Math.max(1, parseInt(limit)));
        const offset   = (pageNum - 1) * pageSize;

        request.input('offset',   sql.Int, offset);
        request.input('pageSize', sql.Int, pageSize);

        // Lấy dữ liệu
        const result = await request.query(`
            SELECT
                p.id,
                p.name,
                p.slug,
                p.price,
                p.original_price,
                p.stock_quantity,
                p.tag,
                p.image_url,
                p.rating_avg,
                p.rating_count,
                p.is_featured,
                p.created_at,
                c.name  AS category_name,
                c.slug  AS category_slug,
                b.name  AS brand_name,
                b.slug  AS brand_slug
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands     b ON p.brand_id    = b.id
            WHERE ${whereSQL}
            ORDER BY ${orderBy}
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
        `);

        res.json({
            success: true,
            data: {
                products:   result.recordset,
                pagination: {
                    total,
                    page:       pageNum,
                    limit:      pageSize,
                    totalPages: Math.ceil(total / pageSize),
                },
            },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/products/:slug
 * Lấy chi tiết 1 sản phẩm theo slug
 */
async function getProductBySlug(req, res, next) {
    try {
        const pool    = await getPool();
        const { slug } = req.params;

        const request = pool.request();
        request.input('slug', sql.NVarChar, slug);

        // Thông tin sản phẩm chính
        const productResult = await request.query(`
            SELECT
                p.*,
                c.name AS category_name,
                c.slug AS category_slug,
                b.name AS brand_name,
                b.slug AS brand_slug
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands     b ON p.brand_id    = b.id
            WHERE p.slug = @slug AND p.is_active = 1
        `);

        if (productResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm.',
            });
        }

        const product = productResult.recordset[0];

        // Lấy thêm: specs, images, variants, reviews song song
        const [specsResult, imagesResult, variantsResult, reviewsResult] = await Promise.all([
            pool.request()
                .input('pid', sql.Int, product.id)
                .query('SELECT * FROM product_specs WHERE product_id = @pid ORDER BY sort_order'),

            pool.request()
                .input('pid', sql.Int, product.id)
                .query('SELECT * FROM product_images WHERE product_id = @pid ORDER BY sort_order'),

            pool.request()
                .input('pid', sql.Int, product.id)
                .query('SELECT * FROM product_variants WHERE product_id = @pid'),

            pool.request()
                .input('pid', sql.Int, product.id)
                .query(`
                    SELECT TOP 5 *
                    FROM reviews
                    WHERE product_id = @pid AND is_approved = 1
                    ORDER BY created_at DESC
                `),
        ]);

        res.json({
            success: true,
            data: {
                ...product,
                specs:    specsResult.recordset,
                images:   imagesResult.recordset,
                variants: variantsResult.recordset,
                reviews:  reviewsResult.recordset,
            },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/products/featured
 * Lấy sản phẩm nổi bật cho trang chủ
 */
async function getFeaturedProducts(req, res, next) {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT TOP 6
                p.id, p.name, p.slug, p.price, p.original_price,
                p.tag, p.image_url, p.rating_avg, p.rating_count,
                c.name AS category_name,
                b.name AS brand_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands     b ON p.brand_id    = b.id
            WHERE p.is_featured = 1 AND p.is_active = 1
            ORDER BY p.rating_count DESC
        `);

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        next(err);
    }
}

/**
 * POST /api/products  [Admin only]
 * Thêm sản phẩm mới
 */
async function createProduct(req, res, next) {
    try {
        const pool = await getPool();
        const {
            name, slug, category_id, brand_id,
            description, detail_description,
            price, original_price, stock_quantity,
            tag, image_url, is_featured,
        } = req.body;

        const request = pool.request();
        request.input('name',               sql.NVarChar, name);
        request.input('slug',               sql.NVarChar, slug);
        request.input('category_id',        sql.Int,      category_id);
        request.input('brand_id',           sql.Int,      brand_id);
        request.input('description',        sql.NVarChar, description);
        request.input('detail_description', sql.NVarChar, detail_description);
        request.input('price',              sql.BigInt,   price);
        request.input('original_price',     sql.BigInt,   original_price || null);
        request.input('stock_quantity',     sql.Int,      stock_quantity || 0);
        request.input('tag',                sql.NVarChar, tag || null);
        request.input('image_url',          sql.NVarChar, image_url || null);
        request.input('is_featured',        sql.Bit,      is_featured ? 1 : 0);

        const result = await request.query(`
            INSERT INTO products
                (name, slug, category_id, brand_id, description, detail_description,
                 price, original_price, stock_quantity, tag, image_url, is_featured)
            OUTPUT INSERTED.id
            VALUES
                (@name, @slug, @category_id, @brand_id, @description, @detail_description,
                 @price, @original_price, @stock_quantity, @tag, @image_url, @is_featured)
        `);

        const newId = result.recordset[0].id;
        res.status(201).json({
            success: true,
            message: 'Thêm sản phẩm thành công.',
            data:    { id: newId },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * PUT /api/products/:id  [Admin only]
 * Cập nhật sản phẩm
 */
async function updateProduct(req, res, next) {
    try {
        const pool = await getPool();
        const { id } = req.params;
        const {
            name, description, detail_description,
            price, original_price, stock_quantity,
            tag, image_url, is_featured, is_active,
        } = req.body;

        const request = pool.request();
        request.input('id',                 sql.Int,      id);
        request.input('name',               sql.NVarChar, name);
        request.input('description',        sql.NVarChar, description);
        request.input('detail_description', sql.NVarChar, detail_description);
        request.input('price',              sql.BigInt,   price);
        request.input('original_price',     sql.BigInt,   original_price);
        request.input('stock_quantity',     sql.Int,      stock_quantity);
        request.input('tag',                sql.NVarChar, tag);
        request.input('image_url',          sql.NVarChar, image_url);
        request.input('is_featured',        sql.Bit,      is_featured ? 1 : 0);
        request.input('is_active',          sql.Bit,      is_active !== false ? 1 : 0);

        await request.query(`
            UPDATE products SET
                name               = @name,
                description        = @description,
                detail_description = @detail_description,
                price              = @price,
                original_price     = @original_price,
                stock_quantity     = @stock_quantity,
                tag                = @tag,
                image_url          = @image_url,
                is_featured        = @is_featured,
                is_active          = @is_active
            WHERE id = @id
        `);

        res.json({ success: true, message: 'Cập nhật sản phẩm thành công.' });
    } catch (err) {
        next(err);
    }
}

/**
 * DELETE /api/products/:id  [Admin only]
 * Ẩn sản phẩm (soft delete)
 */
async function deleteProduct(req, res, next) {
    try {
        const pool = await getPool();
        const { id } = req.params;

        await pool.request()
            .input('id', sql.Int, id)
            .query('UPDATE products SET is_active = 0 WHERE id = @id');

        res.json({ success: true, message: 'Sản phẩm đã được ẩn.' });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getAllProducts,
    getProductBySlug,
    getFeaturedProducts,
    createProduct,
    updateProduct,
    deleteProduct,
};
