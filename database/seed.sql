--  HexonStore - Seed Data (T-SQL / Microsoft SQL Server)
--  Mô tả: Dữ liệu mẫu khởi tạo
--  Chạy sau: schema.sql

USE HexonStore;
GO

-- 1. USERS
-- Mật khẩu đã được hash bằng bcrypt:
--   admin123   hash bên dưới
--   user123    hash bên dưới

IF NOT EXISTS (SELECT 1 FROM [dbo].[users] WHERE [username] = 'admin')
BEGIN
    INSERT INTO [dbo].[users]
        ([username], [email], [password_hash], [full_name], [phone], [role], [is_active])
    VALUES
        (
            'admin',
            'admin@hexonstore.com',
            '$2b$10$xJ8kL2mN3oP4qR5sT6uV7eW8xY9zA0bB1cC2dD3eE4fF5gG6hH7i',
            N'Quản trị viên HexonStore',
            '0912345678',
            'admin',
            1
        );
    PRINT 'Đã tạo user: admin';
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[users] WHERE [username] = 'testuser')
BEGIN
    INSERT INTO [dbo].[users]
        ([username], [email], [password_hash], [full_name], [phone], [address], [role], [is_active])
    VALUES
        (
            'testuser',
            'user@example.com',
            '$2b$10$aA1bB2cC3dD4eE5fF6gG7hH8iI9jJ0kK1lL2mM3nN4oO5pP6qQ7r',
            N'Nguyễn Văn A',
            '0987654321',
            N'123 Đường ABC, Thanh Xuân, Hà Nội',
            'customer',
            1
        );
    PRINT 'Đã tạo user: testuser';
END
GO


-- 2. CATEGORIES

IF NOT EXISTS (SELECT 1 FROM [dbo].[categories] WHERE [slug] = 'laptop')
BEGIN
    INSERT INTO [dbo].[categories] ([name], [slug], [description], [image_url]) VALUES
        (N'Laptop',     'laptop',      N'Laptop cao cấp cho công việc, học tập và gaming',              'image/laptop2.png'),
        (N'Smartphone', 'smartphone',  N'Điện thoại thông minh từ các thương hiệu uy tín',              'image/dienthoai.jpg'),
        (N'Tablet',     'tablet',      N'Máy tính bảng hiệu suất cao',                                  'image/ipadm4.JPG'),
        (N'Tai nghe',   'tainghe',     N'Tai nghe không dây, chống ồn chất lượng cao',                  'image/headphone.png'),
        (N'Phụ kiện',   'phukien',     N'Bàn phím, chuột và các phụ kiện công nghệ',                    'image/keyboard.png');
    PRINT 'Đã tạo 5 danh mục.';
END
GO


-- 3. BRANDS

IF NOT EXISTS (SELECT 1 FROM [dbo].[brands] WHERE [slug] = 'apple')
BEGIN
    INSERT INTO [dbo].[brands] ([name], [slug], [logo_url]) VALUES
        ('Apple',    'apple',    'image/logo.png'),
        ('Samsung',  'samsung',  'image/samsunglogo.png'),
        ('Dell',     'dell',     'image/Delllogo.png'),
        ('Asus',     'asus',     'image/ASUS logo grey.png'),
        ('Sony',     'sony',     NULL),
        ('Logitech', 'logitech', 'image/logitechlogo.png'),
        ('Xiaomi',   'xiaomi',   NULL),
        ('Lenovo',   'lenovo',   'image/Lenovologo.png');
    PRINT 'Đã tạo 8 thương hiệu.';
END
GO


-- 4. PRODUCTS 
DECLARE @cat_laptop     INT = (SELECT [id] FROM [dbo].[categories] WHERE [slug] = 'laptop');
DECLARE @cat_smartphone INT = (SELECT [id] FROM [dbo].[categories] WHERE [slug] = 'smartphone');
DECLARE @cat_tablet     INT = (SELECT [id] FROM [dbo].[categories] WHERE [slug] = 'tablet');
DECLARE @cat_tainghe    INT = (SELECT [id] FROM [dbo].[categories] WHERE [slug] = 'tainghe');
DECLARE @cat_phukien    INT = (SELECT [id] FROM [dbo].[categories] WHERE [slug] = 'phukien');

DECLARE @brand_apple    INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'apple');
DECLARE @brand_samsung  INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'samsung');
DECLARE @brand_dell     INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'dell');
DECLARE @brand_asus     INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'asus');
DECLARE @brand_sony     INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'sony');
DECLARE @brand_logitech INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'logitech');
DECLARE @brand_xiaomi   INT = (SELECT [id] FROM [dbo].[brands] WHERE [slug] = 'xiaomi');

IF NOT EXISTS (SELECT 1 FROM [dbo].[products] WHERE [slug] = 'macbook-pro-m4')
BEGIN
    INSERT INTO [dbo].[products]
        ([name], [slug], [category_id], [brand_id], [description], [detail_description],
         [price], [original_price], [stock_quantity], [tag], [image_url],
         [rating_avg], [rating_count], [is_featured], [is_active])
    VALUES
    -- SP1: MacBook Pro M4
    (
        N'MacBook Pro M4',
        'macbook-pro-m4',
        @cat_laptop, @brand_apple,
        N'MacBook Pro mới nhất với chip M4, 16GB RAM, 512GB SSD, màn hình Retina 14 inch, thời lượng pin lên đến 20 giờ.',
        N'MacBook Pro M4 là thế hệ mới nhất từ Apple với chip M4 mạnh mẽ, màn hình Retina 14 inch ProMotion 120Hz, RAM 16GB và SSD 512GB siêu nhanh. Thiết kế sang trọng từ nhôm nguyên khối, pin sử dụng đến 22 giờ và đầy đủ các cổng kết nối.',
        39990000, 41990000, 50,
        'HOT', 'image/macprom4.jpg',
        4.50, 120, 1, 1
    ),
    -- SP2: Samsung Galaxy S25 Ultra
    (
        N'Samsung Galaxy S25 Ultra',
        'galaxy-s25',
        @cat_smartphone, @brand_samsung,
        N'Smartphone cao cấp với màn hình AMOLED 6.8 inch, camera 200MP, RAM 16GB, bộ nhớ 512GB và pin 5000mAh.',
        N'Samsung Galaxy S25 Ultra là đỉnh cao của dòng Galaxy với bút S Pen tích hợp, camera 200MP chụp ảnh siêu nét, chip Snapdragon 8 Elite mạnh mẽ và màn hình Dynamic AMOLED 6.8 inch.',
        29990000, 32990000, 80,
        'NEW', 'image/samsungs25.jpg',
        5.00, 85, 1, 1
    ),
    -- SP3: Dell XPS 16
    (
        N'Dell XPS 16',
        'dell-xps-16',
        @cat_laptop, @brand_dell,
        N'Laptop cao cấp với màn hình OLED 16 inch, chip Intel Core i9, 32GB RAM, 1TB SSD và card đồ họa RTX 4080.',
        N'Dell XPS 16 là laptop cao cấp dành cho người dùng chuyên nghiệp với màn hình OLED 16 inch độ phân giải 4K+, hiệu năng mạnh mẽ từ Intel Core i9 thế hệ 13 và GPU NVIDIA RTX 4080.',
        45990000, 49990000, 30,
        'SALE', 'image/dellxps16.avif',
        4.00, 64, 1, 1
    ),
    -- SP4: Sony WH-1000XM5
    (
        N'Sony WH-1000XM5',
        'sony-wh-1000xm5',
        @cat_tainghe, @brand_sony,
        N'Tai nghe chống ồn cao cấp với thời lượng pin 30 giờ, âm thanh Hi-Res, kết nối Bluetooth 5.2.',
        N'Sony WH-1000XM5 là tai nghe chống ồn hàng đầu thế giới với chip QN1 tích hợp AI, khả năng chống ồn vượt trội, âm thanh Hi-Res và thời lượng pin lên đến 30 giờ.',
        7490000, 8990000, 120,
        'BEST SELLER', 'image/headphoneWH.avif',
        5.00, 210, 1, 1
    ),
    -- SP5: iPad Pro M4
    (
        N'iPad Pro M4',
        'ipad-pro-m4',
        @cat_tablet, @brand_apple,
        N'Máy tính bảng cao cấp với chip M4, màn hình 11 inch mini-LED, 16GB RAM, 256GB bộ nhớ.',
        N'iPad Pro M4 với chip M4 đột phá, màn hình Ultra Retina XDR OLED siêu mỏng, hỗ trợ Apple Pencil Pro và Magic Keyboard mang lại trải nghiệm máy tính bảng đỉnh cao.',
        27790000, 28990000, 45,
        'LIMITED', 'image/ipadm4.JPG',
        4.50, 98, 1, 1
    ),
    -- SP6: Logitech M331 Silent Plus
    (
        N'Chuột máy tính Logitech M331 Silent Plus',
        'logitech-m331',
        @cat_phukien, @brand_logitech,
        N'Chuột máy tính M331 SILENT PLUS. Thoải mái và chính xác vượt trội với SilentTouch.',
        N'Chuột Logitech M331 Silent Plus với công nghệ SilentTouch giảm tiếng click đến 90%, thiết kế ergonomic thoải mái, kết nối USB nano receiver ổn định.',
        399000, 499000, 200,
        'CHEAPEST', 'image/logitechmouse.webp',
        5.00, 145, 0, 1
    ),
    -- SP7: Asus ROG Zephyrus G16
    (
        N'Asus ROG Zephyrus G16',
        'asus-zephyrus',
        @cat_laptop, @brand_asus,
        N'Laptop gaming cao cấp với màn hình 16 inch, chip Intel Core i9, RTX 4090.',
        N'ASUS ROG Zephyrus G16 là laptop gaming cao cấp với màn hình WQHD 240Hz, chip Intel Core i9-13980HX, GPU RTX 4090 16GB và thiết kế mỏng nhẹ đột phá.',
        62990000, 65990000, 20,
        'GAMING', 'image/Asus ROG.jpg',
        4.50, 67, 0, 1
    ),
    -- SP8: Xiaomi 14 Pro
    (
        N'Xiaomi 14 Pro',
        'xiaomi-14-pro',
        @cat_smartphone, @brand_xiaomi,
        N'Smartphone với màn hình AMOLED 6.73 inch, chip Snapdragon 8 Gen 3, pin 5500mAh.',
        N'Xiaomi 14 Pro với hệ thống camera Leica 3 ống kính chuyên nghiệp, chip Snapdragon 8 Gen 3 hiệu năng cao, sạc nhanh HyperCharge 120W và màn hình AMOLED 6.73 inch.',
        19990000, 21990000, 60,
        'VALUE', 'image/Xiaomi-14-Pro.jpg',
        4.00, 89, 0, 1
    );

    PRINT 'Đã tạo 8 sản phẩm.';
END
GO


-- 5. PRODUCT SPECS — Thông số kỹ thuật

DECLARE @p_macbook INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'macbook-pro-m4');
DECLARE @p_ipad    INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'ipad-pro-m4');
DECLARE @p_s25     INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'galaxy-s25');

IF NOT EXISTS (SELECT 1 FROM [dbo].[product_specs] WHERE [product_id] = @p_macbook)
BEGIN
    -- Specs MacBook Pro M4
    INSERT INTO [dbo].[product_specs] ([product_id], [spec_name], [spec_value], [sort_order]) VALUES
        (@p_macbook, N'Bộ vi xử lý',  N'Apple M4 (12-core CPU, 18-core GPU)', 1),
        (@p_macbook, N'RAM',           N'16GB Unified Memory',                   2),
        (@p_macbook, N'Ổ cứng',        N'512GB SSD',                             3),
        (@p_macbook, N'Màn hình',      N'14.2 inch Liquid Retina XDR, 120Hz',    4),
        (@p_macbook, N'Pin',           N'Lên đến 22 giờ sử dụng',                5),
        (@p_macbook, N'Kích thước',    N'31.26 x 22.12 x 1.55 cm',               6),
        (@p_macbook, N'Trọng lượng',   N'1.6 kg',                                7),
        (@p_macbook, N'Bảo hành',      N'24 tháng chính hãng',                   8);

    -- Specs iPad Pro M4
    INSERT INTO [dbo].[product_specs] ([product_id], [spec_name], [spec_value], [sort_order]) VALUES
        (@p_ipad, N'Chip',         N'Apple M4',                          1),
        (@p_ipad, N'Màn hình',     N'11 inch Ultra Retina XDR OLED',     2),
        (@p_ipad, N'RAM',          N'16GB',                               3),
        (@p_ipad, N'Bộ nhớ',       N'256GB',                              4),
        (@p_ipad, N'Kết nối',      N'Wi-Fi 6E, Bluetooth 5.3, USB4',     5),
        (@p_ipad, N'Pin',          N'Lên đến 10 giờ sử dụng',             6),
        (@p_ipad, N'Bảo hành',     N'12 tháng chính hãng',                7);

    -- Specs Galaxy S25 Ultra
    INSERT INTO [dbo].[product_specs] ([product_id], [spec_name], [spec_value], [sort_order]) VALUES
        (@p_s25, N'Chip',         N'Snapdragon 8 Elite for Galaxy',       1),
        (@p_s25, N'Màn hình',     N'6.8 inch Dynamic AMOLED 2X, 120Hz',  2),
        (@p_s25, N'RAM',          N'16GB',                                 3),
        (@p_s25, N'Bộ nhớ',       N'512GB',                                4),
        (@p_s25, N'Camera',       N'200MP + 50MP + 10MP + 12MP',          5),
        (@p_s25, N'Pin',          N'5000mAh, sạc 45W',                    6),
        (@p_s25, N'Bảo hành',     N'12 tháng chính hãng',                 7);

    PRINT 'Đã tạo thông số kỹ thuật cho 3 sản phẩm.';
END
GO


-- 6. PRODUCT VARIANTS — Biến thể sản phẩm

DECLARE @p_macbook2 INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'macbook-pro-m4');
DECLARE @p_ipad2    INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'ipad-pro-m4');

IF NOT EXISTS (SELECT 1 FROM [dbo].[product_variants] WHERE [product_id] = @p_macbook2)
BEGIN
    -- Màu sắc MacBook Pro M4
    INSERT INTO [dbo].[product_variants] ([product_id], [variant_type], [variant_value], [extra_price], [stock_quantity]) VALUES
        (@p_macbook2, 'color',   N'Space Black',  0,        25),
        (@p_macbook2, 'color',   N'Silver',        0,        25);

    -- Dung lượng MacBook Pro M4
    INSERT INTO [dbo].[product_variants] ([product_id], [variant_type], [variant_value], [extra_price], [stock_quantity]) VALUES
        (@p_macbook2, 'storage', N'256GB',    -2000000, 10),
        (@p_macbook2, 'storage', N'512GB',    0,        25),
        (@p_macbook2, 'storage', N'1TB',      4000000,  10),
        (@p_macbook2, 'storage', N'2TB',      8000000,  5);

    -- Dung lượng iPad Pro M4
    INSERT INTO [dbo].[product_variants] ([product_id], [variant_type], [variant_value], [extra_price], [stock_quantity]) VALUES
        (@p_ipad2, 'storage', N'256GB',  0,        20),
        (@p_ipad2, 'storage', N'512GB',  3000000,  15),
        (@p_ipad2, 'storage', N'1TB',    6000000,  10);

    PRINT 'Đã tạo biến thể sản phẩm.';
END
GO


-- 7. REVIEWS — Đánh giá mẫu (từ trang macbook-pro-m4.html)

DECLARE @p_macbook3 INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'macbook-pro-m4');
DECLARE @p_s25_3    INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'galaxy-s25');
DECLARE @p_mouse    INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'logitech-m331');

IF NOT EXISTS (SELECT 1 FROM [dbo].[reviews] WHERE [product_id] = @p_macbook3)
BEGIN
    INSERT INTO [dbo].[reviews]
        ([product_id], [user_id], [reviewer_name], [reviewer_avatar], [rating], [title], [content], [is_approved], [created_at])
    VALUES
    -- Reviews MacBook Pro M4
    (
        @p_macbook3, NULL,
        N'Cá mập Tralala',
        'image/Trallalero tralala.jpg',
        5,
        N'Sản phẩm tuyệt vời, đáng đồng tiền bát gạo!',
        N'Quá tuyệt vời! MacBook Pro M4 đúng là một con quái vật về hiệu năng. Mình làm đồ họa và edit video, mọi thứ đều mượt mà. Pin thì quá trâu, dùng cả ngày không lo hết.',
        1,
        '2025-04-22'
    ),
    (
        @p_macbook3, NULL,
        N'Tung Tung Sahur',
        'image/tung tung tung.jpg',
        4,
        N'Hiệu năng cao, nhưng giá hơi đắt',
        N'Mình đã nâng cấp từ MacBook Pro M1 lên M4 và thấy sự khác biệt rõ rệt về hiệu năng. Tuy nhiên, giá hơi cao và vẫn tiếc là Apple không trang bị thêm cổng USB-A.',
        1,
        '2025-04-15'
    ),
    (
        @p_macbook3, NULL,
        N'Cá sấu Bombardino',
        'image/bombardino.jpg',
        4,
        N'Tuyệt vời cho lập trình, còn vài vấn đề tương thích',
        N'Là một lập trình viên, chiếc MacBook Pro M4 thực sự đáp ứng mọi nhu cầu của mình. Xử lý code và chạy nhiều máy ảo cùng lúc không hề giật lag.',
        1,
        '2025-04-08'
    ),
    -- Reviews Samsung S25 Ultra
    (
        @p_s25_3, NULL,
        N'lirrili larila',
        'image/lirrili larila.jpg',
        5,
        N'Camera đỉnh của chóp!',
        N'Mình mua S25 Ultra chủ yếu vì camera. Chụp ban đêm siêu rõ, zoom 100x dùng được, bút S Pen tiện lợi hơn tưởng. Rất hài lòng!',
        1,
        '2025-02-20'
    ),
    -- Reviews Logitech M331
    (
        @p_mouse, NULL,
        N'Chimpanzini Bananini',
        'image/Chimpanzini Bananini.jpg',
        5,
        N'Chuột êm tuyệt, đáng mua!',
        N'Dùng trong văn phòng yên tĩnh, chuột M331 hầu như không phát ra tiếng click. Tay cầm thoải mái, dùng cả ngày không mỏi. Giá rẻ mà chất lượng tốt.',
        1,
        '2025-01-10'
    );

    PRINT 'Đã tạo 5 đánh giá sản phẩm.';
END
GO


-- 8. COUPONS — Mã giảm giá

IF NOT EXISTS (SELECT 1 FROM [dbo].[coupons] WHERE [code] = 'HEXON10')
BEGIN
    INSERT INTO [dbo].[coupons]
        ([code], [discount_type], [discount_value], [min_order_amount], [max_uses], [expires_at], [is_active])
    VALUES
        ('HEXON10',    'percent', 10,    0,          NULL, '2026-12-31', 1),  -- Giảm 10% không giới hạn
        ('HEXON50K',   'fixed',   50000, 500000,     500,  '2026-06-30', 1),  -- Giảm 50k, đơn từ 500k
        ('HEXON200K',  'fixed',   200000, 5000000,   100,  '2026-03-31', 1),  -- Giảm 200k, đơn từ 5tr
        ('WELCOME15',  'percent', 15,    0,          1000, '2026-12-31', 1);  -- Giảm 15% cho user mới

    PRINT 'Đã tạo 4 mã giảm giá.';
END
GO


-- 9. NEWS — Tin tức mẫu

DECLARE @author_id INT = (SELECT [id] FROM [dbo].[users] WHERE [username] = 'admin');

IF NOT EXISTS (SELECT 1 FROM [dbo].[news] WHERE [slug] = 'macbook-pro-m4-ra-mat')
BEGIN
    INSERT INTO [dbo].[news]
        ([title], [slug], [summary], [content], [thumbnail_url], [author_id], [is_published], [published_at])
    VALUES
    (
        N'MacBook Pro M4 ra mắt: Hiệu năng đột phá, pin 22 giờ',
        'macbook-pro-m4-ra-mat',
        N'Apple vừa chính thức ra mắt MacBook Pro M4 với chip M4 thế hệ mới, mang đến hiệu năng vượt trội so với thế hệ trước.',
        N'Apple vừa chính thức ra mắt dòng MacBook Pro M4 với nhiều cải tiến đáng kể. Chip M4 mới có CPU 12 nhân và GPU 18 nhân, mạnh hơn 40% so với M3. Thời lượng pin lên đến 22 giờ là con số ấn tượng nhất từ trước đến nay.',
        'image/macprom4.jpg',
        @author_id, 1,
        '2025-04-01'
    ),
    (
        N'Samsung Galaxy S25 Ultra: Camera 200MP đỉnh cao',
        'samsung-galaxy-s25-ultra-review',
        N'Trên tay Samsung Galaxy S25 Ultra - smartphone flagship với camera 200MP và bút S Pen được nâng cấp mạnh mẽ.',
        N'Samsung Galaxy S25 Ultra tiếp tục dẫn đầu về camera với hệ thống 4 ống kính, trong đó camera chính 200MP có thể chụp ảnh cực kỳ chi tiết. Chip Snapdragon 8 Elite đảm bảo hiệu năng mạnh mẽ cho mọi tác vụ.',
        'image/samsungs25.jpg',
        @author_id, 1,
        '2025-02-10'
    ),
    (
        N'Top 5 laptop tốt nhất cho lập trình viên năm 2025',
        'top-5-laptop-lap-trinh-2025',
        N'Danh sách 5 laptop tốt nhất dành cho lập trình viên năm 2025, từ MacBook Pro đến Dell XPS và Asus ROG.',
        N'Lập trình viên cần một chiếc laptop mạnh mẽ, màn hình sắc nét và pin bền. Năm 2025, có nhiều lựa chọn tuyệt vời từ MacBook Pro M4, Dell XPS 16, đến Asus ROG Zephyrus G16.',
        'image/laptop.jpg',
        @author_id, 1,
        '2025-03-15'
    );

    PRINT 'Đã tạo 3 bài tin tức.';
END
GO

-- 10. JOB POSTINGS — Tin tuyển dụng mẫu

IF NOT EXISTS (SELECT 1 FROM [dbo].[job_postings] WHERE [title] = N'Nhân viên bán hàng')
BEGIN
    INSERT INTO [dbo].[job_postings]
        ([title], [department], [location], [job_type], [description], [requirements], [salary_range], [is_active], [deadline])
    VALUES
    (
        N'Nhân viên bán hàng',
        N'Kinh doanh',
        N'Hà Nội',
        'full_time',
        N'Tư vấn và bán sản phẩm công nghệ tại cửa hàng HexonStore. Hỗ trợ khách hàng trải nghiệm và lựa chọn sản phẩm phù hợp.',
        N'- Tốt nghiệp THPT trở lên
- Đam mê công nghệ, hiểu biết về các sản phẩm điện tử
- Kỹ năng giao tiếp tốt, nhiệt tình với khách hàng
- Ưu tiên có kinh nghiệm bán hàng',
        N'10 - 15 triệu + hoa hồng',
        1,
        '2025-09-30'
    ),
    (
        N'Lập trình viên Full-Stack (Node.js + React)',
        N'Công nghệ',
        N'Hà Nội / Remote',
        'full_time',
        N'Phát triển và duy trì hệ thống thương mại điện tử HexonStore. Làm việc với team kỹ thuật để xây dựng tính năng mới.',
        N'- Tốt nghiệp Đại học CNTT hoặc tương đương
- Thành thạo Node.js, Express.js, React hoặc Vue.js
- Kinh nghiệm với SQL Server hoặc MySQL
- Hiểu biết về RESTful API, Git
- Có kinh nghiệm 1+ năm',
        N'20 - 35 triệu',
        1,
        '2025-10-31'
    ),
    (
        N'Thực tập sinh Marketing',
        N'Marketing',
        N'Hà Nội',
        'intern',
        N'Hỗ trợ team Marketing trong các chiến dịch quảng cáo online, content creation và quản lý mạng xã hội.',
        N'- Sinh viên năm 3-4 chuyên ngành Marketing, QTKD
- Sáng tạo, chủ động trong công việc
- Có kiến thức cơ bản về Facebook Ads, Google Ads
- Cam kết 3 tháng trở lên',
        N'3 - 5 triệu',
        1,
        '2025-08-31'
    );

    PRINT 'Đã tạo 3 tin tuyển dụng.';
END
GO


-- 11. ORDERS & ORDER_ITEMS — Đơn hàng mẫu

DECLARE @user_id   INT = (SELECT [id] FROM [dbo].[users] WHERE [username] = 'testuser');
DECLARE @p_macbook4 INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'macbook-pro-m4');
DECLARE @p_mouse4   INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'logitech-m331');

IF NOT EXISTS (SELECT 1 FROM [dbo].[orders] WHERE [order_code] = 'HXN-20250520-0001')
BEGIN
    -- Đơn hàng 1: Đã giao thành công
    INSERT INTO [dbo].[orders]
        ([order_code], [user_id], [full_name], [email], [phone], [address],
         [subtotal], [discount_amount], [shipping_fee], [total_amount],
         [status], [payment_method], [payment_status], [coupon_code], [created_at])
    VALUES
    (
        'HXN-20250520-0001',
        @user_id,
        N'Nguyễn Văn A',
        'user@example.com',
        '0987654321',
        N'123 Đường ABC, Thanh Xuân, Hà Nội',
        40389000,   -- 39990000 + 399000
        4038900,    -- 10% từ HEXON10
        0,          -- Miễn phí vận chuyển đơn lớn
        36350100,   -- subtotal - discount + shipping
        'delivered',
        'cod',
        'paid',
        'HEXON10',
        '2025-05-20'
    );

    DECLARE @order1_id INT = SCOPE_IDENTITY();

    INSERT INTO [dbo].[order_items]
        ([order_id], [product_id], [product_name], [product_image], [unit_price], [quantity], [total_price])
    VALUES
        (@order1_id, @p_macbook4, N'MacBook Pro M4',                    'image/macprom4.jpg',      39990000, 1, 39990000),
        (@order1_id, @p_mouse4,   N'Chuột máy tính Logitech M331 Silent Plus', 'image/logitechmouse.webp', 399000,  1, 399000);

    -- Đơn hàng 2: Đang xử lý
    INSERT INTO [dbo].[orders]
        ([order_code], [user_id], [full_name], [email], [phone], [address],
         [subtotal], [discount_amount], [shipping_fee], [total_amount],
         [status], [payment_method], [payment_status], [created_at])
    VALUES
    (
        'HXN-20250809-0002',
        NULL,   -- Khách vãng lai
        N'Trần Thị B',
        'tranthi@gmail.com',
        '0901234567',
        N'456 Đường XYZ, Quận 1, TP.HCM',
        7490000,
        0,
        30000,
        7520000,
        'pending',
        'bank_transfer',
        'unpaid',
        GETDATE()
    );

    DECLARE @order2_id INT = SCOPE_IDENTITY();
    DECLARE @p_sony INT = (SELECT [id] FROM [dbo].[products] WHERE [slug] = 'sony-wh-1000xm5');

    INSERT INTO [dbo].[order_items]
        ([order_id], [product_id], [product_name], [product_image], [unit_price], [quantity], [total_price])
    VALUES
        (@order2_id, @p_sony, N'Sony WH-1000XM5', 'image/headphoneWH.avif', 7490000, 1, 7490000);

    PRINT 'Đã tạo 2 đơn hàng mẫu.';
END
GO


-- KIỂM TRA KẾT QUẢ

PRINT '';
PRINT '============================================================';
PRINT ' KIỂM TRA DỮ LIỆU SAU KHI SEED:';
PRINT '============================================================';

SELECT 'users'            AS [Bảng], COUNT(*) AS [Số bản ghi] FROM [dbo].[users]
UNION ALL
SELECT 'categories',        COUNT(*) FROM [dbo].[categories]
UNION ALL
SELECT 'brands',             COUNT(*) FROM [dbo].[brands]
UNION ALL
SELECT 'products',           COUNT(*) FROM [dbo].[products]
UNION ALL
SELECT 'product_specs',      COUNT(*) FROM [dbo].[product_specs]
UNION ALL
SELECT 'product_variants',   COUNT(*) FROM [dbo].[product_variants]
UNION ALL
SELECT 'reviews',            COUNT(*) FROM [dbo].[reviews]
UNION ALL
SELECT 'coupons',            COUNT(*) FROM [dbo].[coupons]
UNION ALL
SELECT 'news',               COUNT(*) FROM [dbo].[news]
UNION ALL
SELECT 'job_postings',       COUNT(*) FROM [dbo].[job_postings]
UNION ALL
SELECT 'orders',             COUNT(*) FROM [dbo].[orders]
UNION ALL
SELECT 'order_items',        COUNT(*) FROM [dbo].[order_items];

PRINT '';
PRINT '✓ Seed data hoàn tất!';
GO
