// ============================================================
//  HexonStore Backend — Entry Point
//  Chạy: npm run dev (cần cài nodemon) hoặc npm start
// ============================================================

require('dotenv').config(); // Load biến môi trường từ .env

const express      = require('express');
const cors         = require('cors');
const { getPool, closePool } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Import routes
const authRoutes     = require('./routes/auth.routes');
const productRoutes  = require('./routes/products.routes');
const orderRoutes    = require('./routes/orders.routes');
const miscRoutes     = require('./routes/misc.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────
app.use(express.json());                  // Parse body JSON
app.use(express.urlencoded({ extended: true }));

// CORS: cho phép frontend gọi API
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
        'http://localhost:5500',
        'http://127.0.0.1:5501',
        'http://localhost:5501',
    ],
    methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
}));

// ── Health check ─────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🚀 HexonStore API đang chạy!',
        version: '1.0.0',
        endpoints: {
            auth:     '/api/auth',
            products: '/api/products',
            orders:   '/api/orders',
            misc:     '/api/categories | /api/brands | /api/reviews | /api/coupons | /api/contact',
        },
    });
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders',   orderRoutes);
app.use('/api',          miscRoutes);   // categories, brands, reviews, coupons, contact

// ── Error handlers (phải đặt cuối cùng) ──────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Khởi động server ─────────────────────────────────────────
async function startServer() {
    try {
        // Kết nối DB trước khi lắng nghe request
        await getPool();

        app.listen(PORT, () => {
            console.log('');
            console.log('╔══════════════════════════════════════╗');
            console.log('║   🛒  HexonStore API Server          ║');
            console.log('╠══════════════════════════════════════╣');
            console.log(`║   🌐  http://localhost:${PORT}          ║`);
            console.log(`║   📁  ENV: ${process.env.NODE_ENV || 'development'}               ║`);
            console.log('╚══════════════════════════════════════╝');
            console.log('');
        });
    } catch (err) {
        console.error('❌ Không thể khởi động server:', err.message);
        process.exit(1);
    }
}

// Đóng pool DB sạch khi server tắt
process.on('SIGINT',  async () => { await closePool(); process.exit(0); });
process.on('SIGTERM', async () => { await closePool(); process.exit(0); });

startServer();
