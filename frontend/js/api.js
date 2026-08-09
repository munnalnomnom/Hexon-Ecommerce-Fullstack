// frontend/js/api.js
const CONFIG = {
    API_BASE_URL: 'http://localhost:5000/api'
};

const API = {
    // Gọi API chung, tự động đính kèm token nếu có
    async request(endpoint, options = {}) {
        const url = `${CONFIG.API_BASE_URL}${endpoint}`;
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = localStorage.getItem('token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Có lỗi xảy ra khi gọi API');
            }
            
            return data;
        } catch (error) {
            console.error(`Lỗi API [${endpoint}]:`, error);
            throw error;
        }
    },

    // --- Products ---
    async getProducts(params = {}) {
        // Chuyển object params thành query string
        const queryString = new URLSearchParams(params).toString();
        const endpoint = queryString ? `/products?${queryString}` : '/products';
        return this.request(endpoint);
    },

    async getProductById(id) {
        return this.request(`/products/${id}`);
    },

    // --- Auth ---
    async login(username, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
    },

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    // --- Orders ---
    async createOrder(orderData) {
        return this.request('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    },
    
    // --- Misc (Categories, Brands, v.v) ---
    async getCategories() {
        return this.request('/categories');
    },
    
    async getBrands() {
        return this.request('/brands');
    }
};

// Gán biến toàn cục để các file khác có thể gọi
window.API = API;
window.CONFIG = CONFIG;
