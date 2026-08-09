const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { getPool, sql } = require('../config/database');

/**
 * POST /api/auth/register
 * Đăng ký tài khoản mới
 */
async function register(req, res, next) {
    try {
        const { username, email, password, full_name, phone } = req.body;

        // Kiểm tra thiếu field
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ username, email và mật khẩu.',
            });
        }

        const pool = await getPool();

        // Kiểm tra username/email đã tồn tại chưa
        const existing = await pool.request()
            .input('username', sql.NVarChar, username)
            .input('email',    sql.NVarChar, email)
            .query('SELECT id FROM users WHERE username = @username OR email = @email');

        if (existing.recordset.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Username hoặc email đã được sử dụng.',
            });
        }

        // Hash mật khẩu (cost factor = 10)
        const password_hash = await bcrypt.hash(password, 10);

        // Tạo user mới
        const result = await pool.request()
            .input('username',      sql.NVarChar, username)
            .input('email',         sql.NVarChar, email)
            .input('password_hash', sql.NVarChar, password_hash)
            .input('full_name',     sql.NVarChar, full_name || null)
            .input('phone',         sql.NVarChar, phone || null)
            .query(`
                INSERT INTO users (username, email, password_hash, full_name, phone)
                OUTPUT INSERTED.id, INSERTED.username, INSERTED.email, INSERTED.role
                VALUES (@username, @email, @password_hash, @full_name, @phone)
            `);

        const newUser = result.recordset[0];

        // Tạo token luôn sau khi đăng ký
        const token = jwt.sign(
            { id: newUser.id, username: newUser.username, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Đăng ký tài khoản thành công!',
            data:    { token, user: newUser },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * POST /api/auth/login
 * Đăng nhập
 */
async function login(req, res, next) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập username và mật khẩu.',
            });
        }

        const pool = await getPool();

        // Tìm user theo username hoặc email
        const result = await pool.request()
            .input('username', sql.NVarChar, username)
            .query(`
                SELECT id, username, email, password_hash, full_name, role, is_active
                FROM users
                WHERE username = @username OR email = @username
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Username hoặc mật khẩu không đúng.',
            });
        }

        const user = result.recordset[0];

        // Kiểm tra tài khoản có bị khoá không
        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Tài khoản của bạn đã bị khoá. Vui lòng liên hệ admin.',
            });
        }

        // So sánh mật khẩu với hash
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Username hoặc mật khẩu không đúng.',
            });
        }

        // Tạo JWT token
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            message: `Chào mừng ${user.full_name || user.username}!`,
            data: {
                token,
                user: {
                    id:        user.id,
                    username:  user.username,
                    email:     user.email,
                    full_name: user.full_name,
                    role:      user.role,
                },
            },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/auth/me
 * Lấy thông tin user đang đăng nhập (cần token)
 */
async function getMe(req, res, next) {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.user.id)
            .query(`
                SELECT id, username, email, full_name, phone, address, role, avatar_url, created_at
                FROM users
                WHERE id = @id AND is_active = 1
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản.' });
        }

        res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        next(err);
    }
}

/**
 * PUT /api/auth/profile
 * Cập nhật thông tin cá nhân
 */
async function updateProfile(req, res, next) {
    try {
        const { full_name, phone, address } = req.body;
        const pool = await getPool();

        await pool.request()
            .input('id',        sql.Int,      req.user.id)
            .input('full_name', sql.NVarChar, full_name)
            .input('phone',     sql.NVarChar, phone)
            .input('address',   sql.NVarChar, address)
            .query(`
                UPDATE users
                SET full_name = @full_name, phone = @phone, address = @address, updated_at = GETDATE()
                WHERE id = @id
            `);

        res.json({ success: true, message: 'Cập nhật thông tin thành công.' });
    } catch (err) {
        next(err);
    }
}

/**
 * PUT /api/auth/change-password
 * Đổi mật khẩu
 */
async function changePassword(req, res, next) {
    try {
        const { old_password, new_password } = req.body;

        if (!old_password || !new_password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới.',
            });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.user.id)
            .query('SELECT password_hash FROM users WHERE id = @id');

        const isMatch = await bcrypt.compare(old_password, result.recordset[0].password_hash);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Mật khẩu cũ không đúng.' });
        }

        const newHash = await bcrypt.hash(new_password, 10);
        await pool.request()
            .input('id',   sql.Int,      req.user.id)
            .input('hash', sql.NVarChar, newHash)
            .query('UPDATE users SET password_hash = @hash, updated_at = GETDATE() WHERE id = @id');

        res.json({ success: true, message: 'Đổi mật khẩu thành công.' });
    } catch (err) {
        next(err);
    }
}

module.exports = { register, login, getMe, updateProfile, changePassword };
