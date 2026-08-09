
--  HexonStore - Database Schema (T-SQL / Microsoft SQL Server)
--  Ngày tạo : 2025
--  Mô tả    : Khởi tạo cấu trúc CSDL cho hệ thống 

-- Tạo database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'HexonStore')
BEGIN
    CREATE DATABASE HexonStore
        COLLATE Vietnamese_CI_AS;
    PRINT 'Database HexonStore đã được tạo.';
END
GO

USE HexonStore;
GO

-- users 
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[users]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[users] (
        [id]            INT             NOT NULL IDENTITY(1,1),
        [username]      NVARCHAR(50)    NOT NULL,
        [email]         NVARCHAR(100)   NOT NULL,
        [password_hash] NVARCHAR(255)   NOT NULL,
        [full_name]     NVARCHAR(100)   NULL,
        [phone]         NVARCHAR(20)    NULL,
        [address]       NVARCHAR(MAX)   NULL,
        [role]          NVARCHAR(10)    NOT NULL CONSTRAINT [DF_users_role] DEFAULT ('customer'),
        [avatar_url]    NVARCHAR(255)   NULL,
        [is_active]     BIT             NOT NULL CONSTRAINT [DF_users_is_active] DEFAULT (1),
        [created_at]    DATETIME2       NOT NULL CONSTRAINT [DF_users_created_at] DEFAULT (GETDATE()),
        [updated_at]    DATETIME2       NULL,

        CONSTRAINT [PK_users] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_users_username] UNIQUE ([username]),
        CONSTRAINT [UQ_users_email]    UNIQUE ([email]),
        CONSTRAINT [CK_users_role]     CHECK ([role] IN ('customer', 'admin'))
    );
    PRINT 'Bảng [users] đã được tạo.';
END
GO


-- 2: categories 
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[categories]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[categories] (
        [id]          INT           NOT NULL IDENTITY(1,1),
        [name]        NVARCHAR(100) NOT NULL,
        [slug]        NVARCHAR(100) NOT NULL,
        [description] NVARCHAR(MAX) NULL,
        [image_url]   NVARCHAR(255) NULL,

        CONSTRAINT [PK_categories] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_categories_slug] UNIQUE ([slug])
    );
    PRINT 'Bảng [categories] đã được tạo.';
END
GO


--  3: brands

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[brands]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[brands] (
        [id]       INT           NOT NULL IDENTITY(1,1),
        [name]     NVARCHAR(100) NOT NULL,
        [slug]     NVARCHAR(100) NOT NULL,
        [logo_url] NVARCHAR(255) NULL,

        CONSTRAINT [PK_brands] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_brands_slug] UNIQUE ([slug])
    );
    PRINT 'Bảng [brands] đã được tạo.';
END
GO


--4: products

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[products]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[products] (
        [id]                 INT             NOT NULL IDENTITY(1,1),
        [name]               NVARCHAR(200)   NOT NULL,
        [slug]               NVARCHAR(200)   NOT NULL,
        [category_id]        INT             NOT NULL,
        [brand_id]           INT             NOT NULL,
        [description]        NVARCHAR(MAX)   NULL,       -- Mô tả ngắn (hiển thị trên card)
        [detail_description] NVARCHAR(MAX)   NULL,       -- Mô tả đầy đủ (trang chi tiết)
        [price]              BIGINT          NOT NULL,   -- Giá hiện tại (VND)
        [original_price]     BIGINT          NULL,       -- Giá gốc để hiển thị old-price
        [stock_quantity]     INT             NOT NULL CONSTRAINT [DF_products_stock] DEFAULT (0),
        [tag]                NVARCHAR(50)    NULL,       -- HOT, NEW, SALE, BEST SELLER...
        [image_url]          NVARCHAR(255)   NULL,       -- Ảnh chính
        [rating_avg]         DECIMAL(3,2)    NOT NULL CONSTRAINT [DF_products_rating_avg] DEFAULT (0.00),
        [rating_count]       INT             NOT NULL CONSTRAINT [DF_products_rating_count] DEFAULT (0),
        [is_featured]        BIT             NOT NULL CONSTRAINT [DF_products_is_featured] DEFAULT (0),  -- Hiện trên homepage
        [is_active]          BIT             NOT NULL CONSTRAINT [DF_products_is_active] DEFAULT (1),
        [created_at]         DATETIME2       NOT NULL CONSTRAINT [DF_products_created_at] DEFAULT (GETDATE()),

        CONSTRAINT [PK_products] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_products_slug] UNIQUE ([slug]),
        CONSTRAINT [FK_products_category] FOREIGN KEY ([category_id]) REFERENCES [dbo].[categories]([id]),
        CONSTRAINT [FK_products_brand]    FOREIGN KEY ([brand_id])    REFERENCES [dbo].[brands]([id]),
        CONSTRAINT [CK_products_price]    CHECK ([price] > 0),
        CONSTRAINT [CK_products_rating]   CHECK ([rating_avg] >= 0 AND [rating_avg] <= 5)
    );

    CREATE INDEX [IX_products_category] ON [dbo].[products] ([category_id]);
    CREATE INDEX [IX_products_brand]    ON [dbo].[products] ([brand_id]);
    CREATE INDEX [IX_products_price]    ON [dbo].[products] ([price]);
    CREATE INDEX [IX_products_featured] ON [dbo].[products] ([is_featured]) WHERE [is_featured] = 1;

    PRINT 'Bảng [products] đã được tạo.';
END
GO


-- 5: product_images

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[product_images]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[product_images] (
        [id]         INT           NOT NULL IDENTITY(1,1),
        [product_id] INT           NOT NULL,
        [image_url]  NVARCHAR(255) NOT NULL,
        [sort_order] INT           NOT NULL CONSTRAINT [DF_product_images_sort] DEFAULT (0),

        CONSTRAINT [PK_product_images] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [FK_product_images_product] FOREIGN KEY ([product_id])
            REFERENCES [dbo].[products]([id]) ON DELETE CASCADE
    );
    PRINT 'Bảng [product_images] đã được tạo.';
END
GO


-- 6: product_specs

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[product_specs]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[product_specs] (
        [id]          INT           NOT NULL IDENTITY(1,1),
        [product_id]  INT           NOT NULL,
        [spec_name]   NVARCHAR(100) NOT NULL,    -- VD: RAM, CPU, Màn hình
        [spec_value]  NVARCHAR(255) NOT NULL,    -- VD: 16GB, Apple M4
        [sort_order]  INT           NOT NULL CONSTRAINT [DF_product_specs_sort] DEFAULT (0),

        CONSTRAINT [PK_product_specs] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [FK_product_specs_product] FOREIGN KEY ([product_id])
            REFERENCES [dbo].[products]([id]) ON DELETE CASCADE
    );
    PRINT 'Bảng [product_specs] đã được tạo.';
END
GO


-- 7: product_variants 

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[product_variants]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[product_variants] (
        [id]             INT           NOT NULL IDENTITY(1,1),
        [product_id]     INT           NOT NULL,
        [variant_type]   NVARCHAR(20)  NOT NULL,    -- color | storage | ram
        [variant_value]  NVARCHAR(100) NOT NULL,    -- VD: Black, 512GB, 16GB
        [extra_price]    BIGINT        NOT NULL CONSTRAINT [DF_variants_extra_price] DEFAULT (0),
        [stock_quantity] INT           NOT NULL CONSTRAINT [DF_variants_stock] DEFAULT (0),

        CONSTRAINT [PK_product_variants] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [FK_product_variants_product] FOREIGN KEY ([product_id])
            REFERENCES [dbo].[products]([id]) ON DELETE CASCADE,
        CONSTRAINT [CK_variants_type] CHECK ([variant_type] IN ('color', 'storage', 'ram'))
    );
    PRINT 'Bảng [product_variants] đã được tạo.';
END
GO


--8: coupons — Mã giảm giá

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[coupons]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[coupons] (
        [id]                INT             NOT NULL IDENTITY(1,1),
        [code]              NVARCHAR(50)    NOT NULL,
        [discount_type]     NVARCHAR(10)    NOT NULL,   -- percent | fixed
        [discount_value]    DECIMAL(10,2)   NOT NULL,   -- 10 = 10% hoặc 50000 = 50k
        [min_order_amount]  BIGINT          NOT NULL CONSTRAINT [DF_coupons_min_order] DEFAULT (0),
        [max_uses]          INT             NULL,        -- NULL = không giới hạn
        [used_count]        INT             NOT NULL CONSTRAINT [DF_coupons_used_count] DEFAULT (0),
        [expires_at]        DATETIME2       NULL,
        [is_active]         BIT             NOT NULL CONSTRAINT [DF_coupons_is_active] DEFAULT (1),

        CONSTRAINT [PK_coupons] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_coupons_code] UNIQUE ([code]),
        CONSTRAINT [CK_coupons_type] CHECK ([discount_type] IN ('percent', 'fixed')),
        CONSTRAINT [CK_coupons_value] CHECK ([discount_value] > 0)
    );
    PRINT 'Bảng [coupons] đã được tạo.';
END
GO


-- 9: orders — Đơn hàng

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[orders]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[orders] (
        [id]              INT           NOT NULL IDENTITY(1,1),
        [order_code]      NVARCHAR(20)  NOT NULL,       -- HXN-20250101-0001
        [user_id]         INT           NULL,            -- NULL = khách vãng lai
        [full_name]       NVARCHAR(100) NOT NULL,
        [email]           NVARCHAR(100) NOT NULL,
        [phone]           NVARCHAR(20)  NOT NULL,
        [address]         NVARCHAR(MAX) NOT NULL,
        [subtotal]        BIGINT        NOT NULL,
        [discount_amount] BIGINT        NOT NULL CONSTRAINT [DF_orders_discount] DEFAULT (0),
        [shipping_fee]    BIGINT        NOT NULL CONSTRAINT [DF_orders_shipping] DEFAULT (30000),
        [total_amount]    BIGINT        NOT NULL,
        [status]          NVARCHAR(20)  NOT NULL CONSTRAINT [DF_orders_status] DEFAULT ('pending'),
        [payment_method]  NVARCHAR(20)  NOT NULL CONSTRAINT [DF_orders_payment] DEFAULT ('cod'),
        [payment_status]  NVARCHAR(10)  NOT NULL CONSTRAINT [DF_orders_pay_status] DEFAULT ('unpaid'),
        [coupon_code]     NVARCHAR(50)  NULL,
        [note]            NVARCHAR(MAX) NULL,
        [created_at]      DATETIME2     NOT NULL CONSTRAINT [DF_orders_created_at] DEFAULT (GETDATE()),
        [updated_at]      DATETIME2     NULL,

        CONSTRAINT [PK_orders] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_orders_code] UNIQUE ([order_code]),
        CONSTRAINT [FK_orders_user] FOREIGN KEY ([user_id])
            REFERENCES [dbo].[users]([id]) ON DELETE SET NULL,
        CONSTRAINT [CK_orders_status] CHECK ([status] IN (
            'pending', 'confirmed', 'shipping', 'delivered', 'cancelled'
        )),
        CONSTRAINT [CK_orders_payment_method] CHECK ([payment_method] IN (
            'cod', 'bank_transfer', 'momo', 'vnpay'
        )),
        CONSTRAINT [CK_orders_payment_status] CHECK ([payment_status] IN (
            'unpaid', 'paid', 'refunded'
        ))
    );

    CREATE INDEX [IX_orders_user]       ON [dbo].[orders] ([user_id]);
    CREATE INDEX [IX_orders_status]     ON [dbo].[orders] ([status]);
    CREATE INDEX [IX_orders_created_at] ON [dbo].[orders] ([created_at] DESC);

    PRINT 'Bảng [orders] đã được tạo.';
END
GO


-- 10: order_items

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[order_items]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[order_items] (
        [id]            INT           NOT NULL IDENTITY(1,1),
        [order_id]      INT           NOT NULL,
        [product_id]    INT           NOT NULL,
        [variant_id]    INT           NULL,           -- NULL nếu không chọn biến thể
        [product_name]  NVARCHAR(200) NOT NULL,       -- Snapshot tên lúc đặt hàng
        [product_image] NVARCHAR(255) NULL,           -- Snapshot ảnh lúc đặt hàng
        [unit_price]    BIGINT        NOT NULL,       -- Giá lúc đặt hàng
        [quantity]      INT           NOT NULL,
        [total_price]   BIGINT        NOT NULL,       -- unit_price * quantity

        CONSTRAINT [PK_order_items] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [FK_order_items_order]   FOREIGN KEY ([order_id])
            REFERENCES [dbo].[orders]([id]) ON DELETE CASCADE,
        CONSTRAINT [FK_order_items_product] FOREIGN KEY ([product_id])
            REFERENCES [dbo].[products]([id]),
        CONSTRAINT [FK_order_items_variant] FOREIGN KEY ([variant_id])
            REFERENCES [dbo].[product_variants]([id]),
        CONSTRAINT [CK_order_items_qty] CHECK ([quantity] > 0)
    );

    CREATE INDEX [IX_order_items_order]   ON [dbo].[order_items] ([order_id]);
    CREATE INDEX [IX_order_items_product] ON [dbo].[order_items] ([product_id]);

    PRINT 'Bảng [order_items] đã được tạo.';
END
GO


--  11: reviews

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[reviews]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[reviews] (
        [id]              INT           NOT NULL IDENTITY(1,1),
        [product_id]      INT           NOT NULL,
        [user_id]         INT           NULL,          -- NULL = khách không đăng nhập
        [reviewer_name]   NVARCHAR(100) NOT NULL,
        [reviewer_avatar] NVARCHAR(255) NULL,
        [rating]          TINYINT       NOT NULL,      -- 1 đến 5 sao
        [title]           NVARCHAR(200) NULL,
        [content]         NVARCHAR(MAX) NULL,
        [is_approved]     BIT           NOT NULL CONSTRAINT [DF_reviews_approved] DEFAULT (1),
        [created_at]      DATETIME2     NOT NULL CONSTRAINT [DF_reviews_created_at] DEFAULT (GETDATE()),

        CONSTRAINT [PK_reviews] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [FK_reviews_product] FOREIGN KEY ([product_id])
            REFERENCES [dbo].[products]([id]) ON DELETE CASCADE,
        CONSTRAINT [FK_reviews_user] FOREIGN KEY ([user_id])
            REFERENCES [dbo].[users]([id]) ON DELETE SET NULL,
        CONSTRAINT [CK_reviews_rating] CHECK ([rating] BETWEEN 1 AND 5)
    );

    CREATE INDEX [IX_reviews_product] ON [dbo].[reviews] ([product_id]);

    PRINT 'Bảng [reviews] đã được tạo.';
END
GO


-- 12: news 

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[news]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[news] (
        [id]            INT           NOT NULL IDENTITY(1,1),
        [title]         NVARCHAR(300) NOT NULL,
        [slug]          NVARCHAR(300) NOT NULL,
        [summary]       NVARCHAR(MAX) NULL,
        [content]       NVARCHAR(MAX) NULL,
        [thumbnail_url] NVARCHAR(255) NULL,
        [author_id]     INT           NULL,
        [is_published]  BIT           NOT NULL CONSTRAINT [DF_news_is_published] DEFAULT (1),
        [published_at]  DATETIME2     NULL,
        [created_at]    DATETIME2     NOT NULL CONSTRAINT [DF_news_created_at] DEFAULT (GETDATE()),

        CONSTRAINT [PK_news] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [UQ_news_slug] UNIQUE ([slug]),
        CONSTRAINT [FK_news_author] FOREIGN KEY ([author_id])
            REFERENCES [dbo].[users]([id]) ON DELETE SET NULL
    );
    PRINT 'Bảng [news] đã được tạo.';
END
GO


-- 13: job_postings 

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[job_postings]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[job_postings] (
        [id]           INT           NOT NULL IDENTITY(1,1),
        [title]        NVARCHAR(200) NOT NULL,
        [department]   NVARCHAR(100) NULL,
        [location]     NVARCHAR(100) NULL,
        [job_type]     NVARCHAR(20)  NOT NULL CONSTRAINT [DF_job_type] DEFAULT ('full_time'),
        [description]  NVARCHAR(MAX) NULL,
        [requirements] NVARCHAR(MAX) NULL,
        [salary_range] NVARCHAR(100) NULL,   -- VD: 15 - 25 triệu
        [is_active]    BIT           NOT NULL CONSTRAINT [DF_job_is_active] DEFAULT (1),
        [deadline]     DATE          NULL,
        [created_at]   DATETIME2     NOT NULL CONSTRAINT [DF_job_created_at] DEFAULT (GETDATE()),

        CONSTRAINT [PK_job_postings] PRIMARY KEY CLUSTERED ([id] ASC),
        CONSTRAINT [CK_job_type] CHECK ([job_type] IN ('full_time', 'part_time', 'intern'))
    );
    PRINT 'Bảng [job_postings] đã được tạo.';
END
GO


-- 14: contact_messages 

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[contact_messages]') AND type = N'U')
BEGIN
    CREATE TABLE [dbo].[contact_messages] (
        [id]         INT           NOT NULL IDENTITY(1,1),
        [full_name]  NVARCHAR(100) NOT NULL,
        [email]      NVARCHAR(100) NOT NULL,
        [phone]      NVARCHAR(20)  NULL,
        [subject]    NVARCHAR(200) NULL,
        [message]    NVARCHAR(MAX) NOT NULL,
        [is_read]    BIT           NOT NULL CONSTRAINT [DF_contact_is_read] DEFAULT (0),
        [created_at] DATETIME2     NOT NULL CONSTRAINT [DF_contact_created_at] DEFAULT (GETDATE()),

        CONSTRAINT [PK_contact_messages] PRIMARY KEY CLUSTERED ([id] ASC)
    );
    PRINT 'Bảng [contact_messages] đã được tạo.';
END
GO


-- TRIGGER: Tự động cập nhật rating_avg và rating_count
-- khi có review mới được thêm / xóa

CREATE OR ALTER TRIGGER [trg_update_product_rating]
ON [dbo].[reviews]
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- Lấy product_id bị ảnh hưởng (từ cả inserted và deleted)
    DECLARE @affected_ids TABLE ([product_id] INT);
    INSERT INTO @affected_ids SELECT DISTINCT [product_id] FROM inserted;
    INSERT INTO @affected_ids SELECT DISTINCT [product_id] FROM deleted;

    -- Cập nhật rating_avg và rating_count cho từng sản phẩm
    UPDATE p
    SET
        p.[rating_avg]   = ISNULL(stats.[avg_rating], 0),
        p.[rating_count] = ISNULL(stats.[cnt], 0)
    FROM [dbo].[products] p
    INNER JOIN @affected_ids a ON a.[product_id] = p.[id]
    LEFT JOIN (
        SELECT
            [product_id],
            CAST(AVG(CAST([rating] AS DECIMAL(5,2))) AS DECIMAL(3,2)) AS [avg_rating],
            COUNT(*) AS [cnt]
        FROM [dbo].[reviews]
        WHERE [is_approved] = 1
        GROUP BY [product_id]
    ) stats ON stats.[product_id] = p.[id];
END
GO
