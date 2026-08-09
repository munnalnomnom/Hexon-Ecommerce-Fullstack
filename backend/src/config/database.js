const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

// Tách server name và instance name (VD: localhost\SQLEXPRESS)
const rawServer    = process.env.DB_SERVER || 'localhost';
const serverParts  = rawServer.split('\\');
const serverHost   = serverParts[0];
const instanceName = serverParts[1] || null; // VD: SQLEXPRESS

// Cấu hình kết nối SQL Server
let dbConfig;

if (process.env.DB_TRUSTED_CONNECTION === 'true') {
    // Cách an toàn nhất cho Windows Authentication trên mssql:
    // Tự build chuỗi kết nối sử dụng ODBC Driver 17 đã cài trên máy bạn
    dbConfig = {
        connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${rawServer};Database=${process.env.DB_DATABASE || 'HexonStore'};Trusted_Connection=yes;`
    };
} else {
    // Nếu dùng tài khoản sa (SQL Server Authentication)
    dbConfig = {
        server:   serverHost,
        database: process.env.DB_DATABASE || 'HexonStore',
        user:     process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        options: {
            encrypt:                false,
            trustServerCertificate: true,
            enableArithAbort:       true,
            connectTimeout:         30000,
        },
    };
    
    if (instanceName) {
        dbConfig.options.instanceName = instanceName;
    } else {
        dbConfig.port = parseInt(process.env.DB_PORT) || 1433;
    }
}

// Pool connection (singleton)
let pool = null;

/**
 * Khởi tạo và trả về connection pool
 */
async function getPool() {
    if (pool) return pool;

    try {
        pool = await sql.connect(dbConfig);
        console.log('✅ Kết nối SQL Server thành công!');
        console.log(`   Server  : ${rawServer}`);
        console.log(`   Database: ${dbConfig.database || process.env.DB_DATABASE}`);
        return pool;
    } catch (err) {
        console.error('\n❌ Lỗi kết nối SQL Server:', err.message);
        console.error('\n📋 Cách khắc phục (chỉ cần làm 1 lần):');
        console.error('   Bước 1: Tìm "SQL Server Configuration Manager" trong Start Menu');
        console.error('   Bước 2: Vào SQL Server Network Configuration > Protocols for SQLEXPRESS');
        console.error('   Bước 3: Click phải TCP/IP → Enable');
        console.error('   Bước 4: Vào SQL Server Services > SQL Server Browser → click phải → Start');
        console.error('   Bước 5: Click phải SQL Server (SQLEXPRESS) → Restart\n');
        throw err;
    }
}

/**
 * Đóng pool khi tắt server
 */
async function closePool() {
    if (pool) {
        await pool.close();
        pool = null;
        console.log('Pool kết nối đã đóng.');
    }
}

module.exports = { sql, getPool, closePool };
