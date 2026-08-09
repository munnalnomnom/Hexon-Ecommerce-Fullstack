# HexonStore — Entity Relationship Diagram (ERD)

> Phiên bản: 1.0 | Database: Microsoft SQL Server | Charset: Vietnamese_CI_AS

---

## ERD Tổng quan (Mermaid)

```mermaid
erDiagram

    %% ─── USERS ───────────────────────────────────────────
    users {
        int         id              PK
        nvarchar    username        UK
        nvarchar    email           UK
        nvarchar    password_hash
        nvarchar    full_name
        nvarchar    phone
        nvarchar    address
        nvarchar    role
        nvarchar    avatar_url
        bit         is_active
        datetime2   created_at
        datetime2   updated_at
    }

    %% ─── CATEGORIES ─────────────────────────────────────
    categories {
        int         id          PK
        nvarchar    name
        nvarchar    slug        UK
        nvarchar    description
        nvarchar    image_url
    }

    %% ─── BRANDS ─────────────────────────────────────────
    brands {
        int         id          PK
        nvarchar    name
        nvarchar    slug        UK
        nvarchar    logo_url
    }

    %% ─── PRODUCTS ────────────────────────────────────────
    products {
        int         id                  PK
        nvarchar    name
        nvarchar    slug                UK
        int         category_id         FK
        int         brand_id            FK
        nvarchar    description
        nvarchar    detail_description
        bigint      price
        bigint      original_price
        int         stock_quantity
        nvarchar    tag
        nvarchar    image_url
        decimal     rating_avg
        int         rating_count
        bit         is_featured
        bit         is_active
        datetime2   created_at
    }

    %% ─── PRODUCT_IMAGES ──────────────────────────────────
    product_images {
        int         id          PK
        int         product_id  FK
        nvarchar    image_url
        int         sort_order
    }

    %% ─── PRODUCT_SPECS ───────────────────────────────────
    product_specs {
        int         id          PK
        int         product_id  FK
        nvarchar    spec_name
        nvarchar    spec_value
        int         sort_order
    }

    %% ─── PRODUCT_VARIANTS ────────────────────────────────
    product_variants {
        int         id              PK
        int         product_id      FK
        nvarchar    variant_type
        nvarchar    variant_value
        bigint      extra_price
        int         stock_quantity
    }

    %% ─── COUPONS ─────────────────────────────────────────
    coupons {
        int         id                  PK
        nvarchar    code                UK
        nvarchar    discount_type
        decimal     discount_value
        bigint      min_order_amount
        int         max_uses
        int         used_count
        datetime2   expires_at
        bit         is_active
    }

    %% ─── ORDERS ──────────────────────────────────────────
    orders {
        int         id              PK
        nvarchar    order_code      UK
        int         user_id         FK
        nvarchar    full_name
        nvarchar    email
        nvarchar    phone
        nvarchar    address
        bigint      subtotal
        bigint      discount_amount
        bigint      shipping_fee
        bigint      total_amount
        nvarchar    status
        nvarchar    payment_method
        nvarchar    payment_status
        nvarchar    coupon_code
        nvarchar    note
        datetime2   created_at
        datetime2   updated_at
    }

    %% ─── ORDER_ITEMS ─────────────────────────────────────
    order_items {
        int         id              PK
        int         order_id        FK
        int         product_id      FK
        int         variant_id      FK
        nvarchar    product_name
        nvarchar    product_image
        bigint      unit_price
        int         quantity
        bigint      total_price
    }

    %% ─── REVIEWS ─────────────────────────────────────────
    reviews {
        int         id              PK
        int         product_id      FK
        int         user_id         FK
        nvarchar    reviewer_name
        nvarchar    reviewer_avatar
        tinyint     rating
        nvarchar    title
        nvarchar    content
        bit         is_approved
        datetime2   created_at
    }

    %% ─── NEWS ────────────────────────────────────────────
    news {
        int         id              PK
        nvarchar    title
        nvarchar    slug            UK
        nvarchar    summary
        nvarchar    content
        nvarchar    thumbnail_url
        int         author_id       FK
        bit         is_published
        datetime2   published_at
        datetime2   created_at
    }

    %% ─── JOB_POSTINGS ────────────────────────────────────
    job_postings {
        int         id              PK
        nvarchar    title
        nvarchar    department
        nvarchar    location
        nvarchar    job_type
        nvarchar    description
        nvarchar    requirements
        nvarchar    salary_range
        bit         is_active
        date        deadline
        datetime2   created_at
    }

    %% ─── CONTACT_MESSAGES ────────────────────────────────
    contact_messages {
        int         id          PK
        nvarchar    full_name
        nvarchar    email
        nvarchar    phone
        nvarchar    subject
        nvarchar    message
        bit         is_read
        datetime2   created_at
    }

    %% ─── QUAN HỆ ─────────────────────────────────────────

    categories      ||--o{    products        : "thuộc danh mục"
    brands          ||--o{    products        : "thuộc thương hiệu"
    products        ||--o{    product_images  : "có nhiều ảnh"
    products        ||--o{    product_specs   : "có thông số"
    products        ||--o{    product_variants: "có biến thể"
    products        ||--o{    reviews         : "có đánh giá"
    products        ||--o{    order_items     : "xuất hiện trong đơn"

    users           ||--o{    orders          : "đặt hàng"
    users           ||--o{    reviews         : "viết đánh giá"
    users           ||--o{    news            : "là tác giả"

    orders          ||--|{    order_items     : "chứa sản phẩm"
    product_variants||--o{    order_items     : "chỉ định biến thể"
```

---

## Mô tả quan hệ giữa các bảng

| Quan hệ | Loại | Ghi chú |
|---|---|---|
| `categories` → `products` | 1 : N | Một danh mục có nhiều sản phẩm |
| `brands` → `products` | 1 : N | Một thương hiệu có nhiều sản phẩm |
| `products` → `product_images` | 1 : N | Một sản phẩm có nhiều ảnh phụ |
| `products` → `product_specs` | 1 : N | Một sản phẩm có nhiều thông số kỹ thuật |
| `products` → `product_variants` | 1 : N | Một sản phẩm có nhiều biến thể (màu, dung lượng) |
| `products` → `reviews` | 1 : N | Một sản phẩm có nhiều đánh giá |
| `users` → `orders` | 1 : N | Một user có nhiều đơn hàng (`SET NULL` khi xóa user) |
| `users` → `reviews` | 1 : N | Một user viết nhiều đánh giá |
| `users` → `news` | 1 : N | Một admin viết nhiều bài tin tức |
| `orders` → `order_items` | 1 : N | Một đơn hàng có nhiều sản phẩm |
| `product_variants` → `order_items` | 1 : N | Biến thể được chọn trong đơn hàng |
| `coupons` | Độc lập | Liên kết qua `orders.coupon_code` (không FK cứng) |
| `job_postings` | Độc lập | Không quan hệ trực tiếp |
| `contact_messages` | Độc lập | Không quan hệ trực tiếp |

---

## Danh sách Indexes

| Bảng | Index | Mục đích |
|---|---|---|
| `products` | `IX_products_category` | Filter theo danh mục |
| `products` | `IX_products_brand` | Filter theo thương hiệu |
| `products` | `IX_products_price` | Sort theo giá |
| `products` | `IX_products_featured` | Lấy sản phẩm nổi bật (filtered) |
| `orders` | `IX_orders_user` | Lấy đơn hàng của user |
| `orders` | `IX_orders_status` | Lọc trạng thái đơn |
| `orders` | `IX_orders_created_at` | Sort đơn hàng mới nhất |
| `order_items` | `IX_order_items_order` | Lấy items của đơn |
| `order_items` | `IX_order_items_product` | Thống kê sản phẩm bán chạy |
| `reviews` | `IX_reviews_product` | Lấy reviews của sản phẩm |

---

## Triggers

| Trigger | Bảng | Sự kiện | Mục đích |
|---|---|---|---|
| `trg_update_product_rating` | `reviews` | `INSERT / UPDATE / DELETE` | Tự động cập nhật `products.rating_avg` và `products.rating_count` |

---

## Giá trị ENUM (dùng CHECK CONSTRAINT trong SQL Server)

| Bảng | Cột | Giá trị hợp lệ |
|---|---|---|
| `users` | `role` | `customer`, `admin` |
| `product_variants` | `variant_type` | `color`, `storage`, `ram` |
| `coupons` | `discount_type` | `percent`, `fixed` |
| `orders` | `status` | `pending`, `confirmed`, `shipping`, `delivered`, `cancelled` |
| `orders` | `payment_method` | `cod`, `bank_transfer`, `momo`, `vnpay` |
| `orders` | `payment_status` | `unpaid`, `paid`, `refunded` |
| `job_postings` | `job_type` | `full_time`, `part_time`, `intern` |

---

## Seed Data tổng kết

| Bảng | Số bản ghi mẫu |
|---|---|
| `users` | 2 (1 admin, 1 customer) |
| `categories` | 5 (Laptop, Smartphone, Tablet, Tai nghe, Phụ kiện) |
| `brands` | 8 (Apple, Samsung, Dell, Asus, Sony, Logitech, Xiaomi, Lenovo) |
| `products` | 8 (ánh xạ từ frontend) |
| `product_specs` | 22 thông số cho 3 sản phẩm |
| `product_variants` | 9 biến thể cho MacBook + iPad |
| `reviews` | 5 đánh giá |
| `coupons` | 4 mã giảm giá (HEXON10, HEXON50K, HEXON200K, WELCOME15) |
| `news` | 3 bài tin tức |
| `job_postings` | 3 vị trí tuyển dụng |
| `orders` | 2 đơn hàng |
| `order_items` | 3 dòng chi tiết |
